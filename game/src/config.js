export const TAU = Math.PI * 2;
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, t) => a + (b - a) * t;
export const wrapAngle = a => ((a + Math.PI) % TAU + TAU) % TAU - Math.PI;
export function hash2(x, z) { let n = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return n - Math.floor(n); }
export function smoothNoise(x, z) {
  const xi = Math.floor(x), zi = Math.floor(z), xf = x - xi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf), v = zf * zf * (3 - 2 * zf);
  return lerp(lerp(hash2(xi, zi), hash2(xi + 1, zi), u), lerp(hash2(xi, zi + 1), hash2(xi + 1, zi + 1), u), v);
}
export const BIOMES = {
  dawn:  { name:'DAWN COAST', sky:['#173a6e','#e8793e','#ffd98a'], fog:'#f2a56b', sun:'#fff0b0', sunX:.72, sunY:.30, water:'#176b8c', sand:'#e8c98a', low:'#4d8a4a', mid:'#2f6b43', high:'#6d7a68', peak:'#f4ead8', night:0 },
  desert:{ name:'DESERT CANYON', sky:['#2a6db0','#9fd3e8','#ffe3ae'], fog:'#e8c493', sun:'#fff6c8', sunX:.25, sunY:.18, water:'#2a9db8', sand:'#e0aa62', low:'#c97e45', mid:'#a85a34', high:'#7c3f2a', peak:'#e8b07a', night:0 },
  alpine:{ name:'ALPINE SNOW', sky:['#24507e','#8fc3e8','#eaf6ff'], fog:'#cfe4f2', sun:'#ffffff', sunX:.65, sunY:.16, water:'#3a7ca8', sand:'#d8e4ea', low:'#3d6b52', mid:'#5a7a72', high:'#8a9aa8', peak:'#ffffff', night:0 },
  night: { name:'NIGHT HARBOR', sky:['#030818','#10244a','#2a3a6e'], fog:'#1a2c52', sun:'#f4f0d8', sunX:.78, sunY:.16, water:'#0a2c4e', sand:'#5a5a6a', low:'#1d3a2e', mid:'#162e28', high:'#24344a', peak:'#8aa4c4', night:1 },
};
export const AIRCRAFT = [
  { name:'EMBER-1 KESTREL', role:'Trainer · forgiving', color:'#e84a2a', accent:'#ffd23e', top:168, handling:1.0, armor:70, fuel:100, stall:58 },
  { name:'EMBER-2 DART', role:'Racer · very fast', color:'#1a7ac8', accent:'#ffffff', top:238, handling:1.18, armor:48, fuel:82, stall:74 },
  { name:'HAULER H-9', role:'Cargo · huge tank', color:'#2a8a5a', accent:'#ffe08a', top:148, handling:.78, armor:110, fuel:160, stall:52 },
  { name:'VIPER V-4', role:'Interceptor · agile', color:'#5a3aa8', accent:'#ff5a8a', top:262, handling:1.34, armor:62, fuel:90, stall:82 },
  { name:'ALBATROSS A-7', role:'Seaplane · sturdy', color:'#e8e2d4', accent:'#c83a2a', top:158, handling:.88, armor:96, fuel:128, stall:55 },
  { name:'NIGHTHAWK N-0', role:'Stealth · night ops', color:'#232a36', accent:'#37e0c8', top:226, handling:1.22, armor:78, fuel:104, stall:70 },
];
export function makeState() {
  return { mode:'title', mission:0, plane:0, camera:'chase', time:0, score:0, ring:0, rings:[], cargoLeft:0,
    x:0, z:0, alt:1450, heading:0, pitch:0, roll:0, speed:132, throttle:.68, fuel:100, hull:100,
    gear:false, flaps:false, brake:false, boost:false, wind:8, windDir:.7, message:'', msgT:0, shake:0,
    landed:false, grade:'', medal:'', paused:false, started:false, mouseX:0, mouseY:0, mouseOn:false, prop:0, trail:[] };
}
