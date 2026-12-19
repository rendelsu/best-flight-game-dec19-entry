import { AIRCRAFT, clamp, wrapAngle } from './config.js';
import { MISSIONS, medalFor } from './missions.js';
import { terrainHeight } from './terrain.js';
import { down } from './input.js';
import { chime, thud } from './audio.js';
export function stepFlight(s, dt) {
  const plane = AIRCRAFT[s.plane], m = MISSIONS[s.mission];
  s.elapsed += dt; s.prop += dt * (14 + s.throttle * 46);
  const pitchIn = (down('ArrowUp', 'KeyI') ? 1 : 0) - (down('ArrowDown', 'KeyK') ? 1 : 0)
    + (s.mouseOn ? clamp(-s.mouseY * 1.15, -1, 1) * .55 : 0);
  const rollIn = (down('ArrowRight', 'KeyD') ? 1 : 0) - (down('ArrowLeft', 'KeyA') ? 1 : 0)
    + (s.mouseOn ? clamp(s.mouseX * 1.2, -1, 1) * .6 : 0);
  if (down('KeyW', 'ShiftLeft', 'ShiftRight')) s.throttle = clamp(s.throttle + dt * .55, 0, 1);
  if (down('KeyS', 'ControlLeft', 'ControlRight')) s.throttle = clamp(s.throttle - dt * .55, 0, 1);
  s.boost = down('Space') && s.fuel > 1;
  s.brake = down('KeyB');
  const stallFrac = clamp((s.speed - plane.stall) / 46, 0, 1);
  s.roll += (clamp(rollIn, -1, 1) * .92 * plane.handling - s.roll) * Math.min(1, dt * 3.4);
  s.pitch += (clamp(pitchIn, -1, 1) * .5 * (0.35 + stallFrac * .65) - s.pitch) * Math.min(1, dt * 2.6);
  if (s.speed < plane.stall) s.pitch -= dt * .55;
  s.heading = wrapAngle(s.heading + Math.sin(s.roll) * dt * .62 * plane.handling * clamp(s.speed / 130, .4, 1.5));
  const drag = .011 * s.speed + (s.gear ? 9 : 0) + (s.flaps ? 7 : 0) + (s.brake ? 26 : 0) + Math.abs(s.roll) * 7;
  const thrust = s.throttle * plane.top * .30 + (s.boost ? 52 : 0);
  s.speed = clamp(s.speed + (thrust - drag - s.pitch * 58) * dt, 0, plane.top + (s.boost ? 46 : 0));
  const gust = Math.sin(s.elapsed * 1.7 + s.x * .001) * s.wind * .34;
  const windPush = Math.sin(s.windDir - s.heading) * (s.wind + gust) * dt * .55;
  const units = s.speed * dt * .62;
  s.x += Math.sin(s.heading) * units + Math.cos(s.heading) * windPush;
  s.z += Math.cos(s.heading) * units - Math.sin(s.heading) * windPush;
  const lift = (s.speed - plane.stall * .82) * (s.flaps ? 1.5 : 1);
  s.alt += (s.pitch * s.speed * 2.35 + (lift > 0 ? 0 : lift * 2.2)) * dt;
  s.alt = clamp(s.alt, 0, 7200);
  s.fuel = Math.max(0, s.fuel - dt * (.34 + s.throttle * 1.05 + (s.boost ? 1.7 : 0)));
  if (s.fuel <= 0) { s.throttle = 0; say(s, 'FUEL EMPTY — GLIDE TO THE STRIP'); }
  s.shake = Math.max(0, s.shake - dt * 2.2);
  if (s.msgT > 0) s.msgT -= dt;
  checkRing(s, m);
  checkGround(s, m, plane);
  if (s.elapsed > m.time && s.mode === 'fly') finish(s, false, 'TIME EXPIRED');
}
export function say(s, text) { if (s.message !== text || s.msgT <= 0) { s.message = text; s.msgT = 2.4; } }
function checkRing(s, m) {
  if (s.ring >= s.rings.length) return;
  const r = s.rings[s.ring];
  const d = Math.hypot(r.x - s.x, r.z - s.z), da = Math.abs(r.alt - s.alt);
  if (m.kind === 'cargo') return;
  if (d < 235 && da < 235) {
    const center = 1 - Math.min(1, Math.hypot(d, da) / 330);
    const pts = Math.round(700 + center * 650 + Math.max(0, 220 - s.elapsed));
    r.done = true; s.ring++; s.score += pts;
    say(s, center > .72 ? `PERFECT RING +${pts}` : `RING CLEAR +${pts}`);
    chime(true);
    if (s.ring >= s.rings.length) say(s, 'COURSE CLEAR — LAND ON THE RUNWAY');
  }
}
export function dropCargo(s) {
  const m = MISSIONS[s.mission];
  if (m.kind !== 'cargo' || s.ring >= s.rings.length) return;
  const r = s.rings[s.ring];
  const d = Math.hypot(r.x - s.x, r.z - s.z);
  if (d < 620) {
    const pts = Math.round(900 + (1 - d / 620) * 700);
    r.done = true; s.ring++; s.score += pts; say(s, `CARGO DELIVERED +${pts}`); chime(true);
    if (s.ring >= s.rings.length) say(s, 'ALL DELIVERED — LAND ON THE RUNWAY');
  } else { say(s, 'TOO FAR FROM THE PAD'); chime(false); }
}
function checkGround(s, m, plane) {
  const ground = Math.max(18, terrainHeight(s.x, s.z, m.biome));
  if (s.alt > ground + 26) return;
  const rw = s.runway;
  const onRunway = rw && Math.hypot(rw.x - s.x, rw.z - s.z) < 760;
  const aligned = rw && Math.abs(wrapAngle(s.heading - rw.heading)) < .5;
  if (onRunway && s.gear && s.speed < 132 && Math.abs(s.roll) < .38 && aligned) {
    const smooth = clamp(1 - Math.abs(s.pitch) * 1.7 - Math.max(0, s.speed - 92) / 90, 0, 1);
    s.grade = smooth > .78 ? 'GREASED IT' : smooth > .5 ? 'FIRM BUT FAIR' : 'HEAVY ARRIVAL';
    s.score += Math.round(600 + smooth * 1400 + s.hull * 4 + Math.max(0, s.fuel) * 3);
    finish(s, true, 'LANDED — ' + s.grade);
  } else if (s.alt <= ground + 8) {
    s.hull -= s.gear ? 16 : 34; s.shake = 1; thud();
    if (s.hull <= 0 || s.speed > 165 || Math.abs(s.roll) > .75) finish(s, false, 'CRASHED');
    else { s.alt = ground + 130; s.speed = Math.max(plane.stall + 24, s.speed * .72); say(s, s.gear ? 'HARD BOUNCE — CLIMB AWAY' : 'BELLY SCRAPE — GEAR WITH F'); }
  }
}
export function finish(s, won, title) {
  if (s.mode !== 'fly') return;
  s.mode = 'over'; s.won = won; s.endTitle = title; s.landed = won;
  s.medal = medalFor(s.score, MISSIONS[s.mission]);
  try {
    const key = 'emberline-best-' + s.mission;
    if (s.score > +(localStorage.getItem(key) || 0)) localStorage.setItem(key, String(s.score));
  } catch (e) { /* storage optional */ }
  if (!won) thud(); else chime(true);
}
