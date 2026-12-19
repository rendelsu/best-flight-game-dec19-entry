let ctx = null, engineOsc = null, engineGain = null, windGain = null;
export function startAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    engineOsc = ctx.createOscillator(); engineOsc.type = 'sawtooth';
    const filt = ctx.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = 420;
    engineGain = ctx.createGain(); engineGain.gain.value = 0;
    engineOsc.connect(filt).connect(engineGain).connect(ctx.destination); engineOsc.start();
    const len = ctx.sampleRate * 2, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
    const wf = ctx.createBiquadFilter(); wf.type = 'bandpass'; wf.frequency.value = 700;
    windGain = ctx.createGain(); windGain.gain.value = 0;
    src.connect(wf).connect(windGain).connect(ctx.destination); src.start();
  } catch (e) { ctx = null; }
}
export function updateAudio(s) {
  if (!ctx) return;
  const flying = s.mode === 'fly' && !s.paused;
  engineOsc.frequency.value = 55 + s.throttle * 95 + s.speed * .12;
  engineGain.gain.value = flying ? .028 + s.throttle * .05 : 0;
  windGain.gain.value = flying ? Math.min(.07, s.speed / 4200) : 0;
}
export function chime(good) {
  if (!ctx) return;
  [good ? 880 : 220, good ? 1320 : 185].forEach((f, i) => {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine'; o.frequency.value = f;
    g.gain.setValueAtTime(.14, ctx.currentTime + i * .11);
    g.gain.exponentialRampToValueAtTime(.001, ctx.currentTime + i * .11 + .4);
    o.connect(g).connect(ctx.destination); o.start(ctx.currentTime + i * .11); o.stop(ctx.currentTime + i * .11 + .45);
  });
}
export function thud() {
  if (!ctx) return;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = 'triangle'; o.frequency.setValueAtTime(90, ctx.currentTime);
  o.frequency.exponentialRampToValueAtTime(34, ctx.currentTime + .5);
  g.gain.setValueAtTime(.3, ctx.currentTime); g.gain.exponentialRampToValueAtTime(.001, ctx.currentTime + .55);
  o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + .6);
}
