// CINDER LEDGER — run flow: hero → map → rooms → creditor, three acts deep.
import { makeRng } from './random.js';
import { CARDS, HEROES, cardById } from './cards.js';
import { ENEMIES, ELITES, BOSSES } from './enemies.js';
import { RELICS, TONICS } from './relics.js';
import { EVENTS } from './events.js';
import { generateMap } from './map.js';
import { startBattle, playCard, endTurn, useTonic, makeInst, healHero } from './combat.js';
import * as view from './render.js';
import { sfx, setMuted } from './audio.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(location.search);
const seed = params.get('seed') || String(Math.floor(Math.random() * 1e9));
const state = {
  screen: 'title', seed, rng: makeRng(seed), run: null, battle: null,
  selected: null, pendingTonic: null, banner: '', muted: false,
  reward: null, shop: null, event: null, treasure: null,
  overlayTitle: '', overlayCards: [], nodeType: null,
};
const app = document.getElementById('app');
const status = document.getElementById('status');

export function newRun(heroId) {
  const hero = HEROES.find((h) => h.id === heroId);
  state.run = {
    heroId, hp: hero.hp, maxHp: hero.hp, gold: 99, act: 1, floor: 0, wins: 0,
    deck: hero.deck.map((id) => makeInst(id)), relics: [hero.relic],
    tonics: ['tonic-fire'], map: generateMap(state.rng, 1), featherUsed: false,
  };
  state.screen = 'map';
  state.banner = '';
}
function randomCardInst(rarityBias = 0) {
  const pool = CARDS.filter((c) => c.rarity !== 'starter');
  const rarity = state.rng.weighted([['common', 58], ['uncommon', 30 + rarityBias], ['rare', 12 + rarityBias]]);
  const choices = pool.filter((c) => c.rarity === rarity);
  return makeInst(state.rng.pick(choices).id);
}
function randomRelic() {
  const owned = new Set(state.run.relics);
  const pool = RELICS.filter((r) => !owned.has(r.id));
  return pool.length ? state.rng.pick(pool).id : null;
}
export function gainRelic(id) {
  if (!id || state.run.relics.includes(id)) return;
  state.run.relics.push(id);
  if (id === 'ember-heart') { state.run.maxHp += 12; state.run.hp += 12; }
  sfx.relic();
}
function encounterFor(type) {
  const run = state.run;
  if (type === 'boss') return [BOSSES[run.act - 1]];
  if (type === 'elite') {
    const elite = ELITES[run.act - 1];
    return run.act >= 2 && state.rng.chance(0.5)
      ? [elite, state.rng.pick(ENEMIES.filter((e) => e.act === run.act))] : [elite];
  }
  const pool = ENEMIES.filter((e) => e.act === run.act);
  const count = run.floor < 2 ? state.rng.int(1, 2) : state.rng.weighted([[1, 25], [2, 55], [3, 20]]);
  const picked = [];
  for (let i = 0; i < count; i++) picked.push(state.rng.pick(pool));
  return picked;
}
export function enterNode(floor, col) {
  const run = state.run;
  const node = run.map.floors[floor][col];
  run.map.at = { floor, col };
  run.floor = floor;
  state.nodeType = node.type;
  if (['battle', 'elite', 'boss'].includes(node.type)) {
    state.battle = startBattle(run, encounterFor(node.type), state.rng);
    state.screen = 'battle';
    state.banner = node.type === 'boss' ? '👑 THE CREDITOR' : node.type === 'elite' ? '👹 ELITE' : '';
    setTimeout(() => { state.banner = ''; render(); }, 1600);
  } else if (node.type === 'rest') state.screen = 'rest';
  else if (node.type === 'shop') { state.shop = makeShop(); state.screen = 'shop'; }
  else if (node.type === 'event') { state.event = state.rng.pick(EVENTS); state.screen = 'event'; }
  else if (node.type === 'treasure') {
    state.treasure = { relic: randomRelic(), gold: run.relics.includes('vault-key') ? 80 : state.rng.int(25, 50) };
    state.screen = 'treasure';
  }
}
function makeShop() {
  const price = (inst) => {
    const rarity = cardById[inst.id].rarity;
    return Math.round((rarity === 'rare' ? 150 : rarity === 'uncommon' ? 95 : 55) * state.rng.next() * 0.3
      + (rarity === 'rare' ? 130 : rarity === 'uncommon' ? 75 : 45));
  };
  const relic = randomRelic();
  return {
    cards: [randomCardInst(), randomCardInst(6), randomCardInst(14)].map((inst) => ({ inst, price: price(inst), sold: false })),
    relic: relic ? { id: relic, price: 165, sold: false } : null,
    tonics: [0, 1].map(() => ({ id: state.rng.pick(TONICS).id, price: 48, sold: false })),
    removed: false,
  };
}
function afterBattleWon() {
  const run = state.run;
  run.wins += 1;
  if (run.relics.includes('toll-coin')) run.gold += 25;
  if (run.relics.includes('hearth-stone')) healHero(run, null, 4);
  const gold = state.nodeType === 'boss' ? 120 : state.nodeType === 'elite'
    ? state.rng.int(45, 70) : state.rng.int(16, 32) + run.act * 4;
  run.gold += gold;
  const cards = [randomCardInst(state.nodeType === 'boss' ? 40 : 0), randomCardInst(4), randomCardInst(10)];
  const seen = new Set();
  for (const c of cards) { while (seen.has(c.id)) c.id = randomCardInst().id; seen.add(c.id); }
  state.reward = {
    gold, cards,
    relic: state.nodeType === 'elite' || state.nodeType === 'boss' ? randomRelic() : null,
    tonic: state.rng.chance(0.35) || (state.nodeType === 'elite' && run.relics.includes('ashen-flask'))
      ? state.rng.pick(TONICS).id : null,
  };
  if (state.reward.relic) gainRelic(state.reward.relic);
  if (state.reward.tonic && run.tonics.length < 3) run.tonics.push(state.reward.tonic);
  else state.reward.tonic = null;
  state.screen = 'reward';
  sfx.win();
}
export function advanceAfterRoom() {
  const run = state.run;
  const node = run.map.floors[run.map.at.floor][run.map.at.col];
  node.done = true;
  if (state.nodeType === 'boss') {
    if (run.act >= 3) { state.screen = 'victory'; sfx.win(); return; }
    run.act += 1;
    run.floor = 0;
    run.map = generateMap(state.rng, run.act);
    healHero(run, null, Math.round(run.maxHp * 0.25));
    state.banner = '';
  }
  state.screen = 'map';
}
function applyEventFx(fx) {
  const run = state.run;
  if (fx.payGold) run.gold -= fx.payGold;
  if (fx.gold) { run.gold += fx.gold; sfx.coin(); }
  if (fx.heal) { healHero(run, null, fx.heal); sfx.heal(); }
  if (fx.hurt) run.hp = Math.max(1, run.hp - fx.hurt);
  if (fx.maxHp) { run.maxHp = Math.max(10, run.maxHp + fx.maxHp); if (fx.maxHp > 0) run.hp += fx.maxHp; run.hp = Math.min(run.hp, run.maxHp); }
  if (fx.relic) gainRelic(randomRelic());
  if (fx.tonic) for (let i = 0; i < (fx.tonic === true ? 1 : fx.tonic); i++)
    if (run.tonics.length < 3) run.tonics.push(state.rng.pick(TONICS).id);
  if (fx.rareCard) run.deck.push(makeInst(state.rng.pick(CARDS.filter((c) => c.rarity === 'rare')).id));
  if (fx.uncommonCard) run.deck.push(makeInst(state.rng.pick(CARDS.filter((c) => c.rarity === 'uncommon')).id));
  if (fx.borrowCards) {
    const pool = CARDS.filter((c) => c.borrow && c.rarity !== 'starter');
    for (let i = 0; i < fx.borrowCards; i++) run.deck.push(makeInst(state.rng.pick(pool).id));
  }
  if (fx.upgradeRandom) for (let i = 0; i < (fx.upgradeRandom === true ? 1 : fx.upgradeRandom); i++) {
    const plain = run.deck.filter((c) => !c.up);
    if (plain.length) state.rng.pick(plain).up = true;
  }
  if (fx.removeRandom && run.deck.length > 5) run.deck.splice(state.rng.int(0, run.deck.length - 1), 1);
  if (fx.removeBorrow) {
    const idx = run.deck.findIndex((c) => cardById[c.id].borrow);
    if (idx >= 0) run.deck.splice(idx, 1);
  }
}
function playSounds(events) {
  for (const e of events) if (sfx[e]) sfx[e]();
}
function afterBattleAction() {
  state.selected = null;
  state.pendingTonic = null;
  render();
  if (state.battle && state.battle.over) {
    setTimeout(() => {
      if (state.battle.won) afterBattleWon();
      else { state.screen = 'gameover'; sfx.lose(); }
      render();
    }, 1100);
  } else {
    setTimeout(() => { if (state.battle) state.battle.floaters = []; render(); }, 1050);
  }
}
function tryPlayCard(idx) {
  const inst = state.battle.hand[idx];
  if (!inst) return;
  const card = cardById[inst.id];
  if (card.target === 'enemy' && state.battle.enemies.filter((e) => !e.dead).length > 1) {
    state.selected = state.selected === idx ? null : idx;
    sfx.card();
    render();
    return;
  }
  const target = state.battle.enemies.findIndex((e) => !e.dead);
  playSounds(playCard(state.run, state.battle, idx, target, state.rng));
  afterBattleAction();
}
const actions = {
  'pick-hero': (el) => { newRun(el.dataset.id); sfx.turn(); },
  'how': () => { state.screen = 'how'; },
  'back-title': () => { state.screen = 'title'; },
  'new-run': () => { state.screen = 'title'; state.run = null; state.battle = null; },
  'toggle-mute': () => { state.muted = !state.muted; setMuted(state.muted); },
  'enter-node': (el) => enterNode(Number(el.dataset.floor), Number(el.dataset.col)),
  'play-card': (el) => tryPlayCard(Number(el.dataset.idx)),
  'target-enemy': (el) => {
    const target = Number(el.dataset.idx);
    if (state.pendingTonic !== null) {
      playSounds(useTonic(state.run, state.battle, state.run.tonics[state.pendingTonic], target, state.rng));
      afterBattleAction();
    } else if (state.selected !== null) {
      playSounds(playCard(state.run, state.battle, state.selected, target, state.rng));
      afterBattleAction();
    }
  },
  'tonic': (el) => {
    const idx = Number(el.dataset.idx);
    const tonic = TONICS.find((t) => t.id === state.run.tonics[idx]);
    if (tonic.target === 'enemy' && state.battle.enemies.filter((e) => !e.dead).length > 1) {
      state.pendingTonic = idx; state.selected = null; render(); return;
    }
    const target = state.battle.enemies.findIndex((e) => !e.dead);
    playSounds(useTonic(state.run, state.battle, tonic.id, target, state.rng));
    afterBattleAction();
  },
  'end-turn': () => { playSounds(endTurn(state.run, state.battle, state.rng)); afterBattleAction(); },
  'view-deck': () => { state.overlayTitle = '🂠 Your deck'; state.overlayCards = state.run.deck; },
  'view-pile': (el) => {
    const pile = el.dataset.pile;
    state.overlayTitle = { draw: '🂠 Draw pile', discard: '🗑️ Discard pile', exhausted: '🔥 Exhausted' }[pile];
    state.overlayCards = state.battle[pile === 'draw' ? 'draw' : pile];
  },
  'close-overlay': () => { state.overlayCards = []; state.overlayTitle = ''; },
  'take-card': (el) => { state.run.deck.push(state.reward.cards[Number(el.dataset.idx)]); sfx.card(); advanceAfterRoom(); },
  'skip-card': () => advanceAfterRoom(),
  'buy-card': (el) => {
    const item = state.shop.cards[Number(el.dataset.idx)];
    if (state.run.gold >= item.price && !item.sold) {
      state.run.gold -= item.price; item.sold = true; state.run.deck.push(item.inst); sfx.coin();
    }
  },
  'buy-relic': () => {
    const item = state.shop.relic;
    if (item && state.run.gold >= item.price && !item.sold) {
      state.run.gold -= item.price; item.sold = true; gainRelic(item.id); sfx.coin();
    }
  },
  'buy-tonic': (el) => {
    const item = state.shop.tonics[Number(el.dataset.idx)];
    if (state.run.gold >= item.price && !item.sold && state.run.tonics.length < 3) {
      state.run.gold -= item.price; item.sold = true; state.run.tonics.push(item.id); sfx.coin();
    }
  },
  'shop-remove': () => {
    if (state.run.gold >= 75 && !state.shop.removed && state.run.deck.length > 5) {
      state.run.gold -= 75; state.shop.removed = true;
      state.run.deck.splice(state.rng.int(0, state.run.deck.length - 1), 1); sfx.coin();
    }
  },
  'leave-shop': () => advanceAfterRoom(),
  'rest-heal': () => { healHero(state.run, null, Math.round(state.run.maxHp * 0.3)); sfx.heal(); advanceAfterRoom(); },
  'forge-card': (el) => { state.run.deck[Number(el.dataset.idx)].up = true; sfx.relic(); advanceAfterRoom(); },
  'event-choice': (el) => { applyEventFx(state.event.choices[Number(el.dataset.idx)].fx); advanceAfterRoom(); },
  'take-treasure': () => {
    gainRelic(state.treasure.relic);
    state.run.gold += state.treasure.gold; sfx.coin();
    advanceAfterRoom();
  },
};
app.addEventListener('click', (event) => {
  const el = event.target.closest('[data-act]');
  if (!el || el.disabled) return;
  const action = actions[el.dataset.act];
  if (!action) return;
  action(el);
  render();
});
document.addEventListener('keydown', (event) => {
  if (state.screen !== 'battle' || !state.battle || state.battle.over) return;
  if (event.key === 'Escape') { state.selected = null; state.pendingTonic = null; render(); }
  else if (event.key.toLowerCase() === 'e') actions['end-turn'](), render();
  else {
    const idx = Number(event.key) - 1;
    if (idx >= 0 && idx < state.battle.hand.length) tryPlayCard(idx);
  }
});
function render() {
  const screens = {
    title: view.titleScreen, how: view.howScreen, map: view.mapScreen,
    battle: view.battleScreen, reward: view.rewardScreen, shop: view.shopScreen,
    rest: view.restScreen, event: view.eventScreen, treasure: view.treasureScreen,
    victory: view.endScreen, gameover: view.endScreen,
  };
  app.innerHTML = view.topBar(state) + screens[state.screen](state)
    + (state.overlayTitle ? view.deckOverlay(state) : '');
  status.textContent = `Cinder Ledger, ${state.screen} screen.`;
}
// drifting embers behind everything
const canvas = document.getElementById('embers');
const ctx2d = canvas.getContext('2d');
let embers = [];
function sizeCanvas() {
  canvas.width = innerWidth; canvas.height = innerHeight;
  embers = Array.from({ length: 70 }, () => ({
    x: Math.random() * canvas.width, y: Math.random() * canvas.height,
    r: 1 + Math.random() * 2.4, v: 0.25 + Math.random() * 0.8, sway: Math.random() * 6.28,
  }));
}
addEventListener('resize', sizeCanvas);
sizeCanvas();
(function tick(t) {
  ctx2d.clearRect(0, 0, canvas.width, canvas.height);
  for (const e of embers) {
    e.y -= e.v; e.x += Math.sin(t / 900 + e.sway) * 0.35;
    if (e.y < -6) { e.y = canvas.height + 6; e.x = Math.random() * canvas.width; }
    ctx2d.beginPath();
    ctx2d.fillStyle = 'rgba(255,150,70,0.55)';
    ctx2d.arc(e.x, e.y, e.r, 0, 6.29);
    ctx2d.fill();
  }
  requestAnimationFrame(tick);
})(0);
if (params.get('shot')) stageShot(state, params.get('shot'), { newRun, enterNode, makeInst });
render();
