import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import {
  AlertCircle,
  AtSign,
  Check,
  Clock,
  Edit3,
  Globe,
  Hash,
  MousePointer,
  Quote,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Type,
  Wind,
  Wrench,
  X,
} from 'lucide-react';
import {
  AppSettings,
  ChartPoint,
  QuoteLength,
  ReplayEvent,
  TestConfig,
  TestMode,
  TestResult,
  WordHistoryItem,
} from '../types';
import {
  LANGUAGES,
  ensureLanguageLoaded,
  formatLanguageLabel,
  generateWords,
  getRandomQuote,
  normalizeLanguageId,
} from '../data/wordlists';
import {
  JapaneseWordState,
  backspaceJapaneseRomaji,
  createInitialJapaneseState,
  isJapaneseRomajiLanguage,
  stepJapaneseRomaji,
} from '../utils/japaneseRomaji';
import { playKeySound } from '../utils/sound';
import { calculateCloneWpm, formatSpeedUnit } from '../utils/wpmEngine';
import { WPM_RULES } from '../config/wpmRules';

interface TypingTestProps {
  config: TestConfig;
  settings: AppSettings;
  focusMode: boolean;
  onUpdateConfig: (patch: Partial<TestConfig>) => void;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onFocusModeChange: (active: boolean) => void;
  onComplete: (result: TestResult) => void;
  repeatWordsOverride?: string[] | null;
  clearRepeatOverride: () => void;
  restartSignal: number;
}

interface DeltaFeedback {
  id: number;
  text: string;
  kind: 'positive' | 'negative' | 'recovered';
}

