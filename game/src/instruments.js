import { AIRCRAFT, clamp } from './config.js';
export function drawCockpit(c, view, s) {
  const { w, h } = view, plane = AIRCRAFT[s.plane];
  c.fillStyle = 'rgba(10,16,26,.96)';
  c.beginPath(); c.moveTo(0, h); c.lineTo(0, h * .70); c.quadraticCurveTo(w * .5, h * .585, w, h * .70); c.lineTo(w, h); c.closePath(); c.fill();
  c.strokeStyle = '#39465c'; c.lineWidth = 5;
  c.beginPath(); c.moveTo(0, h * .70); c.quadraticCurveTo(w * .5, h * .585, w, h * .70); c.stroke();
  c.strokeStyle = 'rgba(20,30,46,.95)'; c.lineWidth = Math.max(16, w * .018);
  c.beginPath(); c.moveTo(w * .035, h * .72); c.lineTo(w * .16, 0); c.moveTo(w * .965, h * .72); c.lineTo(w * .84, 0); c.stroke();
  c.fillStyle = plane.color;
  c.beginPath(); c.moveTo(w * .40, h * .665); c.quadraticCurveTo(w * .5, h * .60, w * .60, h * .665); c.lineTo(w * .565, h * .72); c.lineTo(w * .435, h * .72); c.closePath(); c.fill();
  const r = Math.min(w, h) * .105, cy = h * .845;
  drawGauge(c, w * .155, cy, r, 'AIRSPEED', 'KNOTS', s.speed / 280, Math.round(s.speed), '#37e0c8');
  drawAttitude(c, w * .345, cy, r * 1.06, s);
  drawGauge(c, w * .545, cy, r, 'ALTIMETER', 'FEET', (s.alt % 2000) / 2000, Math.round(s.alt).toLocaleString('en-US'), '#ffd23e');
  drawCompassGauge(c, w * .725, cy, r, s);
  drawGauge(c, w * .885, cy, r * .82, 'THROTTLE', '%', s.throttle, Math.round(s.throttle * 100), '#ff8a3e');
  c.fillStyle = '#dfeaf4'; c.font = `800 ${Math.max(14, h * .024)}px system-ui,sans-serif`; c.textAlign = 'center';
  c.fillText(plane.name + '  ·  COCKPIT', w / 2, h * .985);
}
function gaugeShell(c, x, y, r, label, unit) {
  const g = c.createRadialGradient(x - r * .3, y - r * .35, r * .1, x, y, r);
  g.addColorStop(0, '#2c3c56'); g.addColorStop(1, '#0a1220');
  c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = g; c.fill();
  c.lineWidth = 4; c.strokeStyle = '#8aa4bc'; c.stroke();
  c.lineWidth = 1.6; c.strokeStyle = 'rgba(255,210,62,.75)';
  c.beginPath(); c.arc(x, y, r * .93, 0, 7); c.stroke();
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI * .75 + i / 10 * Math.PI * 1.5;
    c.strokeStyle = '#e8f2fa'; c.lineWidth = i % 5 === 0 ? 3 : 1.6;
    c.beginPath();
    c.moveTo(x + Math.cos(a) * r * .80, y + Math.sin(a) * r * .80);
    c.lineTo(x + Math.cos(a) * r * .90, y + Math.sin(a) * r * .90); c.stroke();
  }
  c.fillStyle = '#cfe2f2'; c.font = `800 ${Math.max(10, r * .19)}px system-ui,sans-serif`; c.textAlign = 'center';
  c.fillText(label, x, y + r * .52);
  c.fillStyle = '#8fb4d4'; c.font = `700 ${Math.max(9, r * .15)}px system-ui,sans-serif`;
  c.fillText(unit, x, y + r * .72);
}
function drawGauge(c, x, y, r, label, unit, frac, value, color) {
  gaugeShell(c, x, y, r, label, unit);
  const a = Math.PI * .75 + clamp(frac, 0, 1) * Math.PI * 1.5;
  c.strokeStyle = color; c.lineWidth = Math.max(3, r * .07); c.lineCap = 'round';
  c.beginPath(); c.moveTo(x - Math.cos(a) * r * .16, y - Math.sin(a) * r * .16);
  c.lineTo(x + Math.cos(a) * r * .76, y + Math.sin(a) * r * .76); c.stroke();
  c.beginPath(); c.arc(x, y, r * .11, 0, 7); c.fillStyle = '#e8f2fa'; c.fill();
  c.fillStyle = '#ffffff'; c.font = `900 ${Math.max(15, r * .34)}px system-ui,sans-serif`; c.textAlign = 'center';
  c.fillText(String(value), x, y - r * .28);
}
function drawAttitude(c, x, y, r, s) {
  c.save(); c.beginPath(); c.arc(x, y, r, 0, 7); c.clip();
  c.translate(x, y); c.rotate(-s.roll * .8);
  const off = s.pitch * r * 1.5;
  c.fillStyle = '#2a7ac8'; c.fillRect(-r * 1.4, -r * 1.4 + off, r * 2.8, r * 1.4);
  c.fillStyle = '#8a5a30'; c.fillRect(-r * 1.4, off, r * 2.8, r * 1.4);
  c.fillStyle = '#ffffff'; c.fillRect(-r * 1.4, off - 2, r * 2.8, 4);
  c.restore();
  c.beginPath(); c.arc(x, y, r, 0, 7); c.lineWidth = 4; c.strokeStyle = '#8aa4bc'; c.stroke();
  c.strokeStyle = '#ffd23e'; c.lineWidth = 5; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x - r * .62, y); c.lineTo(x - r * .2, y); c.lineTo(x - r * .2, y + r * .14);
  c.moveTo(x + r * .62, y); c.lineTo(x + r * .2, y); c.lineTo(x + r * .2, y + r * .14); c.stroke();
  c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x, y, 4.5, 0, 7); c.fill();
  c.fillStyle = '#cfe2f2'; c.font = `800 ${Math.max(10, r * .18)}px system-ui,sans-serif`; c.textAlign = 'center';
  c.fillText('ATTITUDE', x, y + r * .68);
}
function drawCompassGauge(c, x, y, r, s) {
  gaugeShell(c, x, y, r, 'COMPASS', 'HEADING');
  const deg = ((s.heading * 180 / Math.PI) % 360 + 360) % 360;
  const names = ['N','NE','E','SE','S','SW','W','NW'];
  c.fillStyle = '#e8f2fa'; c.font = `800 ${Math.max(10, r * .2)}px system-ui,sans-serif`; c.textAlign = 'center';
  names.forEach((n, i) => {
    const a = (i * 45 - deg - 90) * Math.PI / 180;
    c.fillStyle = n === 'N' ? '#ff5566' : '#e8f2fa';
    c.fillText(n, x + Math.cos(a) * r * .66, y + Math.sin(a) * r * .66 + r * .07);
  });
  c.fillStyle = '#ffd23e';
  c.beginPath(); c.moveTo(x, y - r * .88); c.lineTo(x - 7, y - r * .68); c.lineTo(x + 7, y - r * .68); c.closePath(); c.fill();
  c.fillStyle = '#ffffff'; c.font = `900 ${Math.max(15, r * .34)}px system-ui,sans-serif`;
  c.fillText(String(Math.round(deg)).padStart(3, '0') + '°', x, y + r * .14);
}
