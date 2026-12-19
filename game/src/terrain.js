import { smoothNoise, hash2, clamp } from './config.js';
export function terrainHeight(x, z, biome) {
  const coast = Math.sin(z * .00022) * 2600 + Math.sin(z * .00007 + 2) * 1800;
  const inland = clamp((x - coast + 2600) / 5200, 0, 1);
  let h = smoothNoise(x * .00035, z * .00035) * 900 + smoothNoise(x * .0016, z * .0016) * 260;
  if (biome === 'desert') {
    const canyon = Math.abs(Math.sin(x * .00045 + Math.sin(z * .0003) * 1.6));
    h = 420 + smoothNoise(x * .0008, z * .0008) * 700 + (1 - canyon) * -260 + canyon * canyon * 900;
    return Math.max(180, h);
  }
  if (biome === 'alpine') h = 500 + Math.pow(smoothNoise(x * .00028, z * .00028), 1.6) * 2600 + smoothNoise(x * .002, z * .002) * 320;
  if (biome === 'night') h *= .55;
  h = h * inland - (1 - inland) * 160;
  const river = Math.abs(x - Math.sin(z * .0005) * 1900 + 900);
  if (river < 260 && biome !== 'alpine') h = Math.min(h, 30 + river * .2);
  return h;
}
export function surfaceKind(x, z, h, biome) {
  if (h < 12) return 'water';
  if (h < 90) return 'sand';
  if (biome === 'alpine' && h > 1750) return 'snow';
  if (biome === 'desert') return h > 1150 ? 'peak' : h > 760 ? 'high' : 'mid';
  if (h > 1500) return 'peak';
  if (h > 850) return 'high';
  if (h > 420) return 'mid';
  return 'low';
}
export function isCityCell(x, z, biome) {
  if (biome === 'desert' || biome === 'alpine') return false;
  const coast = Math.sin(z * .00022) * 2600;
  return x > coast - 400 && x < coast + 2600 && hash2(Math.floor(x / 1100), Math.floor(z / 1100)) > .55;
}
export function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const r = clamp(((n >> 16) & 255) * f, 0, 255) | 0, g = clamp(((n >> 8) & 255) * f, 0, 255) | 0, b = clamp((n & 255) * f, 0, 255) | 0;
  return `rgb(${r},${g},${b})`;
}
export function project(s, view, wx, wz, alt) {
  const dx = wx - s.x, dz = wz - s.z, sh = Math.sin(s.heading), ch = Math.cos(s.heading);
  const fwd = dx * sh + dz * ch, right = dx * ch - dz * sh;
  if (fwd < 24) return null;
  const focal = view.h * .92;
  return { x: view.w / 2 + right / fwd * focal, y: view.horizon - (alt - s.alt) / fwd * focal, fwd, scale: focal / fwd };
}
