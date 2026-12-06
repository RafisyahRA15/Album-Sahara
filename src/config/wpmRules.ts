import { CloneRulesConfig } from '../types';

// --- Boost WPM (ubah di sini) ---
export const WPM_BOOST = 1.10;   // pengali WPM (1 = tanpa boost)
export const ERROR_KEEP = 0.5;   // 0-1: porsi huruf benar di kata salah yang tetap dihitung (1 = salah tidak menurunkan sama sekali)

export const WPM_RULES: CloneRulesConfig = {
  wpmBoostMultiplier: WPM_BOOST,
  wpmBoostPerCorrectLetter: 0,
  enableErrorPenalty: ERROR_KEEP < 1,
  errorPenaltyWpm: 0,
  backspaceRecovery: true,
  backspaceRecoveryRatio: 1.0,
  allowBackspacePreviousWord: true,
  wpmFormulaMode: 'hybrid',
  fixedWpmPerCorrectLetter: 1.5,
  showKeystrokeWpmDelta: false,
};
