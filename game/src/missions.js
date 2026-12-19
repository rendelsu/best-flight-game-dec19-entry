export const MISSIONS = [
  { name:'1 · FIRST LIGHT RINGS', biome:'dawn', kind:'rings', rings:8, time:150, wind:6, brief:'Thread 8 gold rings over the dawn coast.' },
  { name:'2 · HARBOR SLALOM', biome:'dawn', kind:'rings', rings:10, time:165, wind:10, brief:'Weave the harbor cranes, mind the crosswind.' },
  { name:'3 · CANYON RUN', biome:'desert', kind:'rings', rings:9, time:140, wind:12, brief:'Low through the red canyon. Walls bite.' },
  { name:'4 · CARGO DROP', biome:'desert', kind:'cargo', rings:6, time:180, wind:9, brief:'Drop cargo on lit pads — press X over a pad.' },
  { name:'5 · ALPINE CLIMB', biome:'alpine', kind:'rings', rings:9, time:170, wind:16, brief:'Climb the snow line; thin air, low stall margin.' },
  { name:'6 · STORM RUN', biome:'alpine', kind:'rings', rings:10, time:155, wind:30, brief:'Gusts shove you sideways. Correct early.' },
  { name:'7 · NIGHT HARBOR', biome:'night', kind:'rings', rings:9, time:165, wind:8, brief:'Follow the lit rings over the black water.' },
  { name:'8 · LANDING CHALLENGE', biome:'night', kind:'landing', rings:5, time:180, wind:14, brief:'Five gates, then grease the lit runway.' },
  { name:'9 · DAWN DELIVERY', biome:'dawn', kind:'cargo', rings:8, time:190, wind:11, brief:'Eight dawn drops before the fuel runs dry.' },
  { name:'10 · THE EMBERLINE', biome:'desert', kind:'rings', rings:12, time:175, wind:18, brief:'Twelve rings, dusk canyon, no second chances.' },
  { name:'11 · WHITEOUT', biome:'alpine', kind:'landing', rings:7, time:185, wind:24, brief:'Snow gates into a short alpine strip.' },
  { name:'12 · FINAL APPROACH', biome:'night', kind:'landing', rings:10, time:200, wind:20, brief:'The full night course. Land it like you mean it.' },
];
export function buildCourse(mission, seed) {
  const rings = []; let x = 0, z = 1400, heading = 0;
  for (let i = 0; i < mission.rings; i++) {
    heading += Math.sin(seed * 3 + i * 1.7) * .42;
    const dist = 1050 + (i % 3) * 160;
    x += Math.sin(heading) * dist; z += Math.cos(heading) * dist;
    const alt = mission.biome === 'desert' ? 980 + (i % 4) * 130 : 1250 + Math.sin(i * 1.3 + seed) * 420 + (i % 3) * 160;
    rings.push({ x, z, alt, heading, done:false, pad: mission.kind === 'cargo' });
  }
  const runway = { x: x + Math.sin(heading) * 1700, z: z + Math.cos(heading) * 1700, heading };
  return { rings, runway };
}
export function medalFor(score, mission) {
  const par = mission.rings * 1000;
  return score >= par * 1.45 ? 'GOLD' : score >= par * 1.1 ? 'SILVER' : score >= par * .7 ? 'BRONZE' : '—';
}
