let sharedCtx: AudioContext | null = null;
let musicTimer: number | null = null;
let lastToneAt = 0;

function getCtx(): AudioContext | null {
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedCtx || sharedCtx.state === 'closed') {
    sharedCtx = new AudioCtx();
  }
  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

export function playTone(
  freq: number,
  durationMs: number,
  enabled: boolean,
  wave: OscillatorType = 'triangle',
  volume = 0.055
): void {
  if (!enabled) return;
  const nowMs = performance.now();
  if (nowMs - lastToneAt < 55) return;
  lastToneAt = nowMs;
  try {
    const ctx = getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + durationMs / 1000);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationMs / 1000);
  } catch {
    // Ignora bloqueio antes de interacao
  }
}

export function playVictory(enabled: boolean): void {
  playTone(523.25, 140, enabled, 'triangle', 0.07);
  setTimeout(() => playTone(659.25, 140, enabled, 'triangle', 0.07), 110);
  setTimeout(() => playTone(783.99, 260, enabled, 'triangle', 0.08), 220);
}

export function playPickupSound(enabled: boolean): void {
  playTone(587.33, 60, enabled, 'triangle', 0.06);
  setTimeout(() => playTone(880, 140, enabled, 'sine', 0.07), 45);
}

export function playDoorOpenSound(enabled: boolean): void {
  playTone(220, 90, enabled, 'triangle', 0.06);
  setTimeout(() => playTone(329.63, 120, enabled, 'triangle', 0.065), 75);
  setTimeout(() => playTone(440, 180, enabled, 'sine', 0.07), 150);
}

export function playInteractSound(enabled: boolean): void {
  playTone(480, 45, enabled, 'triangle', 0.045);
}

// Melodia pentatonica calma estilo RPG 16-bit
const MELODY_NOTES = [261.63, 329.63, 392.0, 523.25, 392.0, 329.63, 293.66, 392.0];

export function startAmbientMusic(): void {
  if (musicTimer !== null) return;
  let step = 0;
  musicTimer = window.setInterval(() => {
    const note = MELODY_NOTES[step % MELODY_NOTES.length];
    playTone(note, 420, true, 'sine', 0.022);
    step += 1;
  }, 620);
}

export function stopAmbientMusic(): void {
  if (musicTimer !== null) {
    window.clearInterval(musicTimer);
    musicTimer = null;
  }
}
