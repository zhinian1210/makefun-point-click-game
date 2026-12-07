// Mothlight — audio.js
// One job: every sound the game makes, synthesized live with WebAudio.
// No audio files are shipped; each cue is a short oscillator phrase.
// All sound is optional: muted silences everything, and a missing
// AudioContext (or a browser that blocks it) fails silently.

let ctx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

function ensureCtx() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  } catch {
    return null;
  }
  return ctx;
}

function tone(freq, dur, type = 'sine', vol = 0.1, when = 0) {
  if (muted) return;
  const ac = ensureCtx();
  if (!ac) return;
  try {
    if (ac.state === 'suspended') void ac.resume();
    const t0 = ac.currentTime + when;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur);
  } catch {
    // No audio device: play on in silence.
  }
}

export const sfx = {
  click() { tone(520, 0.07, 'square', 0.05); },
  step() { tone(180, 0.05, 'triangle', 0.03); },
  pickup() { tone(660, 0.12, 'sine', 0.09); tone(880, 0.16, 'sine', 0.09, 0.09); },
  unlock() { tone(392, 0.1, 'triangle', 0.09); tone(523, 0.14, 'triangle', 0.09, 0.1); },
  chime() {
    tone(784, 0.5, 'sine', 0.1);
    tone(1046, 0.5, 'sine', 0.08, 0.18);
    tone(784, 0.6, 'sine', 0.08, 0.4);
  },
  purr() { tone(90, 0.4, 'sawtooth', 0.04); tone(120, 0.35, 'sawtooth', 0.03, 0.15); },
  pour() { tone(300, 0.25, 'sine', 0.05); tone(240, 0.3, 'sine', 0.05, 0.12); },
  spark() { tone(1800, 0.06, 'square', 0.06); tone(2400, 0.05, 'square', 0.05, 0.07); },
  win() {
    [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.5, 'sine', 0.1, i * 0.16));
  },
  wrong() { tone(220, 0.15, 'sawtooth', 0.05); },
};
