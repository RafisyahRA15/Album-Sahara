import { AppSettings, TestConfig, UserAccount } from '../types';

export const DEFAULT_SETTINGS: AppSettings = {
  difficulty: 'normal',
  quickRestart: 'tab',
  blindMode: false,
  alwaysShowWordsHistory: false,
  language: 'english',
  funbox: 'none',

  freedomMode: true,
  strictSpace: false,
  stopOnError: 'off',
  confidenceMode: 'off',
  hideExtraLetters: false,
  lazyMode: false,

  soundVolume: 0.5,
  soundOnClick: 'cherrymx',
  soundOnError: true,

  smoothCaret: 'medium',
  caretStyle: 'default',

  liveWpm: true,
  liveAcc: true,
  liveProgress: true,
  smoothLineScroll: true,
  alwaysShowDecimal: false,
  typingSpeedUnit: 'wpm',
  fontSize: 1.5,
  fontFamily: 'Roboto Mono',

  theme: 'serika dark',
  colorfulMode: false,
  flipTestColors: false,

  showKeyTips: true,
  showOutOfFocusWarning: true,
  capsLockWarning: true,

  cloneRules: {
    enableErrorPenalty: true,
    errorPenaltyWpm: 2.0,
    backspaceRecovery: true,
    backspaceRecoveryRatio: 1.0,
    allowBackspacePreviousWord: true,
    wpmFormulaMode: 'hybrid',
    fixedWpmPerCorrectLetter: 1.5,
    showKeystrokeWpmDelta: true,
  },
};

export const DEFAULT_TEST_CONFIG: TestConfig = {
  mode: 'time',
  time: 30,
  words: 25,
  quoteLength: 'medium',
  punctuation: false,
  numbers: false,
  customText: 'The quick brown fox jumps over the lazy dog',
};

const SETTINGS_KEY = 'mt_clone_settings_v1';
const CONFIG_KEY = 'mt_clone_config_v1';
const USER_KEY = 'mt_clone_user_v1';

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      cloneRules: {
        ...DEFAULT_SETTINGS.cloneRules,
        ...(parsed.cloneRules ?? {}),
      },
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // ignore storage quota errors
  }
}

export function loadTestConfig(): TestConfig {
  try {
    const raw = localStorage.getItem(CONFIG_KEY);
    if (!raw) return DEFAULT_TEST_CONFIG;
    return { ...DEFAULT_TEST_CONFIG, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_TEST_CONFIG;
  }
}

export function saveTestConfig(config: TestConfig): void {
  try {
    localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
  } catch {
    // ignore
  }
}

export function loadUserAccount(): UserAccount | null {
  try {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function saveUserAccount(user: UserAccount | null): void {
  try {
    if (!user) {
      localStorage.removeItem(USER_KEY);
    } else {
      localStorage.setItem(USER_KEY, JSON.stringify(user));
    }
  } catch {
    // ignore
  }
}
