// Tiny WebAudio synth: cast whoosh, plop, bite plink, reel clicks, catch chime.
// No audio files, no network — every sound is made here.

let ctx = null;
let muted = false;

export function setMuted(v) { muted = v; }
export function isMuted() { return muted; }

function ac() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, dur, type = "sine", gain = 0.12, slideTo = null, delay = 0) {
  if (muted) return;
  const c = ac(); if (!c) return;
  const t = c.currentTime + delay;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination);
  o.start(t); o.stop(t + dur + 0.02);
}

function noise(dur, gain = 0.08, freq = 900, delay = 0) {
  if (muted) return;
  const c = ac(); if (!c) return;
  const t = c.currentTime + delay;
  const len = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource(); src.buffer = buf;
  const f = c.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = freq;
  const g = c.createGain(); g.gain.value = gain;
  src.connect(f).connect(g).connect(c.destination);
  src.start(t);
}

export const sfx = {
  cast: () => noise(0.35, 0.1, 1400),
  plop: () => { tone(420, 0.18, "sine", 0.14, 120); noise(0.12, 0.06, 700); },
  nibble: () => tone(880, 0.07, "sine", 0.05),
  bite: () => { tone(1320, 0.12, "triangle", 0.16); tone(1760, 0.16, "triangle", 0.14, null, 0.09); },
  hook: () => { noise(0.2, 0.14, 2000); tone(300, 0.2, "sawtooth", 0.05, 520); },
  reel: () => tone(1900 + Math.random() * 500, 0.03, "square", 0.018),
  surge: () => noise(0.4, 0.1, 500),
  snap: () => { tone(900, 0.25, "sawtooth", 0.12, 90); noise(0.2, 0.12, 2600); },
  splash: () => noise(0.45, 0.14, 800),
  catchJingle: (rare) => {
    const base = rare ? [784, 988, 1175, 1568] : [659, 784, 988];
    base.forEach((f, i) => tone(f, 0.32, "triangle", 0.13, null, i * 0.11));
  },
  coin: () => { tone(1568, 0.1, "square", 0.05); tone(2093, 0.22, "square", 0.05, null, 0.07); },
  buy: () => { sfx.coin(); tone(1047, 0.3, "triangle", 0.1, null, 0.14); },
  denied: () => tone(196, 0.22, "square", 0.07),
  ui: () => tone(1047, 0.06, "triangle", 0.06),
};
