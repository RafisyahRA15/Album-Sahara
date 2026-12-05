export type TestMode = 'time' | 'words' | 'quote' | 'zen' | 'custom';
export type QuoteLength = 'all' | 'short' | 'medium' | 'long' | 'thicc';
export type CaretStyle = 'off' | 'default' | 'block' | 'outline' | 'underline';
export type Difficulty = 'normal' | 'expert' | 'master';
export type SoundPack = 'off' | 'cherrymx' | 'nk creams' | 'typewriter' | 'osu' | 'beep';
export type WpmFormulaMode = 'hybrid' | 'fixed';

export type PageRoute = '/' | '/leaderboards' | '/about' | '/settings' | '/login';

export interface ThemeDef {
  name: string;
  bgColor: string;
  mainColor: string;
  caretColor: string;
  subColor: string;
  subAltColor: string;
  textColor: string;
  errorColor: string;
  errorExtraColor: string;
  isLight?: boolean;
}

export interface CloneRulesConfig {
  /** Multiplier applied to base WPM (e.g. 1.25 = +25% WPM boost, 1.0 = normal) */
  wpmBoostMultiplier: number;
  /** Extra flat WPM added per correct letter typed (boosts WPM faster as you type) */
  wpmBoostPerCorrectLetter: number;
  /** Whether per-letter error penalty is active */
  enableErrorPenalty: boolean;
  /** WPM deducted per wrong letter typed */
  errorPenaltyWpm: number;
  /** Whether backspacing a wrong letter recovers the deducted WPM */
  backspaceRecovery: boolean;
  /** Recovery ratio (1 = 100% of that letter's penalty recovered on backspace) */
  backspaceRecoveryRatio: number;
  /** Allow backspacing into previous words that still contain errors */
  allowBackspacePreviousWord: boolean;
  /** Calculation mode: 'hybrid' (boosted standard WPM - error penalty) or 'fixed' (+X WPM per correct letter, -Y WPM per error) */
  wpmFormulaMode: WpmFormulaMode;
  /** Used in 'fixed' mode: WPM gained per 1 correct letter */
  fixedWpmPerCorrectLetter: number;
  /** Show floating/inline +WPM / -WPM keystroke delta badge */
  showKeystrokeWpmDelta: boolean;
}

export interface AppSettings {
  // Behavior
  difficulty: Difficulty;
  quickRestart: 'off' | 'tab' | 'esc';
  blindMode: boolean;
  alwaysShowWordsHistory: boolean;
  language: string;
  funbox: 'none' | 'mirror' | 'upside_down' | 'nospace' | 'memory';
  // Input
  freedomMode: boolean;
  strictSpace: boolean;
  stopOnError: 'off' | 'word' | 'letter';
  confidenceMode: 'off' | 'on' | 'max';
  hideExtraLetters: boolean;
  lazyMode: boolean;
  // Sound
  soundVolume: number;
  soundOnClick: SoundPack;
  soundOnError: boolean;
  // Caret
  smoothCaret: 'off' | 'slow' | 'medium' | 'fast';
  caretStyle: CaretStyle;
  // Appearance
  liveWpm: boolean;
  liveAcc: boolean;
  liveProgress: boolean;
  smoothLineScroll: boolean;
  alwaysShowDecimal: boolean;
  typingSpeedUnit: 'wpm' | 'cpm' | 'wps';
  fontSize: number; // rem multiplier (1, 1.25, 1.5, 2)
  fontFamily: string;
  // Theme
  theme: string;
  colorfulMode: boolean;
  flipTestColors: boolean;
  // Hide elements
  showKeyTips: boolean;
  showOutOfFocusWarning: boolean;
  capsLockWarning: boolean;
}

export interface TestConfig {
  mode: TestMode;
  time: number; // seconds
  words: number; // word count
  quoteLength: QuoteLength;
  punctuation: boolean;
  numbers: boolean;
  customText: string;
}

export interface ChartPoint {
  second: number;
  wpm: number;
  raw: number;
  burst: number;
  errors: number;
}

export interface ReplayEvent {
  t: number; // ms since start
  key: string;
  wordIndex: number;
  letterIndex: number;
  correct: boolean | null;
}

export interface WordHistoryItem {
  target: string;
  typed: string;
  hasError: boolean;
}

export interface TestResult {
  id: string;
  timestamp: number;
  wpm: number;
  rawWpm: number;
  baseWpm: number;
  accuracy: number;
  consistency: number;
  correctChars: number;
  incorrectChars: number;
  extraChars: number;
  missedChars: number;
  backspacedErrors: number;
  totalPenaltyWpm: number;
  avgGainPerCorrectLetter: number;
  elapsedSeconds: number;
  mode: TestMode;
  modeDetail: string;
  language: string;
  punctuation: boolean;
  numbers: boolean;
  isPb: boolean;
  chartData: ChartPoint[];
  wordHistory: WordHistoryItem[];
  replayEvents: ReplayEvent[];
  quoteAuthor?: string;
}

export interface UserAccount {
  username: string;
  email: string;
  joinedAt: number;
  xp: number;
  testsStarted: number;
  testsCompleted: number;
  timeTypingSeconds: number;
  personalBests: Record<string, number>; // e.g. "time_15": 112, "words_10": 134
  history: TestResult[];
}

export interface LeaderboardEntry {
  rank: number;
  name: string;
  wpm: number;
  accuracy: number;
  raw: number;
  consistency: number;
  date: string;
  badge?: string;
  isCurrentUser?: boolean;
}
