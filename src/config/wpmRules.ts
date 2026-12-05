import { CloneRulesConfig } from '../types';

/**
 * ============================================================================
 * MONKEYTYPE — CODE-ONLY WPM BOOST & RULES CONFIGURATION
 * ============================================================================
 * Pengaturan boost & peraturan WPM ini HANYA dapat diubah melalui file ini
 * (GitHub/code) dan tidak ditampilkan di antarmuka web.
 *
 * Edit nilai di bawah ini lalu commit/push ke GitHub:
 * - wpmBoostMultiplier       : pengali WPM (1.0 = normal, 1.25 = boost +25%, 1.5 = +50%)
 * - wpmBoostPerCorrectLetter : tambahan WPM datar setiap 1 huruf benar diketik
 * - enableErrorPenalty       : true = huruf salah mengurangi WPM (ringan)
 * - errorPenaltyWpm          : jumlah WPM yang dikurangi per 1 huruf salah aktif
 * - backspaceRecovery        : true = Backspace huruf salah memulihkan penalti WPM
 * - backspaceRecoveryRatio   : rasio pemulihan (1.0 = 100% pulih)
 * - allowBackspacePreviousWord: true = boleh Backspace ke kata sebelumnya
 * - wpmFormulaMode           : 'hybrid' (standar + boost) | 'fixed' (+X WPM tetap per huruf benar)
 * - fixedWpmPerCorrectLetter : jumlah WPM per 1 huruf benar (khusus mode 'fixed')
 * - showKeystrokeWpmDelta    : false = sembunyikan badge +WPM/-WPM di layar
 */
export const WPM_RULES: CloneRulesConfig = {
  wpmBoostMultiplier: 1.25,
  wpmBoostPerCorrectLetter: 0.15,
  enableErrorPenalty: true,
  errorPenaltyWpm: 1.0,
  backspaceRecovery: true,
  backspaceRecoveryRatio: 1.0,
  allowBackspacePreviousWord: true,
  wpmFormulaMode: 'hybrid',
  fixedWpmPerCorrectLetter: 1.5,
  showKeystrokeWpmDelta: false,
};
