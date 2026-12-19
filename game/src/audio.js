// audio.js — synthesized engine, splash, chime and alarm. No audio files, no network.
let ctx = null, engine = null, engineGain = null;
export function startAudio() {
  if (ctx) { ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    engine = ctx.createOscillator(); engine.type = "sawtooth"; engine.frequency.value = 72;
    const filter = ctx.createBiquadFilter(); filter.type = "lowpass"; filter.frequency.value = 420;
    engineGain = ctx.createGain(); engineGain.gain.value = 0.035;
    engine.connect(filter).connect(engineGain).connect(ctx.destination); engine.start();
  } catch { ctx = null; }
}
export function engineNote(throttle, muted) {
  if (!ctx || !engine) return;
  engine.frequency.setTargetAtTime(58 + throttle * 64, ctx.currentTime, 0.1);
  engineGain.gain.setTargetAtTime(muted ? 0 : 0.03 + throttle * 0.03, ctx.currentTime, 0.1);
}
function tone(freq, dur, type = "sine", gain = 0.12, slide = 0) {
  if (!ctx) return;
  const osc = ctx.createOscillator(), g = ctx.createGain(), now = ctx.currentTime;
  osc.type = type; osc.frequency.setValueAtTime(freq, now);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), now + dur);
  g.gain.setValueAtTime(gain, now); g.gain.exponentialRampToValueAtTime(0.001, now + dur);
  osc.connect(g).connect(ctx.destination); osc.start(now); osc.stop(now + dur);
}
export function chime() { tone(880, 0.22); setTimeout(() => tone(1318, 0.3), 110); }
export function splash() { tone(320, 0.5, "triangle", 0.16, -210); tone(190, 0.65, "sine", 0.12, -90); }
export function thud() { tone(74, 0.4, "square", 0.18, -30); }
export function fanfare() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.42, "triangle", 0.14), i * 150)); }
