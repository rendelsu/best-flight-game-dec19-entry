import { makeState, AIRCRAFT, BIOMES, clamp } from './config.js';
import { MISSIONS, buildCourse, medalFor } from './missions.js';
import { drawSky } from './render-sky.js';
import { drawTerrain, drawRunway, drawRings } from './render-terrain.js';
import { drawAircraftChase } from './render-aircraft.js';
import { drawCockpit } from './instruments.js';
import { drawHud, panel } from './hud.js';
import { stepFlight, dropCargo, say } from './physics.js';
import { bindInput } from './input.js';
import { startAudio, updateAudio } from './audio.js';
const canvas = document.getElementById('game');
const c = canvas.getContext('2d');
const s = makeState();
let view = { w: 1280, h: 720, horizon: 330 };
let buttons = [];
const params = new URLSearchParams(location.search);
function resize() {
  const dpr = Math.min(1.6, devicePixelRatio || 1);
  canvas.width = Math.round(innerWidth * dpr); canvas.height = Math.round(innerHeight * dpr);
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  view = { w: innerWidth, h: innerHeight, horizon: innerHeight * .46 };
}
export function startMission(mi, pi) {
  const m = MISSIONS[mi], plane = AIRCRAFT[pi];
  Object.assign(s, makeState(), { mode: 'fly', mission: mi, plane: pi, started: true, elapsed: 0 });
  const course = buildCourse(m, mi * 7 + 3);
  s.rings = course.rings; s.runway = course.runway;
  s.rings.forEach(r => { r.x += 2400; }); s.runway.x += 2400; s.x = 2400;
  s.alt = m.biome === 'desert' ? 1120 : 1420; s.speed = 134; s.throttle = .7;
  s.fuel = plane.fuel; s.hull = plane.armor; s.wind = m.wind; s.windDir = .6 + mi * .37;
  say(s, m.brief.toUpperCase());
}
function setupShot(kind) {
  if (kind === 'hangar') { s.mode = 'hangar'; s.mission = 2; s.plane = 3; s.time = 4; return; }
  if (kind === 'cockpit') { startMission(2, 3); s.camera = 'cockpit'; placeBeforeRing(820, 30); s.roll = .34; s.pitch = .10; s.speed = 186; s.throttle = .82; s.score = 4200; return; }
  if (kind === 'landing') { startMission(7, 0); s.rings.forEach(r => r.done = true); s.ring = s.rings.length;
    const rw = s.runway; s.x = rw.x - Math.sin(rw.heading) * 1150 + Math.cos(rw.heading) * 150; s.z = rw.z - Math.cos(rw.heading) * 1150 - Math.sin(rw.heading) * 150;
    s.heading = rw.heading; s.alt = 380; s.speed = 104; s.throttle = .34; s.gear = true; s.flaps = true; s.score = 6800; return; }
  startMission(0, 0); placeBeforeRing(1320, -170);
  s.roll = -.22; s.speed = 148; s.throttle = .74; s.score = 2600; s.elapsed = 38;
}
function placeBeforeRing(dist, altOff) {
  const r = s.rings[1] || s.rings[0];
  s.ring = 1; if (s.rings[0]) s.rings[0].done = true;
  s.x = r.x - Math.sin(r.heading) * dist; s.z = r.z - Math.cos(r.heading) * dist;
  s.heading = r.heading; s.alt = r.alt + altOff;
}
function drawWorld() {
  const m = MISSIONS[s.mission];
  view.horizon = view.h * .46 + s.pitch * view.h * .34 + (s.shake ? Math.sin(s.time * 47) * s.shake * 7 : 0);
  drawSky(c, view, s, m.biome);
  drawTerrain(c, view, s, m.biome);
  drawRunway(c, view, s, s.runway, m.biome);
  drawRings(c, view, s);
  if (s.camera === 'cockpit') drawCockpit(c, view, s); else drawAircraftChase(c, view, s);
  if (s.mode !== 'hangar') drawHud(c, view, s);
}
function button(x, y, w, h, label, fn, hot) {
  buttons.push({ x, y, w, h, fn });
  c.fillStyle = hot ? '#ff7a1e' : 'rgba(10,26,48,.88)';
  c.beginPath(); c.roundRect(x, y, w, h, 12); c.fill();
  c.strokeStyle = hot ? '#ffd23e' : 'rgba(140,200,240,.55)'; c.lineWidth = hot ? 3 : 1.6; c.stroke();
  c.fillStyle = '#ffffff'; c.font = `900 ${Math.min(24, h * .42)}px system-ui,sans-serif`;
  c.textAlign = 'center'; c.fillText(label, x + w / 2, y + h / 2 + Math.min(8, h * .15));
}
function drawTitle() {
  const { w, h } = view;
  panel(c, w * .055, h * .075, w * .47, h * .30, .62);
  c.textAlign = 'left'; c.fillStyle = '#ffd23e';
  c.font = `900 ${Math.min(76, w * .058)}px system-ui,sans-serif`;
  c.fillText('EMBERLINE', w * .085, h * .185);
  c.fillStyle = '#ffffff'; c.font = `800 ${Math.min(25, w * .02)}px system-ui,sans-serif`;
  c.fillText('Thread the gold rings. Land it like you mean it.', w * .088, h * .235);
  c.fillStyle = '#cfe6f6'; c.font = `700 ${Math.min(19, w * .0155)}px system-ui,sans-serif`;
  c.fillText('12 sorties · 6 aircraft · 4 skies · cargo, canyon, storm & night landings', w * .088, h * .275);
  c.fillText('Mouse / arrows steer · W/S throttle · Space boost · F gear · C camera', w * .088, h * .312);
  button(w * .085, h * .40, 270, 68, '▶  TAKE OFF', () => { startAudio(); startMission(s.mission, s.plane); }, true);
  button(w * .085 + 292, h * .40, 270, 68, 'HANGAR · 12 SORTIES', () => { s.mode = 'hangar'; }, false);
}
function drawHangar() {
  const { w, h } = view;
  c.fillStyle = 'rgba(4,10,22,.94)'; c.fillRect(0, 0, w, h);
  c.textAlign = 'left'; c.fillStyle = '#ffd23e';
  c.font = '900 44px system-ui,sans-serif'; c.fillText('EMBERLINE HANGAR', 42, 58);
  c.fillStyle = '#cfe6f6'; c.font = '700 18px system-ui,sans-serif';
  c.fillText('Pick a sortie and an aircraft — every stat below changes how she flies.', 44, 88);
  const colW = (w - 110) / 2;
  MISSIONS.forEach((m, i) => {
    const x = 42 + (i % 2) * (colW + 26), y = 112 + Math.floor(i / 2) * 62;
    const sel = s.mission === i;
    buttons.push({ x, y, w: colW, h: 54, fn: () => { s.mission = i; } });
    c.fillStyle = sel ? 'rgba(255,122,30,.92)' : 'rgba(12,30,56,.9)';
    c.beginPath(); c.roundRect(x, y, colW, 54, 10); c.fill();
    c.strokeStyle = sel ? '#ffd23e' : 'rgba(140,200,240,.4)'; c.lineWidth = sel ? 3 : 1.4; c.stroke();
    c.fillStyle = '#ffffff'; c.font = '900 18px system-ui,sans-serif'; c.fillText(m.name, x + 14, y + 24);
    c.fillStyle = sel ? '#fff3d0' : '#9fc4e0'; c.font = '700 13px system-ui,sans-serif';
    c.fillText(`${BIOMES[m.biome].name} · ${m.rings} gates · wind ${m.wind} kt · ${m.brief.slice(0,52)}`, x + 14, y + 45);
  });
  const py = 112 + 6 * 62 + 16, pw = (w - 84 - 5 * 14) / 6;
  AIRCRAFT.forEach((p, i) => {
    const x = 42 + i * (pw + 14), sel = s.plane === i;
    buttons.push({ x, y: py, w: pw, h: 118, fn: () => { s.plane = i; } });
    c.fillStyle = sel ? 'rgba(255,122,30,.94)' : 'rgba(12,30,56,.92)';
    c.beginPath(); c.roundRect(x, py, pw, 118, 10); c.fill();
    c.strokeStyle = sel ? '#ffd23e' : p.color; c.lineWidth = sel ? 3.4 : 2.4; c.stroke();
    c.fillStyle = p.color; c.beginPath(); c.roundRect(x + 10, py + 10, pw - 20, 20, 6); c.fill();
    c.fillStyle = p.accent; c.fillRect(x + 10, py + 24, pw - 20, 6);
    c.fillStyle = '#ffffff'; c.font = '900 14.5px system-ui,sans-serif'; c.fillText(p.name, x + 10, py + 52);
    c.fillStyle = sel ? '#fff3d0' : '#9fc4e0'; c.font = '700 12.5px system-ui,sans-serif';
    c.fillText(p.role, x + 10, py + 70);
    c.fillText(`TOP ${p.top}kt · ARM ${p.armor}`, x + 10, py + 90);
    c.fillText(`FUEL ${p.fuel} · STALL ${p.stall}`, x + 10, py + 107);
  });
  button(w / 2 - 190, h - 82, 380, 62, '▶  FLY THIS SORTIE', () => { startAudio(); startMission(s.mission, s.plane); }, true);
}
function drawOver() {
  const { w, h } = view;
  c.fillStyle = 'rgba(4,10,22,.55)'; c.fillRect(0, 0, w, h);
  panel(c, w / 2 - 330, h * .20, 660, 330, .88);
  c.textAlign = 'center';
  c.fillStyle = s.won ? '#37e08a' : '#ff5566'; c.font = '900 46px system-ui,sans-serif';
  c.fillText(s.endTitle || 'SORTIE OVER', w / 2, h * .20 + 74);
  c.fillStyle = '#ffffff'; c.font = '900 34px system-ui,sans-serif';
  c.fillText('SCORE ' + s.score.toLocaleString('en-US'), w / 2, h * .20 + 132);
  c.fillStyle = '#ffd23e'; c.font = '900 27px system-ui,sans-serif';
  c.fillText('MEDAL: ' + (medalFor(s.score, MISSIONS[s.mission])) + `   ·   RINGS ${s.ring}/${s.rings.length}`, w / 2, h * .20 + 178);
  c.fillStyle = '#cfe6f6'; c.font = '700 19px system-ui,sans-serif';
  c.fillText(`${MISSIONS[s.mission].name} · ${AIRCRAFT[s.plane].name} · hull ${Math.max(0, Math.round(s.hull))} · fuel ${Math.max(0, Math.round(s.fuel))}`, w / 2, h * .20 + 218);
  button(w / 2 - 300, h * .20 + 246, 288, 58, '↻  FLY AGAIN (R)', () => { startAudio(); startMission(s.mission, s.plane); }, true);
  button(w / 2 + 12, h * .20 + 246, 288, 58, 'HANGAR', () => { s.mode = 'hangar'; }, false);
}
function drawPaused() {
  c.fillStyle = 'rgba(4,10,22,.62)'; c.fillRect(0, 0, view.w, view.h);
  c.fillStyle = '#ffffff'; c.font = '900 54px system-ui,sans-serif'; c.textAlign = 'center';
  c.fillText('PAUSED', view.w / 2, view.h / 2 - 12);
  c.font = '700 21px system-ui,sans-serif'; c.fillStyle = '#cfe6f6';
  c.fillText('P resume · R restart · C camera · mouse/arrows steer · W/S throttle', view.w / 2, view.h / 2 + 32);
}
function frame(now) {
  requestAnimationFrame(frame);
  const dt = clamp((now - (frame.last || now)) / 1000, 0, .05); frame.last = now;
  s.time += dt;
  if (s.mode === 'fly' && !s.paused && !params.has('shot')) stepFlight(s, dt);
  if (s.mode === 'title') { s.x += dt * 46; s.prop += dt * 30; s.roll = Math.sin(s.time * .5) * .16; }
  buttons = [];
  drawWorld();
  if (s.mode === 'title') drawTitle();
  else if (s.mode === 'hangar') drawHangar();
  else if (s.mode === 'over') drawOver();
  else if (s.paused) drawPaused();
  updateAudio(s);
}
bindInput(canvas, s, {
  resize,
  click(x, y) { startAudio(); const b = buttons.find(b => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h); if (b) b.fn(); },
  key(code) {
    startAudio();
    if (code === 'Enter' && s.mode !== 'fly') startMission(s.mission, s.plane);
    if (code === 'KeyC' && s.mode === 'fly') { s.camera = s.camera === 'chase' ? 'cockpit' : 'chase'; say(s, s.camera.toUpperCase() + ' CAMERA'); }
    if (code === 'KeyF' && s.mode === 'fly') { s.gear = !s.gear; s.flaps = s.gear; say(s, s.gear ? 'GEAR DOWN · FLAPS SET' : 'GEAR UP'); }
    if (code === 'KeyX' && s.mode === 'fly') dropCargo(s);
    if (code === 'KeyP' && s.mode === 'fly') s.paused = !s.paused;
    if (code === 'KeyR' && (s.mode === 'fly' || s.mode === 'over')) startMission(s.mission, s.plane);
    if (code === 'KeyH') s.mode = 'hangar';
    if (code === 'Escape' && s.mode === 'hangar') s.mode = 'title';
  },
});
resize();
startMission(0, 0); s.mode = 'title'; s.elapsed = 24; s.score = 1800;
placeBeforeRing(1050, -60); s.roll = -.18;
if (params.has('shot')) { setupShot(params.get('shot') || 'cover'); s.msgT = 0; s.message = ''; }
requestAnimationFrame(frame);
