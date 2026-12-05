import { CloneRulesConfig } from '../types';
import { ERROR_KEEP, WPM_BOOST, WPM_RULES } from '../config/wpmRules';

export interface WpmCalculation {
  wpm: number;
  baseWpm: number;
  rawWpm: number;
  penaltyWpm: number;
  gainPerCorrectLetter: number;
}

export function calculateCloneWpm(params: {
  correctChars: number;
  totalTypedChars: number;
  activeErrors: number;
  elapsedMs: number;
  perfectChars?: number;
  wrongWordCorrectChars?: number;
  rules?: CloneRulesConfig;
}): WpmCalculation {
  const {
    correctChars,
    totalTypedChars,
    elapsedMs,
    perfectChars,
    wrongWordCorrectChars,
    rules = WPM_RULES,
  } = params;

  const elapsedSec = Math.max(elapsedMs / 1000, 0.5);
  const minutes = elapsedSec / 60;

  const baseWpm = (correctChars / 5) / minutes;
  const rawWpm = (totalTypedChars / 5) / minutes;

  const effectiveChars =
    perfectChars !== undefined && wrongWordCorrectChars !== undefined
      ? perfectChars + wrongWordCorrectChars * ERROR_KEEP
      : correctChars;

  const wpm = Math.max(
    0,
    ((effectiveChars / 5) / minutes) * (rules.wpmBoostMultiplier ?? WPM_BOOST)
  );

  const penaltyWpm = Math.max(0, baseWpm * WPM_BOOST - wpm);
  const gainPerCorrectLetter = (12 / Math.max(elapsedSec, 1)) * WPM_BOOST;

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
