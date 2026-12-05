import { SoundPack } from '../types';

let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playKeySound(pack: SoundPack, volume: number, isError = false, playErrorTone = false) {
  if (pack === 'off' && !isError) return;
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime;
  const vol = Math.max(0.01, Math.min(1, volume)) * 0.25;

  if (isError && playErrorTone) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.08);
    gain.gain.setValueAtTime(vol * 0.7, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.09);
    return;
  }

  if (pack === 'off') return;

  // Synthesize realistic tactile click using short noise burst + pitched thock
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  const pitchJitter = (Math.random() - 0.5) * 35;

  if (pack === 'cherrymx') {
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(420 + pitchJitter, now);
    osc.frequency.exponentialRampToValueAtTime(120, now + 0.035);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
  } else if (pack === 'nk creams') {
    osc.type = 'sine';
    osc.frequency.setValueAtTime(280 + pitchJitter, now);
    osc.frequency.exponentialRampToValueAtTime(90, now + 0.045);
    gain.gain.setValueAtTime(vol * 1.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
  } else if (pack === 'typewriter') {
    osc.type = 'square';
    osc.frequency.setValueAtTime(750 + pitchJitter, now);
    osc.frequency.exponentialRampToValueAtTime(180, now + 0.03);
    gain.gain.setValueAtTime(vol * 0.65, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
  } else if (pack === 'osu') {
    osc.type = 'sine';
    osc.frequency.setValueAtTime(620 + pitchJitter, now);
    osc.frequency.exponentialRampToValueAtTime(300, now + 0.025);
    gain.gain.setValueAtTime(vol * 0.9, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
  } else {
    // beep
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    gain.gain.setValueAtTime(vol * 0.5, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.025);
  }

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.055);
}
