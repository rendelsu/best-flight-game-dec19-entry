import { AIRCRAFT, clamp, wrapAngle } from './config.js';
import { MISSIONS } from './missions.js';
import { project } from './terrain.js';
export function panel(c, x, y, w, h, alpha = .68) {
  c.fillStyle = `rgba(5,14,28,${alpha})`;
  c.beginPath(); c.roundRect(x, y, w, h, 12); c.fill();
  c.strokeStyle = 'rgba(140,200,240,.45)'; c.lineWidth = 1.6; c.stroke();
}
export function drawHud(c, view, s) {
  const { w, h } = view, m = MISSIONS[s.mission];
  drawCompassTape(c, view, s);
  bigReadout(c, 18, 64, 'ALT', Math.round(s.alt).toLocaleString('en-US'), 'FT', '#ffd23e');
  bigReadout(c, w - 196, 64, 'SPD', String(Math.round(s.speed)), 'KTS', '#37e0c8');
  panel(c, w / 2 - 215, 58, 430, 54);
  c.textAlign = 'center'; c.fillStyle = '#ffffff';
  c.font = '800 19px system-ui,sans-serif';
  const obj = s.ring < s.rings.length ? `${m.kind === 'cargo' ? 'DROP' : 'RING'} ${s.ring + 1}/${s.rings.length}` : 'LAND ON THE RUNWAY';
  c.fillText(obj, w / 2, 82);
  c.fillStyle = '#ffd23e'; c.font = '800 16px system-ui,sans-serif';
  const remain = Math.max(0, m.time - s.elapsed);
  c.fillText(`SCORE ${s.score.toLocaleString('en-US')}   |   ${Math.floor(remain / 60)}:${String(Math.floor(remain % 60)).padStart(2, '0')} LEFT`, w / 2, 104);
  drawBars(c, view, s);
  drawNextMarker(c, view, s);
  drawWarnings(c, view, s);
  if (s.message && s.msgT > 0) {
    c.font = '900 34px system-ui,sans-serif'; c.textAlign = 'center';
    c.fillStyle = 'rgba(5,14,28,.65)';
    const tw = c.measureText(s.message).width;
    c.beginPath(); c.roundRect(w / 2 - tw / 2 - 18, h * .20, tw + 36, 52, 12); c.fill();
    c.fillStyle = '#ffd23e'; c.fillText(s.message, w / 2, h * .20 + 37);
  }
  c.fillStyle = 'rgba(5,14,28,.55)'; c.fillRect(0, h - 30, w, 30);
  c.fillStyle = '#cfe6f6'; c.font = '700 14.5px system-ui,sans-serif'; c.textAlign = 'center';
  c.fillText('MOUSE / ARROWS steer · W/S throttle · SPACE boost · F gear · B brake · C camera · P pause · R restart', w / 2, h - 10);
}
function bigReadout(c, x, y, label, value, unit, color) {
  panel(c, x, y, 178, 86, .72);
  c.textAlign = 'left'; c.fillStyle = color; c.font = '900 17px system-ui,sans-serif';
  c.fillText(label, x + 14, y + 25);
  c.fillStyle = '#ffffff'; c.font = '900 42px system-ui,sans-serif';
  c.fillText(value, x + 12, y + 68);
  const vw = c.measureText(value).width;
  c.fillStyle = '#9fc4e0'; c.font = '800 15px system-ui,sans-serif';
  c.fillText(unit, x + 18 + vw, y + 68);
}
function drawCompassTape(c, view, s) {
  const w = view.w, deg = ((s.heading * 180 / Math.PI) % 360 + 360) % 360;
  panel(c, w / 2 - 250, 10, 500, 42, .72);
  c.save(); c.beginPath(); c.rect(w / 2 - 244, 12, 488, 38); c.clip();
  c.textAlign = 'center';
  for (let d = -60; d <= 60; d += 15) {
    const hd = ((Math.round((deg + d) / 15) * 15) % 360 + 360) % 360;
    const x = w / 2 + (hd - deg + (hd - deg > 180 ? -360 : hd - deg < -180 ? 360 : 0)) * 4.1;
    const names = { 0:'N', 45:'NE', 90:'E', 135:'SE', 180:'S', 225:'SW', 270:'W', 315:'NW' };
    c.fillStyle = names[hd] === 'N' ? '#ff6677' : '#e8f4fc';
    c.font = names[hd] ? '900 20px system-ui,sans-serif' : '700 13px system-ui,sans-serif';
    c.fillText(names[hd] || String(hd), x, 38);
    c.fillRect(x - 1, 42, 2, 7);
  }
  c.restore();
  c.fillStyle = '#ffd23e';
  c.beginPath(); c.moveTo(w / 2, 52); c.lineTo(w / 2 - 8, 40); c.lineTo(w / 2 + 8, 40); c.closePath(); c.fill();
  c.font = '900 17px system-ui,sans-serif'; c.textAlign = 'left';
  c.fillText('HDG ' + String(Math.round(deg)).padStart(3, '0') + '°', w / 2 + 258, 38);
}
function bar(c, x, y, w, label, frac, color, text) {
  c.fillStyle = 'rgba(5,14,28,.68)'; c.beginPath(); c.roundRect(x, y, w, 34, 9); c.fill();
  c.strokeStyle = 'rgba(140,200,240,.4)'; c.lineWidth = 1.3; c.stroke();
  c.fillStyle = '#cfe6f6'; c.font = '800 12.5px system-ui,sans-serif'; c.textAlign = 'left';
  c.fillText(label, x + 10, y + 22);
  c.fillStyle = 'rgba(255,255,255,.16)'; c.beginPath(); c.roundRect(x + 76, y + 9, w - 150, 15, 7); c.fill();
  c.fillStyle = color; c.beginPath(); c.roundRect(x + 76, y + 9, Math.max(4, (w - 150) * clamp(frac, 0, 1)), 15, 7); c.fill();
  c.fillStyle = '#ffffff'; c.font = '800 13px system-ui,sans-serif'; c.textAlign = 'right';
  c.fillText(text, x + w - 9, y + 22);
}
function drawBars(c, view, s) {
  if (s.camera === 'cockpit') return;
  const plane = AIRCRAFT[s.plane], y = view.h - 148;
  bar(c, 18, y, 330, 'THROTTLE', s.throttle, '#ff8a3e', Math.round(s.throttle * 100) + '%');
  bar(c, 18, y + 42, 330, 'FUEL', s.fuel / plane.fuel, s.fuel < 22 ? '#ff4455' : '#37c86e', Math.round(s.fuel) + '');
  bar(c, view.w - 348, y, 330, 'HULL', s.hull / plane.armor, s.hull < 30 ? '#ff4455' : '#4ab8ff', Math.round(s.hull) + '');
  bar(c, view.w - 348, y + 42, 330, 'WIND', s.wind / 34, '#b48aff', Math.round(s.wind) + ' kt');
  const tags = [s.gear ? 'GEAR DOWN' : 'GEAR UP', s.flaps ? 'FLAPS' : '', s.brake ? 'BRAKE' : '', s.boost ? 'BOOST' : ''].filter(Boolean).join(' · ');
  c.fillStyle = '#ffe9a8'; c.font = '800 15px system-ui,sans-serif'; c.textAlign = 'right';
  c.fillText(tags, view.w - 20, y - 10);
}
function drawNextMarker(c, view, s) {
  const target = s.ring < s.rings.length ? s.rings[s.ring] : s.runway;
  if (!target) return;
  const dist = Math.hypot(target.x - s.x, target.z - s.z);
  const bearing = Math.atan2(target.x - s.x, target.z - s.z);
  const rel = wrapAngle(bearing - s.heading);
  const p = project(s, view, target.x, target.z, target.alt ?? 120);
  const onScreen = p && p.x > 70 && p.x < view.w - 70 && p.y > 130 && p.y < view.h - 170;
  const mx = onScreen ? p.x : view.w / 2 + Math.sin(rel) * view.w * .36;
  const my = onScreen ? p.y : view.h * .34 - clamp((target.alt ?? 120) - s.alt, -500, 500) * .12;
  c.save(); c.translate(mx, my); c.rotate(onScreen ? 0 : rel);
  c.fillStyle = '#ffd23e'; c.strokeStyle = 'rgba(8,18,34,.8)'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(0, -20); c.lineTo(13, 8); c.lineTo(0, 1); c.lineTo(-13, 8); c.closePath(); c.fill(); c.stroke();
  c.restore();
  c.font = '900 17px system-ui,sans-serif'; c.textAlign = 'center';
  const label = (dist / 1000).toFixed(1) + ' km';
  c.fillStyle = 'rgba(5,14,28,.7)';
  const tw = c.measureText(label).width;
  c.beginPath(); c.roundRect(mx - tw / 2 - 8, my + 14, tw + 16, 25, 8); c.fill();
  c.fillStyle = '#ffe9a8'; c.fillText(label, mx, my + 32);
}
function drawWarnings(c, view, s) {
  const plane = AIRCRAFT[s.plane], warns = [];
  if (s.speed < plane.stall + 8 && s.alt > 260) warns.push(['STALL — NOSE DOWN + THROTTLE', '#ff4455']);
  if (s.fuel < 18) warns.push(['LOW FUEL', '#ffaa22']);
  if (s.hull < 32) warns.push(['HULL CRITICAL', '#ff4455']);
  if (s.alt < 520 && !s.gear && s.ring >= s.rings.length) warns.push(['GEAR UP — PRESS F', '#ffaa22']);
  warns.forEach(([t, col], i) => {
    if (Math.sin(s.time * 7) < -.35) return;
    c.font = '900 21px system-ui,sans-serif'; c.textAlign = 'center';
    const tw = c.measureText(t).width, y = view.h * .30 + i * 40;
    c.fillStyle = 'rgba(40,4,10,.72)'; c.beginPath(); c.roundRect(view.w / 2 - tw / 2 - 14, y - 26, tw + 28, 36, 9); c.fill();
    c.fillStyle = col; c.fillText(t, view.w / 2, y);
  });
}
