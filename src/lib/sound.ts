export function playTone(freq: number, durationMs: number, enabled: boolean): void {
  if (!enabled) return;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.value = freq;
    gain.gain.value = 0.04;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    setTimeout(() => {
      osc.stop();
      ctx.close();
    }, durationMs);
  } catch {
    // Ignora caso o navegador bloqueie audio antes de interacao
  }
}

export function playVictory(enabled: boolean): void {
  playTone(523, 90, enabled);
  setTimeout(() => playTone(659, 90, enabled), 100);
  setTimeout(() => playTone(784, 170, enabled), 200);
}
