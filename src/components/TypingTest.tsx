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
  Clock,
  Edit3,
  Globe,
  Hash,
  Quote,
  RotateCcw,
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
  generateWords,
  getRandomQuote,
} from '../data/wordlists';
import { playKeySound } from '../utils/sound';
import { calculateCloneWpm, formatSpeedUnit } from '../utils/wpmEngine';

interface TypingTestProps {
  config: TestConfig;
  settings: AppSettings;
  onUpdateConfig: (patch: Partial<TestConfig>) => void;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onFocusModeChange: (active: boolean) => void;
  onComplete: (result: TestResult) => void;
  onOpenCloneRulesModal: () => void;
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
  onUpdateConfig,
  onUpdateSettings,
  onFocusModeChange,
  onComplete,
  onOpenCloneRulesModal,
  repeatWordsOverride,
  clearRepeatOverride,
  restartSignal,
}) => {
  const [words, setWords] = useState<string[]>([]);
  const [quoteAuthor, setQuoteAuthor] = useState<string | undefined>(undefined);
  const [typedWords, setTypedWords] = useState<string[]>([]);
  const [wordIndex, setWordIndex] = useState(0);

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
  const [scrollOffsetY, setScrollOffsetY] = useState(0);
  const [caretPos, setCaretPos] = useState({ left: 0, top: 0 });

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
    (currentWords: string[], currentTyped: string[], currentWIdx: number) => {
      let correctChars = 0;
      let activeErrors = 0;
      let extraChars = 0;
      let missedChars = 0;

      if (config.mode === 'zen') {
        for (let i = 0; i <= currentWIdx; i++) {
          const t = currentTyped[i] ?? '';
          correctChars += t.length;
        }
        return { correctChars, activeErrors: 0, extraChars: 0, missedChars: 0 };
      }

      for (let i = 0; i <= currentWIdx; i++) {
        const target = currentWords[i] ?? '';
        const typed = currentTyped[i] ?? '';

        for (let j = 0; j < typed.length; j++) {
          if (j < target.length) {
            if (typed[j] === target[j]) {
              correctChars++;
            } else {
              activeErrors++;
            }
          } else {
            extraChars++;
            activeErrors++;
          }
        }

        // Count missed chars only for completed words before currentWIdx
        if (i < currentWIdx && typed.length < target.length) {
          missedChars += target.length - typed.length;
        }
        // Spaces between completed words count as 1 correct char if word had no missed/extra
        if (i < currentWIdx) {
          correctChars += 1;
        }
      }

      return { correctChars, activeErrors, extraChars, missedChars };
    },
    [config.mode]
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
      setWordIndex(0);
      setIsRunning(false);
      setElapsedMs(0);
      setBackspacedErrors(0);
      setTotalKeystrokes(0);
      setDeltaFeedback(null);
      setScrollOffsetY(0);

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
    if (repeatWordsOverride && repeatWordsOverride.length > 0) {
      initTest(repeatWordsOverride);
      clearRepeatOverride();
    } else {
      initTest();
    }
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
        rules: settings.cloneRules,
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
        chartData: [...chartDataRef.current],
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
      settings.cloneRules,
      settings.language,
    ]
  );

  // Timer loop while running
  useEffect(() => {
    if (!isRunning) return;

    const interval = window.setInterval(() => {
      if (!startTimeRef.current) return;
      const now = performance.now();
      const elapsed = now - startTimeRef.current;
      setElapsedMs(elapsed);

      const sec = Math.floor(elapsed / 1000);
      if (sec > lastSampledSecRef.current) {
        lastSampledSecRef.current = sec;
        const stats = computeCharStats(words, typedWords, wordIndex);
        const calc = calculateCloneWpm({
          correctChars: stats.correctChars,
          totalTypedChars: Math.max(totalKeystrokes, stats.correctChars),
          activeErrors: stats.activeErrors,
          elapsedMs: elapsed,
          rules: settings.cloneRules,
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
          words,
          typedWords,
          wordIndex,
          config.time * 1000,
          backspacedErrors,
          totalKeystrokes
        );
      }
    }, 100);

    return () => clearInterval(interval);
  }, [
    isRunning,
    config.mode,
    config.time,
    words,
    typedWords,
    wordIndex,
    backspacedErrors,
    totalKeystrokes,
    computeCharStats,
    settings.cloneRules,
    finishTest,
  ]);

  // Update caret position and 3-line scroll offset
  useLayoutEffect(() => {
    const wordEl = wordRefs.current[wordIndex];
    const innerEl = wordsInnerRef.current;
    if (!wordEl || !innerEl) return;

    // Scroll line if needed (keep active line on row 1 or 2)
    const lineHeight = wordEl.offsetHeight || 40;
    const wordTop = wordEl.offsetTop;
    if (config.mode !== 'zen') {
      if (wordTop - scrollOffsetY >= lineHeight * 2) {
        setScrollOffsetY(wordTop - lineHeight);
      } else if (wordTop < scrollOffsetY) {
        setScrollOffsetY(Math.max(0, wordTop));
      }
    }

    const typed = typedWords[wordIndex] ?? '';
    const letterEls = wordEl.querySelectorAll<HTMLElement>('.letter');
    let left = wordEl.offsetLeft;
    const top = wordEl.offsetTop;

    if (typed.length > 0 && letterEls.length > 0) {
      const idx = Math.min(typed.length - 1, letterEls.length - 1);
      const targetLetter = letterEls[idx];
      if (targetLetter) {
        left = wordEl.offsetLeft + targetLetter.offsetLeft + targetLetter.offsetWidth;
      }
    } else if (letterEls.length > 0) {
      left = wordEl.offsetLeft + letterEls[0].offsetLeft;
    }

    setCaretPos({ left, top: top + 3 });
  }, [wordIndex, typedWords, words, scrollOffsetY, config.mode, settings.fontSize]);

  // Global Tab+Enter shortcut
  useEffect(() => {
    const onGlobalKeyDown = (e: KeyboardEvent) => {
      if (typeof e.getModifierState === 'function') {
        setCapsLock(e.getModifierState('CapsLock'));
      }

      if (e.key === 'Tab') {
        if (settings.quickRestart === 'tab') {
          e.preventDefault();
          initTest();
          return;
        }
        tabPressedRef.current = true;
        setTimeout(() => {
          tabPressedRef.current = false;
        }, 600);
      } else if (e.key === 'Enter' && tabPressedRef.current) {
        e.preventDefault();
        tabPressedRef.current = false;
        initTest();
      }
    };
    window.addEventListener('keydown', onGlobalKeyDown);
    return () => window.removeEventListener('keydown', onGlobalKeyDown);
  }, [initTest, settings.quickRestart]);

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

    // Start test on first valid key
    const isPrintable = e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey;
    if (!isRunning && (isPrintable || e.key === ' ')) {
      startTimeRef.current = performance.now();
      setIsRunning(true);
      onFocusModeChange(true);
    }

    const nowMs = startTimeRef.current ? performance.now() - startTimeRef.current : 0;

    // Backspace handling (including backspacing wrong letters & previous word errors!)
    if (e.key === 'Backspace') {
      e.preventDefault();
      if (settings.confidenceMode === 'max') return;

      const currentTyped = typedWords[wordIndex] ?? '';
      const targetWord = words[wordIndex] ?? '';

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
            if (settings.cloneRules.backspaceRecovery && settings.cloneRules.enableErrorPenalty) {
              const recWpm =
                recoveredCount *
                settings.cloneRules.errorPenaltyWpm *
                settings.cloneRules.backspaceRecoveryRatio;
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
            settings.cloneRules.backspaceRecovery &&
            settings.cloneRules.enableErrorPenalty &&
            settings.cloneRules.showKeystrokeWpmDelta
          ) {
            const recoveredWpm =
              settings.cloneRules.errorPenaltyWpm *
              settings.cloneRules.backspaceRecoveryRatio;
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
        (settings.cloneRules.allowBackspacePreviousWord || settings.freedomMode) &&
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
      if (currentTyped.length === 0 && settings.strictSpace) return;
      if (currentTyped.length === 0) return;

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

      // Max extra letters guard
      if (currentTyped.length >= targetWord.length + 12) return;

      const charIdx = currentTyped.length;
      const isCorrect = charIdx < targetWord.length && e.key === targetWord[charIdx];

      // Stop on error option
      if (!isCorrect && settings.stopOnError === 'letter') {
        playKeySound(settings.soundOnClick, settings.soundVolume, true, settings.soundOnError);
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
        rules: settings.cloneRules,
      });

      if (settings.cloneRules.showKeystrokeWpmDelta) {
        if (isCorrect) {
          const delta =
            settings.cloneRules.wpmFormulaMode === 'fixed'
              ? settings.cloneRules.fixedWpmPerCorrectLetter
              : Math.max(0.1, nextCalc.gainPerCorrectLetter);
          setDeltaFeedback({
            id: Date.now() + Math.random(),
            text: `+${delta.toFixed(1)} wpm`,
            kind: 'positive',
          });
        } else if (settings.cloneRules.enableErrorPenalty) {
          setDeltaFeedback({
            id: Date.now() + Math.random(),
            text: `-${settings.cloneRules.errorPenaltyWpm.toFixed(1)} wpm`,
            kind: 'negative',
          });
        }
      }
      prevWpmRef.current = nextCalc.wpm;

      // Auto-finish if last word in words/quote/custom mode is typed completely & accurately
      if (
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
    rules: settings.cloneRules,
  });

  const totalLiveAttempts =
    currentStats.correctChars + currentStats.activeErrors + backspacedErrors;
  const liveAccuracy =
    totalLiveAttempts > 0
      ? Math.max(0, Math.min(100, (currentStats.correctChars / totalLiveAttempts) * 100))
      : 100;

  const remainingTime = Math.max(0, Math.ceil(config.time - elapsedMs / 1000));

  const renderConfigBar = () => (
    <>
      <div className="config-bar">
        {(config.mode === 'time' || config.mode === 'words') && (
          <>
            <div className="config-group">
              <button
                className={`config-btn ${config.punctuation ? 'active' : ''}`}
                onClick={() => onUpdateConfig({ punctuation: !config.punctuation })}
              >
                <AtSign size={14} /> punctuation
              </button>
              <button
                className={`config-btn ${config.numbers ? 'active' : ''}`}
                onClick={() => onUpdateConfig({ numbers: !config.numbers })}
              >
                <Hash size={14} /> numbers
              </button>
            </div>
            <div className="config-spacer" />
          </>
        )}

        <div className="config-group">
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

        {config.mode !== 'zen' && <div className="config-spacer" />}

        <div className="config-group">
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
      <div className={`config-bar-wrap ${isRunning ? 'focus-hidden' : ''}`}>
        {renderConfigBar()}

        {/* Clone Custom Rules Quick Bar */}
        <div className="clone-rules-bar">
          <button
            className="clone-rule-chip"
            onClick={onOpenCloneRulesModal}
            title="Atur aturan WPM clone ini"
          >
            <span>+1 huruf benar:</span>
            <strong>
              {settings.cloneRules.wpmFormulaMode === 'fixed'
                ? `+${settings.cloneRules.fixedWpmPerCorrectLetter} wpm`
                : `~+${currentCalc.gainPerCorrectLetter.toFixed(1)} wpm`}
            </strong>
          </button>

          <button
            className="clone-rule-chip penalty"
            onClick={() =>
              onUpdateSettings({
                cloneRules: {
                  ...settings.cloneRules,
                  enableErrorPenalty: !settings.cloneRules.enableErrorPenalty,
                },
              })
            }
            title="Klik untuk toggle penalti salah huruf"
          >
            <span>salah huruf:</span>
            <strong>
              {settings.cloneRules.enableErrorPenalty
                ? `-${settings.cloneRules.errorPenaltyWpm} wpm`
                : 'off'}
            </strong>
          </button>

          <button
            className="clone-rule-chip"
            onClick={() =>
              onUpdateSettings({
                cloneRules: {
                  ...settings.cloneRules,
                  backspaceRecovery: !settings.cloneRules.backspaceRecovery,
                },
              })
            }
            title="Klik untuk toggle pemulihan WPM saat backspace huruf salah"
          >
            <span>backspace salah:</span>
            <strong>
              {settings.cloneRules.backspaceRecovery ? 'pulihkan wpm' : 'tetap penalti'}
            </strong>
          </button>
        </div>
      </div>

      <div className="typing-container" style={{ marginTop: '1.5rem' }}>
        {capsLock && settings.capsLockWarning && (
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <div className="capslock-warning">
              <AlertCircle size={14} /> Caps Lock
            </div>
          </div>
        )}

        <div className="typing-meta-row">
          <div className="live-stats-row">
            {settings.liveProgress && (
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

            {isRunning && deltaFeedback && settings.cloneRules.showKeystrokeWpmDelta && (
              <span
                key={deltaFeedback.id}
                className={`wpm-delta-badge ${deltaFeedback.kind}`}
              >
                {deltaFeedback.text}
              </span>
            )}
          </div>

          <button
            className={`language-btn ${isRunning ? 'focus-hidden' : ''}`}
            onClick={() => setShowLangModal(true)}
          >
            <Globe size={14} /> {settings.language}
          </button>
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
              Click here or press any key to focus
            </div>
          )}

          <div
            ref={wordsInnerRef}
            className={`words-inner ${
              !isFocused && settings.showOutOfFocusWarning ? 'blurred' : ''
            }`}
            style={{
              transform: `translateY(-${scrollOffsetY}px)`,
              transition: settings.smoothLineScroll ? 'transform 0.14s ease-out' : 'none',
            }}
          >
            {/* Caret */}
            <div
              className={`caret style-${settings.caretStyle} ${!isRunning ? 'blink' : ''}`}
              style={{
                left: `${caretPos.left}px`,
                top: `${caretPos.top}px`,
                transition:
                  settings.smoothCaret === 'off'
                    ? 'none'
                    : settings.smoothCaret === 'fast'
                    ? 'left 55ms ease, top 80ms ease'
                    : settings.smoothCaret === 'slow'
                    ? 'left 130ms ease, top 160ms ease'
                    : 'left 85ms ease, top 110ms ease',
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

              return (
                <div
                  key={wIdx}
                  ref={(el) => { wordRefs.current[wIdx] = el; }}
                  className={`word ${wordHasError && !settings.blindMode ? 'error-underline' : ''}`}
                >
                  {word.split('').map((ch, lIdx) => {
                    const typedCh = typed[lIdx];
                    let cls = 'letter';
                    if (typedCh !== undefined) {
                      if (settings.blindMode || typedCh === ch) {
                        cls += settings.flipTestColors ? ' flip-colors' : ' correct';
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

        <div className="restart-row">
          <button
            className="restart-btn"
            onClick={() => initTest()}
            title="Restart test (Tab + Enter)"
          >
            <RotateCcw size={18} />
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
            <div className="modal-header">
              <input
                type="text"
                placeholder="Search language..."
                value={langSearch}
                onChange={(e) => setLangSearch(e.target.value)}
                autoFocus
                style={{ width: '100%', padding: '0.5rem 0.75rem' }}
              />
              <button onClick={() => setShowLangModal(false)}>
                <X size={18} />
              </button>
            </div>
            <div className="modal-body">
              {LANGUAGES.filter((l) =>
                l.label.toLowerCase().includes(langSearch.toLowerCase())
              ).map((lang) => (
                <button
                  key={lang.id}
                  className={`list-option ${settings.language === lang.id ? 'active' : ''}`}
                  onClick={() => {
                    onUpdateSettings({ language: lang.id });
                    setShowLangModal(false);
                  }}
                >
                  <span>{lang.label}</span>
                  {settings.language === lang.id && <span>active</span>}
                </button>
              ))}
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
