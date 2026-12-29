/** Sons discretos gerados pela Web Audio API — nenhum arquivo externo. */
let ctx: AudioContext | null = null;
let muted = false;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  return ctx;
}

export function setMuted(v: boolean) {
  muted = v;
}

export function isMuted() {
  return muted;
}

function tone(freq: number, dur: number, vol: number, type: OscillatorType = "sine", delay = 0) {
  if (muted) return;
  const c = getCtx();
  if (!c) return;
  const t = c.currentTime + delay;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain);
  gain.connect(c.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

/** clique de botão */
export const sfxClick = () => tone(520, 0.08, 0.06, "triangle");

/** letra digitada */
export const sfxType = () => tone(880 + Math.random() * 120, 0.03, 0.015, "square");

/** acerto / porta destrancada */
export const sfxSuccess = () => {
  tone(523, 0.14, 0.07, "sine", 0);
  tone(659, 0.14, 0.07, "sine", 0.12);
  tone(784, 0.25, 0.07, "sine", 0.24);
};

/** erro / golpe */
export const sfxFail = () => {
  tone(196, 0.3, 0.09, "sawtooth", 0);
  tone(147, 0.4, 0.09, "sawtooth", 0.18);
};

/** dica */
export const sfxHint = () => {
  tone(660, 0.1, 0.05, "sine", 0);
  tone(880, 0.18, 0.05, "sine", 0.1);
};

/** vitória */
export const sfxVictory = () => {
  [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.3, 0.07, "sine", i * 0.16));
};