export const TypingTest: React.FC<TypingTestProps> = ({
  config,
  settings,
  focusMode,
  onUpdateConfig,
  onUpdateSettings,
  onFocusModeChange,
  onComplete,
  repeatWordsOverride,
  clearRepeatOverride,
  restartSignal,
}) => {
  const [words, setWords] = useState<string[]>([]);
  const [quoteAuthor, setQuoteAuthor] = useState<string | undefined>(undefined);
  const [typedWords, setTypedWords] = useState<string[]>([]);
  const [jpStates, setJpStates] = useState<JapaneseWordState[]>([]);
  const [wordIndex, setWordIndex] = useState(0);
  const [isLoadingLang, setIsLoadingLang] = useState(false);

  const [isRunning, setIsRunning] = useState(false);
  const [isFocused, setIsFocused] = useState(true);
  const [capsLock, setCapsLock] = useState(false);

  const [elapsedMs, setElapsedMs] = useState(0);
  const [backspacedErrors, setBackspacedErrors] = useState(0);
  const [totalKeystrokes, setTotalKeystrokes] = useState(0);
  const [deltaFeedback, setDeltaFeedback] = useState<DeltaFeedback | null>(null);

  // Modals inside TypingTest
  const [showLangModal, setShowLangModal] = useState(false);
  const [langSearch, setLangSearch] = useState('');
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [customDraft, setCustomDraft] = useState(config.customText);
  const [showCustomTimeModal, setShowCustomTimeModal] = useState(false);
  const [customNumDraft, setCustomNumDraft] = useState('45');
  const [showMobileConfig, setShowMobileConfig] = useState(false);

  // Refs for DOM & high-frequency tracking
  const inputRef = useRef<HTMLInputElement>(null);
  const wordsInnerRef = useRef<HTMLDivElement>(null);
  const wordRefs = useRef<(HTMLDivElement | null)[]>([]);
  const restartBtnRef = useRef<HTMLButtonElement>(null);
  const [scrollOffsetY, setScrollOffsetY] = useState(0);
  const scrollOffsetYRef = useRef(0);
  const [caretPos, setCaretPos] = useState({ left: 0, top: 0, height: 32 });
  const [snapCaret, setSnapCaret] = useState(true);
  const [isTypingIdle, setIsTypingIdle] = useState(true);
  const idleTimerRef = useRef<number | null>(null);

  const wordsRef = useRef(words);
  const typedWordsRef = useRef(typedWords);
  const jpStatesRef = useRef(jpStates);
  const wordIndexRef = useRef(wordIndex);
  const backspacedErrorsRef = useRef(backspacedErrors);
  const totalKeystrokesRef = useRef(totalKeystrokes);

  wordsRef.current = words;
  typedWordsRef.current = typedWords;
  jpStatesRef.current = jpStates;
  wordIndexRef.current = wordIndex;
  backspacedErrorsRef.current = backspacedErrors;
  totalKeystrokesRef.current = totalKeystrokes;

  const isJapaneseRomaji =
    isJapaneseRomajiLanguage(settings.language) && config.mode !== 'zen';

  const markTypingActive = useCallback(() => {
    setIsTypingIdle(false);
    if (idleTimerRef.current) {
      window.clearTimeout(idleTimerRef.current);
    }
    idleTimerRef.current = window.setTimeout(() => {
      setIsTypingIdle(true);
    }, 500);
  }, []);

  const startTimeRef = useRef<number | null>(null);
  const chartDataRef = useRef<ChartPoint[]>([]);
  const lastSampledSecRef = useRef<number>(0);
  const replayEventsRef = useRef<ReplayEvent[]>([]);
  const secErrorsRef = useRef<number>(0);
  const secCharsRef = useRef<number>(0);
  const prevWpmRef = useRef<number>(0);
  const tabPressedRef = useRef<boolean>(false);

  // Compute current character stats from typedWords vs words
  const computeCharStats = useCallback(
    (
      currentWords: string[],
      currentTyped: string[],
      currentWIdx: number,
      currentJpStates?: JapaneseWordState[]
    ) => {
      let correctChars = 0;
      let activeErrors = 0;
      let extraChars = 0;
      let missedChars = 0;
      let perfectChars = 0;
      let wrongWordCorrectChars = 0;

      if (config.mode === 'zen') {
        for (let i = 0; i <= currentWIdx; i++) {
          const t = currentTyped[i] ?? '';
          correctChars += t.length;
          perfectChars += t.length;
        }
        return {
          correctChars,
          activeErrors: 0,
          extraChars: 0,
          missedChars: 0,
          perfectChars,
          wrongWordCorrectChars: 0,
        };
      }

      if (isJapaneseRomaji) {
        const jpArr = currentJpStates ?? jpStatesRef.current;
        for (let i = 0; i <= currentWIdx; i++) {
          const target = currentWords[i] ?? '';
          const jp = jpArr[i];
          const isPast = i < currentWIdx;
          if (jp) {
            correctChars += jp.validKeystrokes;
            const isPerfect = !jp.hasError && jp.matchedChars >= target.length;
            if (isPerfect) {
              perfectChars += jp.validKeystrokes + (isPast ? 1 : 0);
            } else {
              wrongWordCorrectChars += jp.validKeystrokes;
            }
            if (jp.hasError) activeErrors += 1;
            if (isPast && jp.matchedChars < target.length) {
              missedChars += target.length - jp.matchedChars;
              activeErrors += 1;
            }
          }
          if (isPast) {
            correctChars += 1;
          }
        }
        return {
          correctChars,
          activeErrors,
          extraChars,
          missedChars,
          perfectChars,
          wrongWordCorrectChars,
        };
      }

      for (let i = 0; i <= currentWIdx; i++) {
        const target = currentWords[i] ?? '';
        const typed = currentTyped[i] ?? '';
        const isPast = i < currentWIdx;

        let wordCorrect = 0;
        let wordErrors = 0;
        let wordExtras = 0;

        for (let j = 0; j < typed.length; j++) {
          if (j < target.length) {
            if (typed[j] === target[j]) {
              correctChars++;
              wordCorrect++;
            } else {
              activeErrors++;
              wordErrors++;
            }
          } else {
            extraChars++;
            activeErrors++;
            wordExtras++;
          }
        }

        const wordMissed = isPast && typed.length < target.length ? target.length - typed.length : 0;
        missedChars += wordMissed;

        if (isPast) {
          correctChars += 1;
        }

        const isPerfect = wordErrors === 0 && wordExtras === 0 && wordMissed === 0;
        if (isPerfect) {
          perfectChars += wordCorrect + (isPast ? 1 : 0);
        } else {
          wrongWordCorrectChars += wordCorrect;
        }
      }

      return {
        correctChars,
        activeErrors,
        extraChars,
        missedChars,
        perfectChars,
        wrongWordCorrectChars,
      };
    },
    [config.mode, isJapaneseRomaji]
  );

  // Initialize / Reset Test
  const initTest = useCallback(
    (overrideWords?: string[]) => {
      let nextWords: string[] = [];
      let author: string | undefined;

      if (overrideWords && overrideWords.length > 0) {
        nextWords = [...overrideWords];
      } else if (config.mode === 'zen') {
        nextWords = [''];
      } else if (config.mode === 'custom') {
        const split = config.customText.trim().split(/\s+/).filter(Boolean);
        nextWords = split.length > 0 ? split : ['the', 'quick', 'brown', 'fox'];
      } else if (config.mode === 'quote') {
        const q = getRandomQuote(config.quoteLength);
        nextWords = q.text.split(/\s+/).filter(Boolean);
        author = q.source;
      } else if (config.mode === 'words') {
        nextWords = generateWords(
          settings.language,
          Math.max(1, config.words),
          config.punctuation,
          config.numbers
        );
      } else {
        // time mode: generate generous buffer
        nextWords = generateWords(
          settings.language,
          Math.max(80, config.time * 3),
          config.punctuation,
          config.numbers
        );
      }

      setWords(nextWords);
      setQuoteAuthor(author);
      setTypedWords(new Array(nextWords.length).fill(''));
      setJpStates(nextWords.map(() => createInitialJapaneseState()));
      setWordIndex(0);
      setIsRunning(false);
      setElapsedMs(0);
      setBackspacedErrors(0);
      setTotalKeystrokes(0);
      setDeltaFeedback(null);
      setScrollOffsetY(0);
      scrollOffsetYRef.current = 0;
      setSnapCaret(true);
      wordRefs.current.length = nextWords.length;
      setIsTypingIdle(true);
      if (idleTimerRef.current) {
        window.clearTimeout(idleTimerRef.current);
      }

      startTimeRef.current = null;
      chartDataRef.current = [];
      lastSampledSecRef.current = 0;
      replayEventsRef.current = [];
      secErrorsRef.current = 0;
      secCharsRef.current = 0;
      prevWpmRef.current = 0;
      onFocusModeChange(false);

      setTimeout(() => {
        inputRef.current?.focus();
        setIsFocused(true);
      }, 20);
    },
    [
      config.customText,
      config.mode,
      config.numbers,
      config.punctuation,
      config.quoteLength,
      config.time,
      config.words,
      onFocusModeChange,
      settings.language,
    ]
  );

  useEffect(() => {
    let cancelled = false;
    setIsLoadingLang(true);
    ensureLanguageLoaded(settings.language).then(() => {
      if (cancelled) return;
      setIsLoadingLang(false);
      if (repeatWordsOverride && repeatWordsOverride.length > 0) {
        initTest(repeatWordsOverride);
        clearRepeatOverride();
      } else {
        initTest();
      }
    });
    return () => {
      cancelled = true;
    };
  }, [
    config.mode,
    config.time,
    config.words,
    config.quoteLength,
    config.punctuation,
    config.numbers,
    config.customText,
    settings.language,
    restartSignal,
  ]);

  // Finish test & build TestResult
  const finishTest = useCallback(
    (
      finalWords: string[],
      finalTyped: string[],
      finalWIdx: number,
      finalElapsedMs: number,
      finalBackspacedErrors: number,
      finalTotalKeys: number
    ) => {
      setIsRunning(false);
      onFocusModeChange(false);

      const stats = computeCharStats(finalWords, finalTyped, finalWIdx);
      const calc = calculateCloneWpm({
        correctChars: stats.correctChars,
        totalTypedChars: Math.max(finalTotalKeys, stats.correctChars + stats.activeErrors),
        activeErrors: stats.activeErrors,
        elapsedMs: finalElapsedMs,
        perfectChars: stats.perfectChars,
        wrongWordCorrectChars: stats.wrongWordCorrectChars,
        rules: WPM_RULES,
      });

      const totalAttempts = stats.correctChars + stats.activeErrors + finalBackspacedErrors;
      const accuracy =
        totalAttempts > 0
          ? Math.max(0, Math.min(100, (stats.correctChars / totalAttempts) * 100))
          : 100;

      // Consistency from chartData
      const wpms = chartDataRef.current.map((p) => p.wpm);
      let consistency = 100;
      if (wpms.length > 1) {
        const mean = wpms.reduce((a, b) => a + b, 0) / wpms.length;
        const variance =
          wpms.reduce((acc, v) => acc + Math.pow(v - mean, 2), 0) / wpms.length;
        const std = Math.sqrt(variance);
        consistency = Math.max(0, Math.min(100, 100 - (mean > 0 ? (std / mean) * 100 : 0)));
      }

      const wordHistory: WordHistoryItem[] = finalWords
        .slice(0, finalWIdx + 1)
        .map((target, idx) => {
          const typed = finalTyped[idx] ?? '';
          return {
            target,
            typed,
            hasError: typed !== target,
          };
        });

      const modeDetail =
        config.mode === 'time'
          ? String(config.time)
          : config.mode === 'words'
          ? String(config.words)
          : config.mode === 'quote'
          ? config.quoteLength
          : config.mode;

      const finalSec = Math.max(1, Math.round(finalElapsedMs / 1000));
      const finalChartData = [...chartDataRef.current];
      if (
        finalChartData.length === 0 ||
        finalChartData[finalChartData.length - 1].second < finalSec
      ) {
        finalChartData.push({
          second: finalSec,
          wpm: calc.wpm,
          raw: calc.rawWpm,
          burst: secCharsRef.current > 0 ? (secCharsRef.current / 5) * 60 : calc.rawWpm,
          errors: secErrorsRef.current,
        });
      }

      onComplete({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        timestamp: Date.now(),
        wpm: calc.wpm,
        rawWpm: calc.rawWpm,
        baseWpm: calc.baseWpm,
        accuracy,
        consistency,
        correctChars: stats.correctChars,
        incorrectChars: stats.activeErrors - stats.extraChars,
        extraChars: stats.extraChars,
        missedChars: stats.missedChars,
        backspacedErrors: finalBackspacedErrors,
        totalPenaltyWpm: calc.penaltyWpm,
        avgGainPerCorrectLetter: calc.gainPerCorrectLetter,
        elapsedSeconds: Math.max(finalElapsedMs / 1000, 0.5),
        mode: config.mode,
        modeDetail,
        language: settings.language,
        punctuation: config.punctuation,
        numbers: config.numbers,
        isPb: false,
        chartData: finalChartData,
        wordHistory,
        replayEvents: [...replayEventsRef.current],
        quoteAuthor,
      });
    },
    [
      computeCharStats,
      config.mode,
      config.numbers,
      config.punctuation,
      config.quoteLength,
      config.time,
      config.words,
      onComplete,
      onFocusModeChange,
      quoteAuthor,
      settings.language,
    ]
  );

  // Timer loop while running (uses refs so keystrokes never reset the interval)
  useEffect(() => {
    if (!isRunning) return;

    const interval = window.setInterval(() => {
      if (!startTimeRef.current) return;
      const now = performance.now();
      const elapsed = now - startTimeRef.current;
      setElapsedMs(elapsed);

      const curWords = wordsRef.current;
      const curTyped = typedWordsRef.current;
      const curWIdx = wordIndexRef.current;
      const curBackspaced = backspacedErrorsRef.current;
      const curTotalKeys = totalKeystrokesRef.current;

      const sec = Math.floor(elapsed / 1000);
      if (sec > lastSampledSecRef.current) {
        lastSampledSecRef.current = sec;
        const stats = computeCharStats(curWords, curTyped, curWIdx);
        const calc = calculateCloneWpm({
          correctChars: stats.correctChars,
          totalTypedChars: Math.max(curTotalKeys, stats.correctChars),
          activeErrors: stats.activeErrors,
          elapsedMs: elapsed,
          perfectChars: stats.perfectChars,
          wrongWordCorrectChars: stats.wrongWordCorrectChars,
          rules: WPM_RULES,
        });
        const burstWpm = (secCharsRef.current / 5) * 60;
        chartDataRef.current.push({
          second: sec,
          wpm: calc.wpm,
          raw: calc.rawWpm,
          burst: burstWpm,
          errors: secErrorsRef.current,
        });
        secErrorsRef.current = 0;
        secCharsRef.current = 0;
      }

      if (config.mode === 'time' && elapsed >= config.time * 1000) {
        clearInterval(interval);
        finishTest(
          curWords,
          curTyped,
          curWIdx,
          config.time * 1000,
          curBackspaced,
          curTotalKeys
        );
      }
    }, 100);

    return () => clearInterval(interval);
  }, [isRunning, config.mode, config.time, computeCharStats, finishTest]);

  // Update caret position and 3-line scroll offset
  const updateCaretAndScroll = useCallback(() => {
    const wordEl = wordRefs.current[wordIndex];
    const innerEl = wordsInnerRef.current;
    if (!wordEl || !innerEl) return;

    const computed = window.getComputedStyle(wordEl);
    const marginY =
      (parseFloat(computed.marginTop) || 0) + (parseFloat(computed.marginBottom) || 0);
    const rowStep = (wordEl.offsetHeight || 40) + marginY;
    const wordTop = wordEl.offsetTop;

    if (config.mode !== 'zen') {
      if (wordTop - scrollOffsetYRef.current >= rowStep * 1.8) {
        const nextScroll = Math.max(0, wordTop - rowStep);
        scrollOffsetYRef.current = nextScroll;
        setScrollOffsetY(nextScroll);
      } else if (wordTop < scrollOffsetYRef.current) {
        const nextScroll = Math.max(0, wordTop);
        scrollOffsetYRef.current = nextScroll;
        setScrollOffsetY(nextScroll);
      }
    }

    const typed = typedWords[wordIndex] ?? '';
    const letterEls = wordEl.querySelectorAll<HTMLElement>('.letter');
    let left = wordEl.offsetLeft;
    const firstLetter = letterEls[0];
    const letterH = firstLetter?.offsetHeight || wordEl.offsetHeight || 32;
    const caretH = Math.round(letterH * 1.05);
    const top = wordEl.offsetTop + Math.round((wordEl.offsetHeight - caretH) / 2);

    if (typed.length > 0 && letterEls.length > 0) {
      const idx = Math.min(typed.length - 1, letterEls.length - 1);
      const targetLetter = letterEls[idx];
      if (targetLetter) {
        left = wordEl.offsetLeft + targetLetter.offsetLeft + targetLetter.offsetWidth - 1;
      }
    } else if (firstLetter) {
      left = wordEl.offsetLeft + firstLetter.offsetLeft - 1;
    }

    setCaretPos({ left, top, height: caretH });
  }, [wordIndex, typedWords, config.mode]);

  useLayoutEffect(() => {
    updateCaretAndScroll();
    if (snapCaret) {
      const raf = requestAnimationFrame(() => setSnapCaret(false));
      return () => cancelAnimationFrame(raf);
    }
  }, [updateCaretAndScroll, words, settings.fontSize, settings.fontFamily, snapCaret]);

  useEffect(() => {
    const onResize = () => updateCaretAndScroll();
    window.addEventListener('resize', onResize);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => updateCaretAndScroll()).catch(() => {});
    }
    return () => window.removeEventListener('resize', onResize);
  }, [updateCaretAndScroll]);

  // Global Tab+Enter & "press any key to focus"
  useEffect(() => {
    const onGlobalKeyDown = (e: KeyboardEvent) => {
      if (typeof e.getModifierState === 'function') {
        setCapsLock(e.getModifierState('CapsLock'));
      }

      if (showLangModal || showCustomModal || showCustomTimeModal || showMobileConfig) {
        return;
      }

      if (e.key === 'Tab') {
        if (settings.quickRestart === 'tab') {
          e.preventDefault();
          initTest();
          return;
        }
        e.preventDefault();
        restartBtnRef.current?.focus();
        tabPressedRef.current = true;
        setTimeout(() => {
          tabPressedRef.current = false;
        }, 800);
        return;
      }

      if (e.key === 'Enter' && tabPressedRef.current) {
        e.preventDefault();
        tabPressedRef.current = false;
        initTest();
        return;
      }

      // If typing input lost focus, pressing any typing key refocuses it
      if (
        document.activeElement !== inputRef.current &&
        document.activeElement !== restartBtnRef.current &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey &&
        (e.key.length === 1 || e.key === 'Backspace')
      ) {
        inputRef.current?.focus();
        setIsFocused(true);
      }
    };
    window.addEventListener('keydown', onGlobalKeyDown);
    return () => window.removeEventListener('keydown', onGlobalKeyDown);
  }, [
    initTest,
    settings.quickRestart,
    showLangModal,
    showCustomModal,
    showCustomTimeModal,
    showMobileConfig,
  ]);

  // Handle typing keydown on hidden input
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (showLangModal || showCustomModal || showCustomTimeModal) return;

    if (e.key === 'Escape' || (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'p')) {
      return; // handled by App command line
    }

    if (e.key === 'Tab') {
      e.preventDefault();
      return;
    }

    // Shift + Enter finishes Zen mode
    if (config.mode === 'zen' && e.key === 'Enter' && e.shiftKey && isRunning) {
      e.preventDefault();
      const nowMs = startTimeRef.current ? performance.now() - startTimeRef.current : 0;
      finishTest(words, typedWords, wordIndex, nowMs, backspacedErrors, totalKeystrokes);
      return;
    }

    // Start test on first valid key
    const isPrintable = e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey;
    if (!isRunning && (isPrintable || e.key === ' ')) {
      startTimeRef.current = performance.now();
      setIsRunning(true);
      onFocusModeChange(true);
    } else if (isRunning && (isPrintable || e.key === ' ' || e.key === 'Backspace')) {
      onFocusModeChange(true);
    }

    if (isPrintable || e.key === ' ' || e.key === 'Backspace') {
      markTypingActive();
    }

    const nowMs = startTimeRef.current ? performance.now() - startTimeRef.current : 0;

    // Backspace handling (including backspacing wrong letters & previous word errors!)
    if (e.key === 'Backspace') {
      e.preventDefault();
      if (settings.confidenceMode === 'max') return;

      const currentTyped = typedWords[wordIndex] ?? '';
      const targetWord = words[wordIndex] ?? '';

      if (isJapaneseRomaji) {
        const curJp = jpStates[wordIndex] ?? createInitialJapaneseState();
        if (e.ctrlKey) {
          const nextJp = [...jpStates];
          nextJp[wordIndex] = createInitialJapaneseState();
          setJpStates(nextJp);
          const nextTyped = [...typedWords];
          nextTyped[wordIndex] = '';
          setTypedWords(nextTyped);
          playKeySound(settings.soundOnClick, settings.soundVolume);
          return;
        }
        if (curJp.hasError || curJp.romajiBuffer.length > 0 || curJp.matchedChars > 0) {
          const wasErr = curJp.hasError;
          const nextState = backspaceJapaneseRomaji(targetWord, curJp);
          const nextJp = [...jpStates];
          nextJp[wordIndex] = nextState;
          setJpStates(nextJp);
          const nextTyped = [...typedWords];
          nextTyped[wordIndex] = targetWord.slice(0, nextState.matchedChars);
          setTypedWords(nextTyped);
          if (wasErr) setBackspacedErrors((b) => b + 1);
          playKeySound(settings.soundOnClick, settings.soundVolume);
        } else if (
          wordIndex > 0 &&
          (WPM_RULES.allowBackspacePreviousWord || settings.freedomMode) &&
          settings.confidenceMode === 'off'
        ) {
          const prevTarget = words[wordIndex - 1] ?? '';
          const prevTyped = typedWords[wordIndex - 1] ?? '';
          if (settings.freedomMode || prevTyped !== prevTarget) {
            setWordIndex((w) => w - 1);
            playKeySound(settings.soundOnClick, settings.soundVolume);
          }
        }
        return;
      }

      // Ctrl+Backspace: delete whole current word
      if (e.ctrlKey) {
        if (currentTyped.length > 0) {
          let recoveredCount = 0;
          for (let j = 0; j < currentTyped.length; j++) {
            if (j >= targetWord.length || currentTyped[j] !== targetWord[j]) {
              recoveredCount++;
            }
          }
          const nextTyped = [...typedWords];
          nextTyped[wordIndex] = '';
          setTypedWords(nextTyped);
          if (recoveredCount > 0) {
            setBackspacedErrors((b) => b + recoveredCount);
            if (WPM_RULES.backspaceRecovery && WPM_RULES.enableErrorPenalty && WPM_RULES.showKeystrokeWpmDelta) {
              const recWpm =
                recoveredCount *
                WPM_RULES.errorPenaltyWpm *
                WPM_RULES.backspaceRecoveryRatio;
              setDeltaFeedback({
                id: Date.now(),
                text: `↺ +${recWpm.toFixed(1)} wpm (${recoveredCount} err fixed)`,
                kind: 'recovered',
              });
            }
          }
          playKeySound(settings.soundOnClick, settings.soundVolume);
        }
        return;
      }

      if (currentTyped.length > 0) {
        const removedIdx = currentTyped.length - 1;
        const removedChar = currentTyped[removedIdx];
        const wasError =
          config.mode !== 'zen' &&
          (removedIdx >= targetWord.length || removedChar !== targetWord[removedIdx]);

        const nextTyped = [...typedWords];
        nextTyped[wordIndex] = currentTyped.slice(0, -1);
        setTypedWords(nextTyped);

        replayEventsRef.current.push({
          t: nowMs,
          key: 'Backspace',
          wordIndex,
          letterIndex: removedIdx,
          correct: null,
        });

        if (wasError) {
          setBackspacedErrors((b) => b + 1);
          if (
            WPM_RULES.backspaceRecovery &&
            WPM_RULES.enableErrorPenalty &&
            WPM_RULES.showKeystrokeWpmDelta
          ) {
            const recoveredWpm =
              WPM_RULES.errorPenaltyWpm *
              WPM_RULES.backspaceRecoveryRatio;
            setDeltaFeedback({
              id: Date.now(),
              text: `↺ +${recoveredWpm.toFixed(1)} wpm`,
              kind: 'recovered',
            });
          }
        }
        playKeySound(settings.soundOnClick, settings.soundVolume);
      } else if (
        wordIndex > 0 &&
        (WPM_RULES.allowBackspacePreviousWord || settings.freedomMode) &&
        settings.confidenceMode === 'off'
      ) {
        // Jump back to previous word if it has errors or freedomMode is on
        const prevTarget = words[wordIndex - 1] ?? '';
        const prevTyped = typedWords[wordIndex - 1] ?? '';
        if (settings.freedomMode || prevTyped !== prevTarget) {
          setWordIndex((w) => w - 1);
          playKeySound(settings.soundOnClick, settings.soundVolume);
        }
      }
      return;
    }

    // Space handling
    if (e.key === ' ') {
      e.preventDefault();
      const currentTyped = typedWords[wordIndex] ?? '';
      const targetWord = words[wordIndex] ?? '';
      if (currentTyped.length === 0 && settings.strictSpace) return;
      if (currentTyped.length === 0) return;

      if (config.mode !== 'zen' && currentTyped !== targetWord) {
        if (settings.stopOnError === 'word') {
          playKeySound(settings.soundOnClick, settings.soundVolume, true, settings.soundOnError);
          return;
        }
        if (settings.difficulty === 'expert') {
          playKeySound(settings.soundOnClick, settings.soundVolume, true, settings.soundOnError);
          finishTest(words, typedWords, wordIndex, nowMs, backspacedErrors, totalKeystrokes);
          return;
        }
      }

      replayEventsRef.current.push({
        t: nowMs,
        key: ' ',
        wordIndex,
        letterIndex: currentTyped.length,
        correct: true,
      });

      if (config.mode === 'zen') {
        setWords((w) => [...w, '']);
        setTypedWords((t) => [...t, '']);
        setWordIndex((idx) => idx + 1);
        playKeySound(settings.soundOnClick, settings.soundVolume);
        return;
      }

      if (wordIndex + 1 >= words.length) {
        finishTest(
          words,
          typedWords,
          wordIndex,
          nowMs,
          backspacedErrors,
          totalKeystrokes + 1
        );
        return;
      }

      // If time mode and running near end of buffer, append more words
      if (config.mode === 'time' && wordIndex > words.length - 25) {
        const extra = generateWords(
          settings.language,
          40,
          config.punctuation,
          config.numbers
        );
        setWords((w) => [...w, ...extra]);
        setTypedWords((t) => [...t, ...new Array(40).fill('')]);
        setJpStates((j) => [
          ...j,
          ...Array.from({ length: 40 }, () => createInitialJapaneseState()),
        ]);
      }

      setWordIndex((idx) => idx + 1);
      setTotalKeystrokes((k) => k + 1);
      playKeySound(settings.soundOnClick, settings.soundVolume);
      return;
    }

    // Normal character typing
    if (isPrintable) {
      e.preventDefault();
      const currentTyped = typedWords[wordIndex] ?? '';
      const targetWord = words[wordIndex] ?? '';

      if (config.mode === 'zen') {
        const nextTyped = [...typedWords];
        nextTyped[wordIndex] = currentTyped + e.key;
        setTypedWords(nextTyped);
        setTotalKeystrokes((k) => k + 1);
        secCharsRef.current += 1;
        playKeySound(settings.soundOnClick, settings.soundVolume);
        return;
      }

      if (isJapaneseRomaji) {
        const curJp = jpStates[wordIndex] ?? createInitialJapaneseState();
        const step = stepJapaneseRomaji(targetWord, curJp, e.key, settings.language);

        if (!step.isCorrectKey && settings.stopOnError === 'letter') {
          playKeySound(settings.soundOnClick, settings.soundVolume, true, settings.soundOnError);
          return;
        }
        if (!step.isCorrectKey && settings.difficulty === 'master') {
          playKeySound(settings.soundOnClick, settings.soundVolume, true, settings.soundOnError);
          finishTest(words, typedWords, wordIndex, nowMs, backspacedErrors, totalKeystrokes);
          return;
        }

        const nextJp = [...jpStates];
        nextJp[wordIndex] = step.nextState;
        setJpStates(nextJp);

        const nextTyped = [...typedWords];
        nextTyped[wordIndex] = targetWord.slice(0, step.nextState.matchedChars);
        setTypedWords(nextTyped);

        const nextTotalKeys = totalKeystrokes + 1;
        setTotalKeystrokes(nextTotalKeys);
        secCharsRef.current += 1;
        if (!step.isCorrectKey) {
          secErrorsRef.current += 1;
        }

        replayEventsRef.current.push({
          t: nowMs,
          key: e.key,
          wordIndex,
          letterIndex: step.nextState.matchedChars,
          correct: step.isCorrectKey,
        });

        playKeySound(
          settings.soundOnClick,
          settings.soundVolume,
          !step.isCorrectKey,
          settings.soundOnError
        );

        if (
          config.mode !== 'time' &&
          wordIndex === words.length - 1 &&
          step.wordCompleted
        ) {
          finishTest(
            words,
            nextTyped,
            wordIndex,
            nowMs,
            backspacedErrors,
            nextTotalKeys
          );
        }
        return;
      }

      // Max extra letters guard
      if (currentTyped.length >= targetWord.length + 12) return;

      const charIdx = currentTyped.length;
      const isCorrect = charIdx < targetWord.length && e.key === targetWord[charIdx];

      // Stop on error / difficulty master
      if (!isCorrect && settings.stopOnError === 'letter') {
        playKeySound(settings.soundOnClick, settings.soundVolume, true, settings.soundOnError);
        return;
      }

      if (!isCorrect && settings.difficulty === 'master') {
        playKeySound(settings.soundOnClick, settings.soundVolume, true, settings.soundOnError);
        finishTest(words, typedWords, wordIndex, nowMs, backspacedErrors, totalKeystrokes);
        return;
      }

      const nextTyped = [...typedWords];
      nextTyped[wordIndex] = currentTyped + e.key;
      setTypedWords(nextTyped);
      const nextTotalKeys = totalKeystrokes + 1;
      setTotalKeystrokes(nextTotalKeys);
      secCharsRef.current += 1;

      if (!isCorrect) {
        secErrorsRef.current += 1;
      }

      replayEventsRef.current.push({
        t: nowMs,
        key: e.key,
        wordIndex,
        letterIndex: charIdx,
        correct: isCorrect,
      });

      playKeySound(
        settings.soundOnClick,
        settings.soundVolume,
        !isCorrect,
        settings.soundOnError
      );

      // Compute live WPM & show exact delta (+WPM for 1 correct letter, -WPM for 1 wrong letter)
      const nextStats = computeCharStats(words, nextTyped, wordIndex);
      const nextCalc = calculateCloneWpm({
        correctChars: nextStats.correctChars,
        totalTypedChars: nextTotalKeys,
        activeErrors: nextStats.activeErrors,
        elapsedMs: nowMs,
        perfectChars: nextStats.perfectChars,
        wrongWordCorrectChars: nextStats.wrongWordCorrectChars,
        rules: WPM_RULES,
      });

      if (WPM_RULES.showKeystrokeWpmDelta) {
        if (isCorrect) {
          const delta =
            WPM_RULES.wpmFormulaMode === 'fixed'
              ? WPM_RULES.fixedWpmPerCorrectLetter
              : Math.max(0.1, nextCalc.gainPerCorrectLetter);
          setDeltaFeedback({
            id: Date.now() + Math.random(),
            text: `+${delta.toFixed(1)} wpm`,
            kind: 'positive',
          });
        } else if (WPM_RULES.enableErrorPenalty) {
          setDeltaFeedback({
            id: Date.now() + Math.random(),
            text: `-${WPM_RULES.errorPenaltyWpm.toFixed(1)} wpm`,
            kind: 'negative',
          });
        }
      }
      prevWpmRef.current = nextCalc.wpm;

      // Auto-finish if last word in words/quote/custom mode is typed completely & accurately
      if (
        config.mode !== 'time' &&
        wordIndex === words.length - 1 &&
        nextTyped[wordIndex] === targetWord
      ) {
        finishTest(
          words,
          nextTyped,
          wordIndex,
          nowMs,
          backspacedErrors,
          nextTotalKeys
        );
      }
    }
  };

  const currentStats = computeCharStats(words, typedWords, wordIndex);
  const currentCalc = calculateCloneWpm({
    correctChars: currentStats.correctChars,
    totalTypedChars: Math.max(totalKeystrokes, currentStats.correctChars),
    activeErrors: currentStats.activeErrors,
    elapsedMs,
    perfectChars: currentStats.perfectChars,
    wrongWordCorrectChars: currentStats.wrongWordCorrectChars,
    rules: WPM_RULES,
  });

  const totalLiveAttempts =
    currentStats.correctChars + currentStats.activeErrors + backspacedErrors;
  const liveAccuracy =
    totalLiveAttempts > 0
      ? Math.max(0, Math.min(100, (currentStats.correctChars / totalLiveAttempts) * 100))
      : 100;

  const remainingTime = Math.max(0, Math.ceil(config.time - elapsedMs / 1000));

  const showModifiers = config.mode === 'time' || config.mode === 'words';
  const showRightCard = config.mode !== 'zen';

  const renderConfigBar = () => (
    <>
      <div className="config-bar-grid">
        <div className={`config-card config-card-left ${!showModifiers ? 'card-hidden' : ''}`}>
          <button
            className={`config-btn ${config.punctuation ? 'active' : ''}`}
            onClick={() => onUpdateConfig({ punctuation: !config.punctuation })}
            tabIndex={showModifiers ? 0 : -1}
          >
            <AtSign size={14} /> punctuation
          </button>
          <button
            className={`config-btn ${config.numbers ? 'active' : ''}`}
            onClick={() => onUpdateConfig({ numbers: !config.numbers })}
            tabIndex={showModifiers ? 0 : -1}
          >
            <Hash size={14} /> numbers
          </button>
        </div>

        <div className="config-card config-card-center">
          {(['time', 'words', 'quote', 'zen', 'custom'] as TestMode[]).map((m) => (
            <button
              key={m}
              className={`config-btn ${config.mode === m ? 'active' : ''}`}
              onClick={() => onUpdateConfig({ mode: m })}
            >
              {m === 'time' && <Clock size={14} />}
              {m === 'words' && <Type size={14} />}
              {m === 'quote' && <Quote size={14} />}
              {m === 'zen' && <Wind size={14} />}
              {m === 'custom' && <Wrench size={14} />}
              {m}
            </button>
          ))}
        </div>

        <div className={`config-card config-card-right ${!showRightCard ? 'card-hidden' : ''}`}>
          {config.mode === 'time' && (
            <>
              {[15, 30, 60, 120].map((sec) => (
                <button
                  key={sec}
                  className={`config-btn ${config.time === sec ? 'active' : ''}`}
                  onClick={() => onUpdateConfig({ time: sec })}
                >
                  {sec}
                </button>
              ))}
              <button
                className="config-btn"
                title="Custom duration"
                onClick={() => {
                  setCustomNumDraft(String(config.time));
                  setShowCustomTimeModal(true);
                }}
              >
                <Wrench size={13} />
              </button>
            </>
          )}

          {config.mode === 'words' && (
            <>
              {[10, 25, 50, 100].map((cnt) => (
                <button
                  key={cnt}
                  className={`config-btn ${config.words === cnt ? 'active' : ''}`}
                  onClick={() => onUpdateConfig({ words: cnt })}
                >
                  {cnt}
                </button>
              ))}
              <button
                className="config-btn"
                title="Custom word count"
                onClick={() => {
                  setCustomNumDraft(String(config.words));
                  setShowCustomTimeModal(true);
                }}
              >
                <Wrench size={13} />
              </button>
            </>
          )}

          {config.mode === 'quote' &&
            (['all', 'short', 'medium', 'long', 'thicc'] as QuoteLength[]).map((ql) => (
              <button
                key={ql}
                className={`config-btn ${config.quoteLength === ql ? 'active' : ''}`}
                onClick={() => onUpdateConfig({ quoteLength: ql })}
              >
                {ql}
              </button>
            ))}

          {config.mode === 'custom' && (
            <button
              className="config-btn active"
              onClick={() => {
                setCustomDraft(config.customText);
                setShowCustomModal(true);
              }}
            >
              <Edit3 size={13} /> change
            </button>
          )}
        </div>
      </div>

      <button
        className="mobile-config-btn"
        onClick={() => setShowMobileConfig(true)}
      >
        <SlidersHorizontal size={15} /> test settings
      </button>
    </>
  );

  return (
    <div className="typing-stage">
      <div className={`config-bar-wrap ${focusMode ? 'focus-hidden' : ''}`}>
        {renderConfigBar()}
      </div>

      <div className="typing-container">
        <div className="language-row">
          <button
            className={`language-btn ${focusMode ? 'focus-hidden' : ''}`}
            onClick={() => setShowLangModal(true)}
          >
            <Globe size={14} /> {formatLanguageLabel(settings.language)}
            {isLoadingLang ? ' ...' : ''}
          </button>
        </div>

        {capsLock && settings.capsLockWarning && (
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <div className="capslock-warning">
              <AlertCircle size={14} /> Caps Lock
            </div>
          </div>
        )}

        <div className="typing-meta-row">
          <div className="live-stats-row">
            {settings.liveProgress &&
              (config.mode !== 'time' || isRunning) && (
                <span>
                  {config.mode === 'time'
                    ? remainingTime
                    : config.mode === 'zen'
                    ? `${wordIndex}`
                    : `${wordIndex}/${words.length}`}
                </span>
              )}

            {isRunning && settings.liveWpm && (
              <span className="live-stat-sub">
                <strong style={{ color: 'var(--main-color)', fontSize: '1.15rem' }}>
                  {formatSpeedUnit(
                    currentCalc.wpm,
                    settings.typingSpeedUnit,
                    settings.alwaysShowDecimal
                  )}
                </strong>{' '}
                {settings.typingSpeedUnit}
              </span>
            )}

            {isRunning && settings.liveAcc && (
              <span className="live-stat-sub">
                {Math.round(liveAccuracy)}% acc
              </span>
            )}

            {isRunning && deltaFeedback && WPM_RULES.showKeystrokeWpmDelta && (
              <span
                key={deltaFeedback.id}
                className={`wpm-delta-badge ${deltaFeedback.kind}`}
              >
                {deltaFeedback.text}
              </span>
            )}
          </div>

          {config.mode === 'zen' && (
            <span className={`zen-hint ${focusMode ? 'focus-hidden' : ''}`}>
              shift + enter to finish zen
            </span>
          )}

          {isJapaneseRomaji && (
            <span
              className="live-stat-sub"
              style={{
                color: jpStates[wordIndex]?.hasError ? 'var(--error-color)' : 'var(--sub-color)',
                fontSize: '0.9rem',
              }}
            >
              {jpStates[wordIndex]?.romajiBuffer
                ? `romaji: ${jpStates[wordIndex].romajiBuffer}`
                : jpStates[wordIndex]?.hasError
                ? 'romaji: err (backspace)'
                : 'romaji mode'}
            </span>
          )}
        </div>

        {/* Words Box */}
        <div
          className={`words-viewport ${config.mode === 'zen' ? 'zen-mode' : ''}`}
          style={{ fontSize: `${settings.fontSize}rem` }}
          onClick={() => {
            inputRef.current?.focus();
            setIsFocused(true);
          }}
        >
          <input
            ref={inputRef}
            className="hidden-input"
            type="text"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            onKeyDown={handleKeyDown}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
          />

          {!isFocused && settings.showOutOfFocusWarning && (
            <div className="out-of-focus-overlay">
              <MousePointer size={16} />
              <span>Click here or press any key to focus</span>
            </div>
          )}

          <div
            ref={wordsInnerRef}
            className={`words-inner ${
              !isFocused && settings.showOutOfFocusWarning ? 'blurred' : ''
            } ${settings.funbox === 'mirror' ? 'funbox-mirror' : ''} ${
              settings.funbox === 'upside_down' ? 'funbox-upside-down' : ''
            }`}
            style={{
              transform: `translate3d(0, -${scrollOffsetY}px, 0)`,
              transition: !isFocused && settings.showOutOfFocusWarning
                ? 'opacity 0.25s ease, filter 0.25s ease'
                : settings.smoothLineScroll
                ? 'transform 125ms cubic-bezier(0.4, 0, 0.2, 1)'
                : 'none',
            }}
          >
            {/* Caret */}
            <div
              className={`caret style-${settings.caretStyle} ${isTypingIdle ? 'blink' : ''}`}
              style={{
                height: settings.caretStyle === 'underline' ? undefined : `${caretPos.height}px`,
                transform: `translate3d(${caretPos.left}px, ${caretPos.top}px, 0)`,
                transition:
                  snapCaret || settings.smoothCaret === 'off'
                    ? 'none'
                    : settings.smoothCaret === 'fast'
                    ? 'transform 85ms cubic-bezier(0.4, 0, 0.2, 1)'
                    : settings.smoothCaret === 'slow'
                    ? 'transform 150ms cubic-bezier(0.4, 0, 0.2, 1)'
                    : 'transform 100ms cubic-bezier(0.4, 0, 0.2, 1)',
              }}
            />

            {words.map((word, wIdx) => {
              const typed = typedWords[wIdx] ?? '';
              const isPast = wIdx < wordIndex;
              const wordHasError = isPast && typed !== word;

              if (config.mode === 'zen') {
                return (
                  <div key={wIdx} ref={(el) => { wordRefs.current[wIdx] = el; }} className="word">
                    {(typed || ' ').split('').map((ch, lIdx) => (
                      <span key={lIdx} className="letter correct">
                        {typed ? ch : '\u00A0'}
                      </span>
                    ))}
                  </div>
                );
              }

              const extra = typed.length > word.length ? typed.slice(word.length) : '';
              const jpState = isJapaneseRomaji ? jpStates[wIdx] : undefined;

              return (
                <div
                  key={wIdx}
                  ref={(el) => { wordRefs.current[wIdx] = el; }}
                  className={`word ${wordHasError && !settings.blindMode ? 'error-underline' : ''}`}
                >
                  {word.split('').map((ch, lIdx) => {
                    const typedCh = typed[lIdx];
                    let cls = 'letter';
                    if (
                      isJapaneseRomaji &&
                      wIdx === wordIndex &&
                      jpState?.hasError &&
                      lIdx === jpState.matchedChars
                    ) {
                      cls += ' incorrect';
                    } else if (typedCh !== undefined) {
                      if (settings.blindMode || typedCh === ch) {
                        if (settings.colorfulMode) {
                          cls += ' flip-colors';
                        } else {
                          cls += settings.flipTestColors ? ' flip-colors' : ' correct';
                        }
                      } else {
                        cls += ' incorrect';
                      }
                    }
                    return (
                      <span key={lIdx} className={cls}>
                        {ch}
                      </span>
                    );
                  })}

                  {!settings.hideExtraLetters &&
                    extra.split('').map((ch, eIdx) => (
                      <span key={`ex-${eIdx}`} className="letter extra">
                        {ch}
                      </span>
                    ))}
                </div>
              );
            })}
          </div>
        </div>

        <div className={`restart-row ${focusMode ? 'focus-hidden' : ''}`}>
          <button
            ref={restartBtnRef}
            className="restart-btn"
            onClick={() => initTest()}
            title="Restart Test"
            aria-label="Restart Test"
          >
            <RotateCcw size={18} />
            <span className="restart-tooltip">Restart Test</span>
          </button>

          {config.mode === 'zen' && isRunning && (
            <button
              className="secondary-btn"
              onClick={() =>
                finishTest(
                  words,
                  typedWords,
                  wordIndex,
                  elapsedMs,
                  backspacedErrors,
                  totalKeystrokes
                )
              }
            >
              finish zen
            </button>
          )}
        </div>
      </div>

      {/* Language Modal */}
      {showLangModal && (
        <div className="modal-backdrop" onClick={() => setShowLangModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header" style={{ padding: '0 1rem' }}>
              <Search size={16} style={{ color: 'var(--sub-color)', flexShrink: 0 }} />
              <input
                type="text"
                placeholder="Language..."
                value={langSearch}
                onChange={(e) => setLangSearch(e.target.value)}
                autoFocus
                style={{
                  width: '100%',
                  padding: '1rem 0.5rem',
                  background: 'transparent',
                  border: 'none',
                  fontSize: '1rem',
                }}
              />
              <button onClick={() => setShowLangModal(false)} style={{ color: 'var(--sub-color)' }}>
                <X size={18} />
              </button>
            </div>
            <div className="modal-body" style={{ padding: '0.25rem 0', gap: 0 }}>
              {LANGUAGES.filter((l) =>
                l.label.toLowerCase().includes(langSearch.toLowerCase().trim())
              ).map((lang) => {
                const isActive =
                  normalizeLanguageId(settings.language) === lang.id;
                return (
                  <button
                    key={lang.id}
                    className={`list-option ${isActive ? 'active' : ''}`}
                    style={{ borderRadius: 0, justifyContent: 'flex-start', gap: '0.6rem' }}
                    onClick={() => {
                      onUpdateSettings({ language: lang.id });
                      setShowLangModal(false);
                      setLangSearch('');
                    }}
                  >
                    <span style={{ width: 14, display: 'inline-flex', justifyContent: 'center' }}>
                      {isActive && <Check size={12} />}
                    </span>
                    <span>{lang.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Custom Text Modal */}
      {showCustomModal && (
        <div className="modal-backdrop" onClick={() => setShowCustomModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <strong>Custom text</strong>
              <button onClick={() => setShowCustomModal(false)}>
                <X size={18} />
              </button>
            </div>
            <div className="modal-body">
              <textarea
                rows={5}
                value={customDraft}
                onChange={(e) => setCustomDraft(e.target.value)}
                style={{ width: '100%', padding: '0.75rem', resize: 'vertical' }}
              />
              <button
                className="primary-btn"
                onClick={() => {
                  onUpdateConfig({ customText: customDraft });
                  setShowCustomModal(false);
                }}
              >
                ok
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Custom Time/Word Count Modal */}
      {showCustomTimeModal && (
        <div className="modal-backdrop" onClick={() => setShowCustomTimeModal(false)}>
          <div className="modal-card" style={{ maxWidth: 360 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <strong>
                Custom {config.mode === 'time' ? 'duration (seconds)' : 'word count'}
              </strong>
              <button onClick={() => setShowCustomTimeModal(false)}>
                <X size={18} />
              </button>
            </div>
            <div className="modal-body">
              <input
                type="number"
                min={1}
                max={config.mode === 'time' ? 3600 : 1000}
                value={customNumDraft}
                onChange={(e) => setCustomNumDraft(e.target.value)}
                style={{ padding: '0.6rem 0.75rem' }}
              />
              <button
                className="primary-btn"
                onClick={() => {
                  const n = Math.max(1, parseInt(customNumDraft, 10) || 30);
                  if (config.mode === 'time') onUpdateConfig({ time: n });
                  else onUpdateConfig({ words: n });
                  setShowCustomTimeModal(false);
                }}
              >
                apply
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Test Settings Modal */}
      {showMobileConfig && (
        <div className="modal-backdrop" onClick={() => setShowMobileConfig(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <strong>Test configuration</strong>
              <button onClick={() => setShowMobileConfig(false)}>
                <X size={18} />
              </button>
            </div>
            <div className="modal-body" style={{ gap: '0.75rem' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                {(['time', 'words', 'quote', 'zen', 'custom'] as TestMode[]).map((m) => (
                  <button
                    key={m}
                    className={`secondary-btn ${config.mode === m ? 'active' : ''}`}
                    onClick={() => onUpdateConfig({ mode: m })}
                  >
                    {m}
                  </button>
                ))}
              </div>
              {config.mode === 'time' && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                  {[15, 30, 60, 120].map((s) => (
                    <button
                      key={s}
                      className={`secondary-btn ${config.time === s ? 'active' : ''}`}
                      onClick={() => onUpdateConfig({ time: s })}
                    >
                      {s}s
                    </button>
                  ))}
                </div>
              )}
              {config.mode === 'words' && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                  {[10, 25, 50, 100].map((w) => (
                    <button
                      key={w}
                      className={`secondary-btn ${config.words === w ? 'active' : ''}`}
                      onClick={() => onUpdateConfig({ words: w })}
                    >
                      {w} words
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
