// Synthesized WebAudio: card snaps, coin, fire. No audio files, no network.
let ctx = null;
let muted = false;
export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (muted) return;
  const a = ac(); if (!a) return;
  const t = a.currentTime + delay;
  const osc = a.createOscillator(); const g = a.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(a.destination);
  osc.start(t); osc.stop(t + dur + 0.02);
}
function noise(dur, gain = 0.1, delay = 0, freq = 900) {
  if (muted) return;
  const a = ac(); if (!a) return;
  const t = a.currentTime + delay;
  const len = Math.max(1, Math.floor(a.sampleRate * dur));
  const buf = a.createBuffer(1, len, a.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = a.createBufferSource(); src.buffer = buf;
  const filter = a.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = freq;
  const g = a.createGain(); g.gain.value = gain;
  src.connect(filter).connect(g).connect(a.destination);
  src.start(t);
}
export const sfx = {
  card: () => noise(0.09, 0.16, 0, 2400),
  hit: () => { noise(0.14, 0.22, 0, 500); tone(140, 0.16, 'triangle', 0.16, 60); },
  block: () => tone(320, 0.12, 'square', 0.06, 210),
  coin: () => { tone(1320, 0.09, 'sine', 0.1); tone(1760, 0.16, 'sine', 0.1, null, 0.07); },
  borrow: () => tone(880, 0.22, 'sawtooth', 0.05, 440),
  heal: () => { tone(523, 0.18, 'sine', 0.1); tone(784, 0.26, 'sine', 0.1, null, 0.1); },
  hurt: () => tone(220, 0.2, 'sawtooth', 0.1, 110),
  turn: () => tone(660, 0.1, 'triangle', 0.09),
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.32, 'triangle', 0.12, null, i * 0.13)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.4, 'triangle', 0.12, null, i * 0.18)),
  relic: () => { tone(1046, 0.2, 'sine', 0.11); tone(1568, 0.34, 'sine', 0.1, null, 0.1); },
};
