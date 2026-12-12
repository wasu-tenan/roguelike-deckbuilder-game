// Tiny WebAudio synth: every sound is generated here, no audio files.
let ctx = null;
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  const c = ac(); if (!c) return;
  const t = c.currentTime + delay;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur, gain = 0.1, freq = 900, delay = 0) {
  const c = ac(); if (!c) return;
  const t = c.currentTime + delay;
  const buf = c.createBuffer(1, Math.ceil(c.sampleRate * dur), c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const src = c.createBufferSource(); src.buffer = buf;
  const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
  const g = c.createGain(); g.gain.value = gain;
  src.connect(f).connect(g).connect(c.destination); src.start(t);
}
export const sfx = {
  draw() { noise(0.08, 0.05, 2400); },
  play() { tone(520, 0.12, 'triangle', 0.1, 760); noise(0.06, 0.04, 1800); },
  hit() { noise(0.14, 0.16, 500); tone(150, 0.16, 'square', 0.07, 70); },
  block() { tone(300, 0.1, 'triangle', 0.1, 210); noise(0.05, 0.05, 1200); },
  hurt() { tone(220, 0.2, 'sawtooth', 0.08, 110); },
  coin() { tone(1180, 0.09, 'square', 0.05); tone(1560, 0.14, 'square', 0.05, null, 0.07); },
  potion() { tone(400, 0.25, 'sine', 0.1, 900); },
  bell(big = false) { const b = big ? 196 : 392; [1, 2.02, 2.94, 4.2].forEach((m, i) => tone(b * m, big ? 2.2 : 1.1, 'sine', 0.13 / (i + 1))); },
  death() { tone(330, 0.7, 'triangle', 0.12, 82); noise(0.5, 0.08, 300); },
  win() { [392, 494, 587, 784, 988].forEach((f, i) => tone(f, 0.5, 'triangle', 0.11, null, i * 0.16)); sfx.bell(true); },
  click() { tone(700, 0.05, 'triangle', 0.05); },
};
