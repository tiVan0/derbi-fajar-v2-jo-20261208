// audio.js — every sound is synthesized with WebAudio: no audio files.
export function makeAudio() {
  return { ctx: null, muted: false };
}

function ensure(audio) {
  if (audio.ctx) return audio.ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audio.ctx = new AC();
    return audio.ctx;
  } catch {
    return null;
  }
}

export function unlockAudio(audio) {
  const ctx = ensure(audio);
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
}

function tone(audio, freq, dur, type, gain, when = 0, slideTo = null) {
  if (audio.muted) return;
  const ctx = ensure(audio);
  if (!ctx) return;
  const t0 = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise(audio, dur, gain, filterFreq, when = 0) {
  if (audio.muted) return;
  const ctx = ensure(audio);
  if (!ctx) return;
  const t0 = ctx.currentTime + when;
  const len = Math.floor(ctx.sampleRate * dur);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = filterFreq;
  const g = ctx.createGain();
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(g).connect(ctx.destination);
  src.start(t0);
}

export function playKick(audio, power) {
  tone(audio, 150, 0.09, 'sine', 0.25 + power * 0.2, 0, 60);
  noise(audio, 0.06, 0.12, 900);
}

export function playWhistle(audio, times = 1) {
  for (let i = 0; i < times; i++) {
    tone(audio, 2350, 0.28, 'square', 0.06, i * 0.36);
    tone(audio, 2480, 0.28, 'square', 0.04, i * 0.36);
  }
}

export function playCheer(audio) {
  noise(audio, 1.6, 0.22, 1100);
  noise(audio, 1.2, 0.14, 2200, 0.15);
  tone(audio, 523, 0.5, 'triangle', 0.05, 0.05, 784);
}

export function playClick(audio) {
  tone(audio, 880, 0.05, 'triangle', 0.08);
}

export function toggleMute(audio) {
  audio.muted = !audio.muted;
  return audio.muted;
}
