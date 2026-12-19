// world.js — the Ashen Archipelago: route, rings, scoop lakes, fires, runway, islands.
export const ROUTE_END = 11800;
export const RUNWAY = { z: 11200, x: 0, halfWidth: 95, name: "Krakatoa Strip" };
export const RINGS = [
  { id: "ring1", z: 1300, x: -120, y: 300, r: 150, label: "RING 1" },
  { id: "ring2", z: 2500, x: 170, y: 380, r: 145, label: "RING 2" },
  { id: "ring3", z: 3700, x: -60, y: 260, r: 140, label: "RING 3" },
  { id: "ring4", z: 5180, x: -50, y: 305, r: 150, label: "RING 4" },
];
export const LAKES = [
  { id: "lake1", z: 4700, x: 40, half: 260, label: "SCOOP LAKE" },
  { id: "lake2", z: 7700, x: -90, half: 260, label: "SCOOP LAKE" },
];
export const FIRES = [
  { id: "fire1", z: 5700, x: -170, y: 90, label: "FIRE · PALM VILLAGE", size: 1.15 },
  { id: "fire2", z: 6700, x: 190, y: 110, label: "FIRE · HARBOUR", size: 1.0 },
  { id: "fire3", z: 8700, x: 150, y: 100, label: "FIRE · LIGHTHOUSE", size: 1.1 },
  { id: "fire4", z: 9700, x: -190, y: 120, label: "FIRE · ASH FARM", size: 1.25 },
];
// Islands the chase camera flies over: x/z centre, radius, height, palette seed.
export const ISLANDS = [
  { z: 700, x: -520, r: 430, h: 90, seed: 3 }, { z: 1100, x: 560, r: 380, h: 70, seed: 7 },
  { z: 1900, x: -620, r: 520, h: 130, seed: 11 }, { z: 2300, x: 480, r: 340, h: 60, seed: 5 },
  { z: 3100, x: -460, r: 420, h: 100, seed: 13 }, { z: 3500, x: 620, r: 520, h: 150, seed: 17 },
  { z: 4300, x: -640, r: 480, h: 90, seed: 19 }, { z: 4700, x: 40, r: 560, h: 55, seed: 23 },
  { z: 5400, x: 560, r: 420, h: 110, seed: 29 }, { z: 5700, x: -170, r: 520, h: 95, seed: 31 },
  { z: 6400, x: -580, r: 460, h: 80, seed: 37 }, { z: 6700, x: 190, r: 540, h: 90, seed: 41 },
  { z: 7300, x: 600, r: 440, h: 140, seed: 43 }, { z: 7700, x: -90, r: 580, h: 50, seed: 47 },
  { z: 8400, x: -560, r: 480, h: 105, seed: 53 }, { z: 8700, x: 150, r: 520, h: 100, seed: 59 },
  { z: 9400, x: 580, r: 460, h: 85, seed: 61 }, { z: 9700, x: -190, r: 560, h: 110, seed: 67 },
  { z: 10400, x: -620, r: 500, h: 120, seed: 71 }, { z: 10600, x: 620, r: 480, h: 95, seed: 73 },
  { z: 11200, x: 0, r: 720, h: 45, seed: 79 },
];
// Deterministic pseudo-random from a seed, so every render of a frame agrees.
export function seeded(n) { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }
export function windAt(z, t) { return Math.sin(z * 0.0011 + t * 0.35) * 26 + Math.sin(z * 0.004 - t * 0.8) * 10; }
export function objectiveList(state) {
  return [
    { label: `Thread the sky rings`, done: state.ringsHit, total: RINGS.length },
    { label: `Scoop water, douse fires`, done: state.firesOut, total: FIRES.length },
    { label: `Land on ${RUNWAY.name}`, done: state.landed ? 1 : 0, total: 1 },
  ];
}
export function nextTarget(state) {
  const candidates = [];
  for (const r of RINGS) if (!state.ringsDone.has(r.id)) candidates.push({ ...r, kind: "ring" });
  const burning = FIRES.filter((f) => !state.firesDone.has(f.id));
  if (burning.length && state.tank < 50) {
    const lake = LAKES.find((l) => l.z > state.z - 240) || LAKES[0];
    candidates.push({ ...lake, y: 45, kind: "lake" });
  }
  for (const f of burning) candidates.push({ ...f, kind: "fire" });
  candidates.sort((a, b) => a.z - b.z);
  const ahead = candidates.find((c) => c.z > state.z - 180);
  if (ahead) return ahead;
  if (candidates.length) return candidates[0];
  return { ...RUNWAY, y: 30, kind: "runway", label: "RUNWAY · LAND" };
}
