import { BIOMES, hash2, clamp, lerp } from './config.js';
import { terrainHeight, surfaceKind, isCityCell, shade, project } from './terrain.js';
const ROWS = []; for (let i = 0; i < 34; i++) ROWS.push(70 * Math.pow(1.19, i));
const COLS = []; for (let i = -16; i <= 16; i++) COLS.push(i / 16);
export function drawTerrain(c, view, s, biomeKey) {
  const b = BIOMES[biomeKey], sh = Math.sin(s.heading), ch = Math.cos(s.heading);
  const grid = ROWS.map(d => COLS.map(t => {
    const lat = t * (d * 1.45 + 220);
    const wx = s.x + sh * d + ch * lat, wz = s.z + ch * d - sh * lat;
    const hgt = terrainHeight(wx, wz, biomeKey);
    const p = project(s, view, wx, wz, hgt);
    return { wx, wz, hgt, x: p ? p.x : view.w / 2 + lat, y: p ? p.y : view.h + 60, fwd: d };
  }));
  for (let r = ROWS.length - 2; r >= 0; r--) for (let i = 0; i < COLS.length - 1; i++) {
    const a = grid[r][i], bb = grid[r][i + 1], cc = grid[r + 1][i + 1], d = grid[r + 1][i];
    const hAvg = (a.hgt + bb.hgt + cc.hgt + d.hgt) / 4;
    const kind = surfaceKind(a.wx, a.wz, hAvg, biomeKey);
    let col = kind === 'water' ? b.water : kind === 'sand' ? b.sand : kind === 'snow' ? '#f6fbff' : b[kind] || b.low;
    const checker = (Math.floor(a.wx / 420) + Math.floor(a.wz / 420)) % 2 === 0;
    let f = checker ? 1.025 : .978;
    if (kind === 'water') f = .97 + Math.sin(s.time * 1.6 + a.wx * .01 + a.wz * .008) * .09;
    if (kind === 'low' && isCityCell(a.wx, a.wz, biomeKey)) col = b.night ? '#232c44' : '#8a8478';
    const fogT = clamp((a.fwd - 1800) / 5200, 0, .78);
    c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(bb.x, bb.y); c.lineTo(cc.x, cc.y); c.lineTo(d.x, d.y); c.closePath();
    c.fillStyle = mixColor(shade(col, f), b.fog, fogT); c.fill();
  }
  drawScatter(c, view, s, biomeKey, b);
}
function mixColor(rgb, hex, t) {
  if (t <= 0) return rgb;
  const m = rgb.match(/\d+/g).map(Number), n = parseInt(hex.slice(1), 16);
  return `rgb(${lerp(m[0], (n >> 16) & 255, t) | 0},${lerp(m[1], (n >> 8) & 255, t) | 0},${lerp(m[2], n & 255, t) | 0})`;
}
function drawScatter(c, view, s, biomeKey, b) {
  const items = [];
  const step = 300, gx0 = Math.floor((s.x - 5200) / step), gz0 = Math.floor((s.z - 5200) / step);
  for (let gx = gx0; gx < gx0 + 36; gx++) for (let gz = gz0; gz < gz0 + 36; gz++) {
    const hsh = hash2(gx, gz); if (hsh < .52) continue;
    const wx = gx * step + hsh * 190, wz = gz * step + hash2(gz, gx) * 190;
    const hgt = terrainHeight(wx, wz, biomeKey); if (hgt < 25) continue;
    const p = project(s, view, wx, wz, hgt); if (!p || p.x < -80 || p.x > view.w + 80 || p.fwd > 5200) continue;
    items.push({ p, wx, wz, hgt, hsh, city: isCityCell(wx, wz, biomeKey) });
  }
  items.sort((a, bb) => bb.p.fwd - a.p.fwd);
  for (const it of items) {
    const sc = it.p.scale;
    if (it.city && it.hsh > .66) drawBuilding(c, it, sc, b, s);
    else if (biomeKey === 'desert') drawCactusRock(c, it, sc, b);
    else drawPine(c, it, sc, b);
  }
}
function drawBuilding(c, it, sc, b, s) {
  const wdt = clamp(88 * sc, 3, 115), hgt = clamp((90 + it.hsh * 260) * sc, 3, 240);
  const x = it.p.x, y = it.p.y;
  c.fillStyle = b.night ? '#141e36' : '#6a7284'; c.fillRect(x - wdt / 2, y - hgt, wdt, hgt);
  c.fillStyle = b.night ? '#1d2c50' : '#98a2b4'; c.fillRect(x - wdt / 2, y - hgt, wdt * .38, hgt);
  c.fillStyle = b.night ? '#0c1428' : '#4a5264'; c.fillRect(x - wdt / 2 - 2, y - hgt - 3, wdt + 4, 4);
  if (wdt > 9) for (let wy = y - hgt + 8; wy < y - 6; wy += 11) for (let wx = x - wdt / 2 + 5; wx < x + wdt / 2 - 4; wx += 9) {
    const lit = hash2(wx | 0, wy | 0) > (b.night ? .42 : .8);
    c.fillStyle = lit ? (b.night ? '#ffd76a' : '#cfe8f4') : (b.night ? '#0a1224' : '#39424f');
    c.fillRect(wx, wy, 4.5, 5.5);
  }
  if (b.night && Math.sin(s.time * 3 + it.wx) > .55) { c.fillStyle = '#ff4455'; c.beginPath(); c.arc(x, y - hgt - 7, 2.6, 0, 7); c.fill(); }
}
function drawPine(c, it, sc, b) {
  const hgt = clamp(74 * sc, 2, 110), wdt = hgt * .42, x = it.p.x, y = it.p.y;
  c.fillStyle = '#4a3420'; c.fillRect(x - 1.5, y - hgt * .22, 3, hgt * .22);
  c.fillStyle = b.night ? '#10281e' : '#1f5a38';
  for (let i = 0; i < 3; i++) {
    const yy = y - hgt * (.18 + i * .27), ww = wdt * (1 - i * .26);
    c.beginPath(); c.moveTo(x - ww / 2, yy); c.lineTo(x + ww / 2, yy); c.lineTo(x, yy - hgt * .42); c.closePath(); c.fill();
  }
}
function drawCactusRock(c, it, sc, b) {
  const hgt = clamp(52 * sc, 2, 80), x = it.p.x, y = it.p.y;
  if (it.hsh > .8) { c.fillStyle = '#8a4a30'; c.beginPath(); c.moveTo(x - hgt * .5, y); c.lineTo(x - hgt * .18, y - hgt * .7); c.lineTo(x + hgt * .3, y - hgt * .55); c.lineTo(x + hgt * .52, y); c.closePath(); c.fill(); return; }
  c.strokeStyle = b.night ? '#14382a' : '#2a7a4a'; c.lineWidth = clamp(7 * sc, 1.4, 9); c.lineCap = 'round';
  c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - hgt);
  c.moveTo(x, y - hgt * .55); c.lineTo(x - hgt * .3, y - hgt * .55); c.lineTo(x - hgt * .3, y - hgt * .82);
  c.moveTo(x, y - hgt * .68); c.lineTo(x + hgt * .3, y - hgt * .68); c.lineTo(x + hgt * .3, y - hgt * .95); c.stroke();
}
export function drawRunway(c, view, s, runway, biomeKey) {
  const b = BIOMES[biomeKey];
  const sh = Math.sin(runway.heading), ch = Math.cos(runway.heading);
  const corner = (along, lat) => {
    const wx = runway.x + sh * along + ch * lat, wz = runway.z + ch * along - sh * lat;
    return project(s, view, wx, wz, Math.max(40, terrainHeight(wx, wz, biomeKey)) + 6);
  };
  const pts = [corner(-760, -130), corner(-760, 130), corner(760, 130), corner(760, -130)];
  if (pts.some(p => !p)) return;
  c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.closePath();
  c.fillStyle = '#2c313a'; c.fill(); c.strokeStyle = '#e8e8e8'; c.lineWidth = 2; c.stroke();
  for (let i = -6; i <= 6; i++) {
    const a = corner(i * 105 - 34, 0), bb = corner(i * 105 + 34, 0);
    if (a && bb) { c.strokeStyle = '#f4f4f4'; c.lineWidth = clamp(9 * a.scale, 1, 9); c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(bb.x, bb.y); c.stroke(); }
  }
  for (let i = -7; i <= 7; i++) for (const lat of [-105, 105]) {
    const p = corner(i * 100, lat); if (!p) continue;
    const r = clamp(7 * p.scale, 1.2, 7);
    const glow = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 4);
    glow.addColorStop(0, 'rgba(255,230,150,.95)'); glow.addColorStop(1, 'rgba(255,200,80,0)');
    c.fillStyle = glow; c.beginPath(); c.arc(p.x, p.y, r * 4, 0, 7); c.fill();
    c.fillStyle = '#fff2b0'; c.beginPath(); c.arc(p.x, p.y, r * .55, 0, 7); c.fill();
  }
  const thr = corner(-700, 0);
  if (thr && thr.fwd < 5200) {
    c.fillStyle = 'rgba(6,16,30,.72)'; const label = 'RUNWAY 09 · EMBER FIELD';
    c.font = '700 15px system-ui,sans-serif'; const tw = c.measureText(label).width;
    c.fillRect(thr.x - tw / 2 - 8, thr.y - 34, tw + 16, 22);
    c.fillStyle = '#ffe9a8'; c.textAlign = 'center'; c.fillText(label, thr.x, thr.y - 18);
  }
  void b;
}
export function drawRings(c, view, s) {
  const ordered = s.rings.map((r, i) => ({ r, i })).filter(o => o.i <= s.ring + 2).sort((a, bb) => dist2(s, bb.r) - dist2(s, a.r));
  for (const { r, i } of ordered) {
    if (r.done) continue;
    const p = project(s, view, r.x, r.z, r.alt); if (!p || p.fwd > 9000) continue;
    const isNext = i === s.ring;
    const rad = clamp(210 * p.scale, 7, 330);
    const pulse = isNext ? 1 + Math.sin(s.time * 4) * .045 : 1;
    c.save(); c.translate(p.x, p.y); c.scale(1, .94);
    const glow = c.createRadialGradient(0, 0, rad * .55, 0, 0, rad * 1.35);
    glow.addColorStop(0, 'rgba(255,190,40,0)');
    glow.addColorStop(.72, isNext ? 'rgba(255,190,40,.5)' : 'rgba(120,220,255,.28)');
    glow.addColorStop(1, 'rgba(255,190,40,0)');
    c.fillStyle = glow; c.beginPath(); c.arc(0, 0, rad * 1.35 * pulse, 0, 7); c.fill();
    c.lineWidth = clamp(rad * .11, 2.5, 26);
    c.strokeStyle = isNext ? '#ffb61e' : 'rgba(130,225,255,.85)';
    c.beginPath(); c.arc(0, 0, rad * pulse, 0, 7); c.stroke();
    c.lineWidth = clamp(rad * .045, 1.2, 10); c.strokeStyle = isNext ? '#fff3c4' : 'rgba(230,250,255,.8)';
    c.beginPath(); c.arc(0, 0, rad * pulse, 0, 7); c.stroke();
    for (let k = 0; k < 8; k++) {
      const a = k / 8 * Math.PI * 2 + s.time * (isNext ? .7 : .25);
      c.fillStyle = isNext ? '#ffe27a' : '#bdefff';
      c.beginPath(); c.arc(Math.cos(a) * rad * pulse, Math.sin(a) * rad * pulse, clamp(rad * .05, 1.4, 9), 0, 7); c.fill();
    }
    c.restore();
    if (isNext && rad > 26) {
      c.font = `800 ${clamp(rad * .24, 13, 34)}px system-ui,sans-serif`; c.textAlign = 'center';
      c.fillStyle = 'rgba(8,18,34,.66)'; const t = r.pad ? 'DROP PAD' : `RING ${i + 1}`;
      const tw = c.measureText(t).width; c.fillRect(p.x - tw / 2 - 7, p.y - rad - 34, tw + 14, 26);
      c.fillStyle = '#ffd23e'; c.fillText(t, p.x, p.y - rad - 15);
    }
  }
}
const dist2 = (s, r) => (r.x - s.x) ** 2 + (r.z - s.z) ** 2;
