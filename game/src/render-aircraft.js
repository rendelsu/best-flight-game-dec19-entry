import { AIRCRAFT, clamp } from './config.js';
export function drawAircraftChase(c, view, s) {
  const plane = AIRCRAFT[s.plane];
  const cx = view.w / 2 + s.roll * -34, cy = view.h * .705 - s.pitch * 46 + Math.sin(s.time * 2.1) * 3;
  const u = Math.min(view.w, view.h * 1.5) / 1180;
  c.save(); c.translate(cx, cy); c.rotate(s.roll * .72); c.scale(u, u);
  drawShadowGlow(c, s);
  drawWing(c, plane, -1); drawWing(c, plane, 1);
  drawTail(c, plane);
  drawFuselage(c, plane, s);
  drawCanopy(c, plane);
  drawPropeller(c, s);
  drawNavLights(c, s);
  if (s.gear) drawGear(c);
  c.restore();
  drawExhaustTrail(c, view, s, cx, cy, u);
}
function drawShadowGlow(c, s) {
  const g = c.createRadialGradient(0, 66, 6, 0, 66, 250);
  g.addColorStop(0, 'rgba(0,0,0,.30)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.beginPath(); c.ellipse(0, 66, 265, 42, 0, 0, 7); c.fill(); void s;
}
function drawWing(c, plane, side) {
  const g = c.createLinearGradient(0, 0, side * 330, 0);
  g.addColorStop(0, plane.color); g.addColorStop(.72, plane.color); g.addColorStop(1, plane.accent);
  c.fillStyle = g; c.strokeStyle = 'rgba(10,18,30,.55)'; c.lineWidth = 3;
  c.beginPath();
  c.moveTo(side * 34, -6); c.lineTo(side * 318, 34); c.lineTo(side * 336, 58);
  c.lineTo(side * 300, 76); c.lineTo(side * 40, 44); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = 'rgba(255,255,255,.20)';
  c.beginPath(); c.moveTo(side * 44, 2); c.lineTo(side * 300, 40); c.lineTo(side * 306, 50); c.lineTo(side * 48, 16); c.closePath(); c.fill();
  c.fillStyle = plane.accent; c.fillRect(side > 0 ? 252 : -292, 44, 40, 13);
  c.fillStyle = 'rgba(10,18,30,.75)'; c.font = '800 19px system-ui,sans-serif'; c.textAlign = 'center';
  c.fillText('EMBER', side * 168, 48);
}
function drawTail(c, plane) {
  c.fillStyle = plane.color; c.strokeStyle = 'rgba(10,18,30,.55)'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(-118, 96); c.lineTo(118, 96); c.lineTo(96, 122); c.lineTo(-96, 122); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(-13, 38); c.lineTo(0, -72); c.lineTo(17, 40); c.lineTo(8, 104); c.lineTo(-8, 104); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = plane.accent; c.beginPath(); c.moveTo(-9, -34); c.lineTo(0, -72); c.lineTo(11, -30); c.lineTo(4, 18); c.lineTo(-4, 18); c.closePath(); c.fill();
}
function drawFuselage(c, plane, s) {
  const g = c.createLinearGradient(-58, 0, 58, 0);
  g.addColorStop(0, shadeHex(plane.color, .62)); g.addColorStop(.38, plane.color);
  g.addColorStop(.55, shadeHex(plane.color, 1.28)); g.addColorStop(1, shadeHex(plane.color, .7));
  c.fillStyle = g; c.strokeStyle = 'rgba(10,18,30,.6)'; c.lineWidth = 3;
  c.beginPath();
  c.moveTo(0, -128);
  c.bezierCurveTo(40, -118, 56, -58, 52, 6);
  c.bezierCurveTo(48, 70, 30, 118, 13, 140);
  c.lineTo(-13, 140);
  c.bezierCurveTo(-30, 118, -48, 70, -52, 6);
  c.bezierCurveTo(-56, -58, -40, -118, 0, -128);
  c.closePath(); c.fill(); c.stroke();
  c.fillStyle = plane.accent; c.fillRect(-51, 58, 102, 15);
  c.fillStyle = 'rgba(255,255,255,.85)'; c.font = '800 17px system-ui,sans-serif'; c.textAlign = 'center';
  c.fillText(plane.name.split(' ')[0], 0, 98);
  c.fillStyle = 'rgba(16,24,38,.85)';
  for (const x of [-34, 34]) { c.beginPath(); c.ellipse(x, -34, 11, 20, x * .004, 0, 7); c.fill(); }
  void s;
}
function drawCanopy(c, plane) {
  const g = c.createLinearGradient(-30, -96, 34, -10);
  g.addColorStop(0, '#bfe9ff'); g.addColorStop(.45, '#2a6ea8'); g.addColorStop(1, '#102c4c');
  c.fillStyle = g; c.strokeStyle = 'rgba(8,16,28,.8)'; c.lineWidth = 3.4;
  c.beginPath(); c.moveTo(0, -104);
  c.bezierCurveTo(31, -96, 38, -48, 30, -6); c.lineTo(-30, -6);
  c.bezierCurveTo(-38, -48, -31, -96, 0, -104); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = 'rgba(255,255,255,.55)';
  c.beginPath(); c.ellipse(-13, -72, 8, 27, .22, 0, 7); c.fill();
  c.strokeStyle = plane.accent; c.lineWidth = 4;
  c.beginPath(); c.moveTo(-30, -6); c.lineTo(30, -6); c.stroke();
}
function drawPropeller(c, s) {
  c.save(); c.translate(0, -132);
  c.fillStyle = 'rgba(220,235,245,.16)';
  c.beginPath(); c.ellipse(0, 0, 118, 17, 0, 0, 7); c.fill();
  c.rotate(Math.sin(s.prop) * .16);
  c.fillStyle = 'rgba(24,30,40,.88)';
  for (const side of [-1, 1]) {
    c.beginPath(); c.moveTo(0, -6); c.lineTo(side * 116, -13); c.lineTo(side * 122, 0); c.lineTo(side * 116, 13); c.lineTo(0, 6); c.closePath(); c.fill();
    c.fillStyle = '#ffd23e'; c.fillRect(side > 0 ? 104 : -120, -11, 16, 22); c.fillStyle = 'rgba(24,30,40,.88)';
  }
  c.beginPath(); c.arc(0, 0, 15, 0, 7); c.fillStyle = '#e8edf2'; c.fill();
  c.strokeStyle = '#39424f'; c.lineWidth = 3; c.stroke();
  c.restore();
}
function drawNavLights(c, s) {
  const blink = Math.sin(s.time * 6) > .25;
  const lights = [[-332, 52, '#ff3344'], [332, 52, '#2aff7a'], [0, 138, '#ffffff']];
  for (const [x, y, col] of lights) {
    const g = c.createRadialGradient(x, y, 0, x, y, blink ? 30 : 15);
    g.addColorStop(0, col); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.beginPath(); c.arc(x, y, blink ? 30 : 15, 0, 7); c.fill();
    c.fillStyle = col; c.beginPath(); c.arc(x, y, 5.5, 0, 7); c.fill();
  }
}
function drawGear(c) {
  c.strokeStyle = '#20262f'; c.lineWidth = 8; c.lineCap = 'round';
  for (const x of [-92, 92]) { c.beginPath(); c.moveTo(x * .55, 62); c.lineTo(x, 112); c.stroke();
    c.fillStyle = '#14181f'; c.beginPath(); c.ellipse(x, 122, 17, 22, 0, 0, 7); c.fill();
    c.fillStyle = '#c8d2dc'; c.beginPath(); c.arc(x, 122, 7, 0, 7); c.fill(); }
}
function drawExhaustTrail(c, view, s, cx, cy, u) {
  if (s.throttle < .35) return;
  for (let i = 0; i < 9; i++) {
    const t = i / 9, y = cy + (150 + i * 22) * u, x = cx + Math.sin(s.time * 7 + i) * 7 * u - s.roll * i * 5;
    c.fillStyle = s.boost ? `rgba(255,${150 - i * 8},50,${.5 - t * .42})` : `rgba(235,242,248,${.30 - t * .26})`;
    c.beginPath(); c.ellipse(x, y, (13 + i * 5) * u, (8 + i * 3.4) * u, 0, 0, 7); c.fill();
  }
  void view; void clamp;
}
export function shadeHex(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const ch = v => Math.max(0, Math.min(255, v * f)) | 0;
  return `rgb(${ch((n >> 16) & 255)},${ch((n >> 8) & 255)},${ch(n & 255)})`;
}
