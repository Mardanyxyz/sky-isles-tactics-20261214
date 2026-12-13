// SKYWARD TACTICS — synthesized WebAudio SFX (no audio files, no network).

let ctx = null;
let muted = false;

function ensure() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', vol = 0.16, slideTo = null, delay = 0) {
  const ac = ensure();
  if (!ac || muted) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}

function noise(dur, vol = 0.12, delay = 0) {
  const ac = ensure();
  if (!ac || muted) return;
  const t0 = ac.currentTime + delay;
  const len = Math.floor(ac.sampleRate * dur);
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource(); src.buffer = buffer;
  const gain = ac.createGain(); gain.gain.value = vol;
  const filter = ac.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 1400;
  src.connect(filter).connect(gain).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  select: () => tone(660, 0.08, 'triangle', 0.1),
  move: () => { tone(300, 0.12, 'sine', 0.08, 420); },
  hit: () => { noise(0.14, 0.16); tone(160, 0.14, 'square', 0.08, 90); },
  crit: () => { noise(0.2, 0.2); tone(880, 0.22, 'sawtooth', 0.1, 220); },
  counter: () => { noise(0.12, 0.13, 0.05); tone(220, 0.12, 'square', 0.07, 130, 0.05); },
  heal: () => { tone(523, 0.18, 'sine', 0.12); tone(784, 0.24, 'sine', 0.12, null, 0.1); },
  gust: () => { noise(0.45, 0.16); tone(200, 0.45, 'sine', 0.06, 700); },
  volley: () => { for (let i = 0; i < 5; i++) tone(1200 - i * 90, 0.1, 'triangle', 0.07, 500, i * 0.06); },
  rally: () => { tone(392, 0.16, 'triangle', 0.14); tone(523, 0.16, 'triangle', 0.14, null, 0.12); tone(659, 0.3, 'triangle', 0.14, null, 0.24); },
  down: () => tone(320, 0.4, 'sawtooth', 0.09, 70),
  victory: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.34, 'triangle', 0.15, null, i * 0.16)); },
  defeat: () => { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.4, 'triangle', 0.13, null, i * 0.2)); },
  toggleMute: () => { muted = !muted; return muted; },
  get muted() { return muted; },
};
