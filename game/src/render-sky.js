import { BIOMES, hash2, clamp } from './config.js';
export function drawSky(c, view, s, biomeKey) {
  const b = BIOMES[biomeKey], { w, h } = view;
  const g = c.createLinearGradient(0, 0, 0, view.horizon + h * .12);
  g.addColorStop(0, b.sky[0]); g.addColorStop(.62, b.sky[1]); g.addColorStop(1, b.sky[2]);
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  if (b.night) for (let i = 0; i < 190; i++) {
    const x = (hash2(i, 7) * w + s.heading * -140 * hash2(i, 3)) % w;
    c.fillStyle = `rgba(255,255,240,${.35 + hash2(i, 9) * .6})`;
    c.fillRect((x + w) % w, hash2(i, 11) * view.horizon * .85, hash2(i, 5) > .9 ? 2.4 : 1.4, 1.4);
  }
  const sx = w * b.sunX - Math.sin(s.heading) * 60, sy = h * b.sunY + s.pitch * 90;
  const glow = c.createRadialGradient(sx, sy, 4, sx, sy, h * .42);
  glow.addColorStop(0, b.night ? 'rgba(240,240,210,.75)' : 'rgba(255,220,140,.95)');
  glow.addColorStop(.18, b.night ? 'rgba(180,200,255,.22)' : 'rgba(255,160,80,.45)');
  glow.addColorStop(1, 'rgba(255,160,80,0)');
  c.fillStyle = glow; c.fillRect(0, 0, w, view.horizon + 80);
  c.beginPath(); c.arc(sx, sy, b.night ? 26 : 38, 0, 7); c.fillStyle = b.sun; c.fill();
  if (b.night) { c.beginPath(); c.arc(sx + 13, sy - 7, 22, 0, 7); c.fillStyle = b.sky[0]; c.fill(); }
  drawCloudLayer(c, view, s, b, .30, 34, b.night ? 'rgba(40,60,110,.5)' : 'rgba(255,244,230,.82)');
  drawCloudLayer(c, view, s, b, .16, 52, b.night ? 'rgba(28,44,88,.55)' : 'rgba(255,225,205,.66)');
  drawRidge(c, view, s, b, 1.0, .16, b.night ? '#14264a' : shadeMix(b.fog, .72));
  drawRidge(c, view, s, b, 2.3, .10, b.night ? '#0d1c38' : shadeMix(b.fog, .5));
}
function shadeMix(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  return `rgb(${((n >> 16) & 255) * f | 0},${((n >> 8) & 255) * f | 0},${(n & 255) * f | 0})`;
}
function drawCloudLayer(c, view, s, b, depth, size, color) {
  c.fillStyle = color;
  for (let i = 0; i < 22; i++) {
    const span = view.w + 420;
    let x = (hash2(i, depth * 100) * span - s.x * depth * .05 - s.heading * 220 * depth) % span;
    if (x < -210) x += span;
    const y = view.horizon * (.16 + hash2(i, 31) * .5) + s.pitch * 70;
    const r = size * (.6 + hash2(i, 47) * .9);
    c.beginPath();
    c.ellipse(x, y, r * 1.9, r * .42, 0, 0, 7);
    c.ellipse(x - r * .8, y + r * .12, r * 1.1, r * .34, 0, 0, 7);
    c.ellipse(x + r * .85, y + r * .1, r * 1.2, r * .36, 0, 0, 7);
    c.fill();
  }
}
function drawRidge(c, view, s, b, seed, heightFrac, color) {
  c.beginPath(); c.moveTo(-4, view.horizon + 4);
  for (let x = -4; x <= view.w + 40; x += 40) {
    const worldA = s.heading + (x / view.w - .5) * 1.7;
    const peak = Math.abs(Math.sin(worldA * 7.3 + seed * 9)) * .65 + Math.abs(Math.sin(worldA * 17.1 + seed)) * .35;
    c.lineTo(x, view.horizon - peak * view.h * heightFrac + s.pitch * 60);
  }
  c.lineTo(view.w + 4, view.horizon + 4); c.closePath();
  c.fillStyle = color; c.globalAlpha = .82; c.fill(); c.globalAlpha = 1;
  if (b && !b.night) { /* snow caps hinted by lighter ridge already */ }
  void clamp;
}
