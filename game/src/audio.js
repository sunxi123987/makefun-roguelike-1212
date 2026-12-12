// Synthesised sound: paper, wind and a small koto-ish pluck, all WebAudio,
// no audio files. Sounds only start after a user gesture (browser rule),
// and M / the speaker button mutes everything.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensure() {
  if (muted) return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function pluck(freq, dur = 0.35, gain = 0.12, type = 'triangle') {
  const ac = ensure();
  if (!ac) return;
  const t = ac.currentTime;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  osc.frequency.exponentialRampToValueAtTime(freq * 0.98, t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur);
}

function noise(dur = 0.18, gain = 0.08, freq = 1800) {
  const ac = ensure();
  if (!ac) return;
  const t = ac.currentTime;
  const len = Math.floor(ac.sampleRate * dur);
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const g = ac.createGain();
  g.gain.value = gain;
  src.connect(filter).connect(g).connect(ac.destination);
  src.start(t);
}

// Pentatonic-ish scale so random card plays still sound like music.
const SCALE = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];

export const sfx = {
  card() { noise(0.12, 0.06, 2600); pluck(SCALE[Math.floor(Math.random() * SCALE.length)], 0.3, 0.08); },
  hit() { noise(0.16, 0.12, 700); pluck(196, 0.25, 0.1, 'sine'); },
  block() { pluck(392, 0.2, 0.07, 'sine'); noise(0.08, 0.04, 1200); },
  hurt() { pluck(164.8, 0.4, 0.12, 'sawtooth'); },
  gold() { pluck(1318.5, 0.18, 0.07); setTimeout(() => pluck(1760, 0.25, 0.07), 70); },
  turn() { noise(0.25, 0.05, 900); },
  win() { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => setTimeout(() => pluck(f, 0.6, 0.1), i * 140)); },
  lose() { [392, 329.63, 261.63].forEach((f, i) => setTimeout(() => pluck(f, 0.7, 0.09), i * 200)); },
  click() { pluck(880, 0.08, 0.04); },
};
