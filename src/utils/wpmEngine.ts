import { CloneRulesConfig } from '../types';
import { WPM_RULES } from '../config/wpmRules';

export interface WpmCalculation {
  wpm: number;
  baseWpm: number;
  rawWpm: number;
  penaltyWpm: number;
  gainPerCorrectLetter: number;
}

/**
 * Computes WPM with the Monkeytype Clone custom rules:
 * - Hybrid mode: Base WPM = (correctChars / 5) / minutes, minus active error penalty.
 *   1 correct letter increases WPM by ~ (12 / elapsedSeconds) WPM.
 * - Fixed mode: Each correct letter adds `fixedWpmPerCorrectLetter` WPM,
 *   and each active wrong letter deducts `errorPenaltyWpm` WPM.
 * - Backspacing a wrong letter removes it from activeErrors, recovering its penalty!
 */
export function calculateCloneWpm(params: {
  correctChars: number;
  totalTypedChars: number;
  activeErrors: number;
  elapsedMs: number;
  rules?: CloneRulesConfig;
}): WpmCalculation {
  const { correctChars, totalTypedChars, activeErrors, elapsedMs, rules = WPM_RULES } = params;
  const elapsedSec = Math.max(elapsedMs / 1000, 0.5);
  const minutes = elapsedSec / 60;

  const baseWpm = (correctChars / 5) / minutes;
  const rawWpm = (totalTypedChars / 5) / minutes;
  const penaltyWpm = rules.enableErrorPenalty
    ? activeErrors * rules.errorPenaltyWpm
    : 0;

  let wpm: number;
  let gainPerCorrectLetter: number;

  if (rules.wpmFormulaMode === 'fixed') {
    const boostedFixed = rules.fixedWpmPerCorrectLetter * rules.wpmBoostMultiplier;
    wpm = Math.max(0, correctChars * boostedFixed - penaltyWpm);
    gainPerCorrectLetter = boostedFixed;
  } else {
    const boostedBase = baseWpm * rules.wpmBoostMultiplier + correctChars * rules.wpmBoostPerCorrectLetter;
    wpm = Math.max(0, boostedBase - penaltyWpm);
    // Exact marginal WPM gain from 1 additional correct character at current elapsed time
    gainPerCorrectLetter =
      (12 / Math.max(elapsedSec, 1)) * rules.wpmBoostMultiplier +
      rules.wpmBoostPerCorrectLetter;
  }

  return {
    wpm,
    baseWpm,
    rawWpm,
    penaltyWpm,
    gainPerCorrectLetter,
  };
}

export function formatSpeedUnit(
  wpm: number,
  unit: 'wpm' | 'cpm' | 'wps',
  decimals = false
): string {
  let val = wpm;
  if (unit === 'cpm') val = wpm * 5;
  else if (unit === 'wps') val = wpm / 60;
  return decimals ? val.toFixed(1) : String(Math.round(val));
}
