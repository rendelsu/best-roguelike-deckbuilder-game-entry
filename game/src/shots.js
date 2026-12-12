// Screenshot staging (?shot=cover|map|reward|boss): real game states, posed
// so each frame shows the deckbuilder whole — hand, energy, Debt, intents, map.
import { ENEMIES, BOSSES } from './enemies.js';
import { startBattle } from './combat.js';
import { generateMap } from './map.js';

export function stageShot(state, shot, helpers) {
  const { newRun, makeInst } = helpers;
  newRun('auditor');
  const run = state.run;
  run.act = 2; run.floor = 8; run.gold = 214; run.hp = 54; run.maxHp = 84;
  run.relics = ['red-pen', 'debtors-chain', 'toll-coin', 'glass-eye', 'ember-boots'];
  run.tonics = ['tonic-fire', 'tonic-clear'];
  const extra = ['kindled-blow', 'interest-due', 'second-mortgage', 'debt-collector', 'kindle-wall',
    'ledger-flurry', 'backdraft', 'settle-up', 'stoke', 'audit', 'reckless-loan', 'pyre-ward'];
  for (const id of extra) run.deck.push(makeInst(id, id === 'kindled-blow'));
  if (shot === 'map') {
    run.map = generateMap(state.rng, 2);
    run.map.at = { floor: 7, col: 1 };
    for (let f = 0; f <= 7; f++) for (const n of run.map.floors[f]) if (f < 7) n.done = f % 2 === 0;
    run.map.floors[7][1].done = true;
    state.screen = 'map';
    return;
  }
  if (shot === 'reward') {
    run.wins = 11;
    state.reward = {
      gold: 58,
      cards: [makeInst('foreclosure'), makeInst('second-mortgage'), makeInst('usurers-grin', true)],
      relic: 'usurers-scale', tonic: 'tonic-energy',
    };
    state.screen = 'reward';
    return;
  }
  const foes = shot === 'boss'
    ? [BOSSES[1]]
    : [ENEMIES.find((e) => e.id === 'brass-automaton'), ENEMIES.find((e) => e.id === 'ink-squid')];
  if (shot === 'boss') { run.act = 2; run.floor = 14; }
  state.battle = startBattle(run, foes, state.rng);
  const b = state.battle;
  b.turn = 3;
  b.debt = 2;
  b.energy = 3;
  b.heroBlock = 11;
  b.heroStr = 2;
  b.hand = ['interest-due', 'kindled-blow', 'kindle-wall', 'debt-collector', 'second-mortgage', 'settle-up']
    .map((id) => makeInst(id, id === 'kindled-blow'));
  b.enemies[0].hp = Math.round(b.enemies[0].maxHp * 0.68);
  b.enemies[0].burn = 4; b.enemies[0].vuln = 2;
  b.enemies[0].move = b.enemies[0].moves.find((m) => m.kind === 'attack');
  if (b.enemies[1]) {
    b.enemies[1].hp = Math.round(b.enemies[1].maxHp * 0.82);
    b.enemies[1].weak = 1;
    b.enemies[1].move = b.enemies[1].moves.find((m) => m.kind === 'attack' && m.hits > 1) || b.enemies[1].move;
  }
  b.log = 'You borrowed twice — <b>Kindle</b> cards now hit double. Settle Up before the bill lands.';
  state.screen = 'battle';
  state.banner = shot === 'boss' ? '👑 THE DROWNED BANK' : '';
}
