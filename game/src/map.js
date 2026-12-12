// Branching room map: 15 floors per act, every road ends at the creditor.
import { FLOORS_PER_ACT } from './config.js';

export function generateMap(rng, act) {
  const floors = [];
  for (let f = 0; f < FLOORS_PER_ACT; f++) {
    const width = f === FLOORS_PER_ACT - 1 ? 1 : rng.int(3, 4);
    const row = [];
    for (let i = 0; i < width; i++) {
      row.push({ floor: f, col: i, type: 'battle', next: [], done: false });
    }
    floors.push(row);
  }
  for (let f = 0; f < FLOORS_PER_ACT - 1; f++) {
    const row = floors[f];
    const below = floors[f + 1];
    for (const node of row) {
      const targets = new Set();
      const center = Math.round((node.col / Math.max(1, row.length - 1)) * (below.length - 1));
      targets.add(center);
      if (rng.chance(0.55)) targets.add(Math.max(0, Math.min(below.length - 1, center + rng.pick([-1, 1]))));
      node.next = [...targets].sort((a, b) => a - b);
    }
    // every node below must be reachable from somewhere
    for (let c = 0; c < below.length; c++) {
      if (!row.some((n) => n.next.includes(c))) {
        const from = row[Math.min(row.length - 1, Math.round((c / Math.max(1, below.length - 1)) * (row.length - 1)))];
        from.next = [...new Set([...from.next, c])].sort((a, b) => a - b);
      }
    }
  }
  const typeFor = (f) => {
    if (f === 0) return 'battle';
    if (f === 7) return 'treasure';
    if (f === FLOORS_PER_ACT - 2) return 'rest';
    if (f === FLOORS_PER_ACT - 1) return 'boss';
    return rng.weighted([['battle', 46], ['elite', 13], ['event', 16], ['rest', 10], ['shop', 9], ['treasure', 6]]);
  };
  for (let f = 0; f < FLOORS_PER_ACT; f++) {
    for (const node of floors[f]) node.type = typeFor(f);
    // no two elites shoulder to shoulder on the same floor reads fairer
    const elites = floors[f].filter((n) => n.type === 'elite');
    for (let i = 1; i < elites.length; i++) elites[i].type = 'battle';
  }
  return { act, floors, at: null }; // at = {floor,col} once a room is chosen
}
export function reachableNodes(map) {
  if (!map.at) return map.floors[0].map((n) => ({ floor: 0, col: n.col }));
  const here = map.floors[map.at.floor][map.at.col];
  return here.next.map((col) => ({ floor: map.at.floor + 1, col }));
}
