// Combat engine: energy, Debt, Kindle, Burn, intents. Pure state in, events out.
import { BASE_ENERGY, HAND_SIZE } from './config.js';
import { cardView } from './cards.js';

let uidCounter = 1;
export const makeInst = (id, up = false) => ({ id, up, uid: uidCounter++ });
const has = (run, relic) => run.relics.includes(relic);

export function startBattle(run, enemyDefs, rng) {
  const enemies = enemyDefs.map((def) => {
    const hp = rng.int(def.hp[0], def.hp[1]) + (run.act - 1) * 4;
    return { ...def, hp, maxHp: hp, block: 0, str: 0, weak: 0, vuln: 0, burn: 0,
      moveIdx: rng.int(0, def.moves.length - 1) };
  });
  for (const e of enemies) e.move = e.moves[e.moveIdx];
  const deck = run.deck.map((c) => makeInst(c.id, c.up));
  const innate = deck.filter((c) => cardView(c).innate);
  const rest = rng.shuffle(deck.filter((c) => !cardView(c).innate));
  const battle = {
    enemies, draw: rest, hand: [], discard: [], exhausted: [],
    energy: BASE_ENERGY, debt: 0, turn: 1, powers: [],
    heroBlock: has(run, 'brass-bell') ? 6 : 0,
    heroStr: has(run, 'iron-quill') ? 1 : 0,
    heroWeak: 0, heroVuln: 0, thorns: 0, regen: 0,
    playedThisTurn: 0, borrowPlayed: 0, log: '', over: false, won: false, goldEarned: 0,
  };
  if (has(run, 'glass-eye')) for (const e of enemies) e.vuln += 1;
  if (has(run, 'frost-ink')) for (const e of enemies) e.weak += 2;
  if (has(run, 'paper-crown')) battle.energy += 1;
  battle.hand.push(...innate);
  drawCards(run, battle, HAND_SIZE + (has(run, 'ember-boots') ? 1 : 0) - innate.length, rng);
  battle.log = enemyDefs[0].taunt || 'The ledger opens. <b>Play cards, then End Turn.</b>';
  return battle;
}
export function powerSum(battle, key) {
  return battle.powers.reduce((sum, p) => sum + (p.fx[key] || 0), 0);
}
export function drawCards(run, battle, n, rng) {
  for (let i = 0; i < n; i++) {
    if (!battle.draw.length) {
      if (!battle.discard.length) return;
      battle.draw = rng.shuffle(battle.discard);
      battle.discard = [];
    }
    if (battle.hand.length >= 10) return;
    battle.hand.push(battle.draw.pop());
  }
}
function float(battle, who, text, cls = '') {
  battle.floaters = battle.floaters || [];
  battle.floaters.push({ who, text, cls, id: Math.random() });
}
export function damageEnemy(run, battle, enemy, raw, events) {
  let dmg = Math.max(0, Math.round(raw));
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked; dmg -= blocked;
  enemy.hp -= dmg;
  float(battle, battle.enemies.indexOf(enemy), blocked && !dmg ? `🛡️ ${blocked}` : `-${dmg + blocked}`);
  events.push('hit');
  if (enemy.hp <= 0 && !enemy.dead) {
    enemy.dead = true;
    float(battle, battle.enemies.indexOf(enemy), '💀 SLAIN', 'info');
  }
  checkEnd(run, battle);
  return dmg + blocked;
}
export function damageHero(run, battle, raw, events) {
  let dmg = Math.max(0, Math.round(raw));
  const blocked = Math.min(battle.heroBlock, dmg);
  battle.heroBlock -= blocked; dmg -= blocked;
  run.hp -= dmg;
  float(battle, 'hero', blocked && !dmg ? `🛡️ ${blocked}` : `-${dmg + blocked}`);
  if (dmg > 0) events.push('hurt');
  if (run.hp <= 0) {
    if (has(run, 'phoenix-feather') && !run.featherUsed) {
      run.featherUsed = true;
      run.hp = Math.max(1, Math.round(run.maxHp * 0.4));
      float(battle, 'hero', '🪶 PHOENIX!', 'good');
      battle.log = 'The <b>Phoenix Feather</b> burns. You stand back up.';
    } else {
      run.hp = 0; battle.over = true; battle.won = false;
    }
  }
  return dmg;
}
function checkEnd(run, battle) {
  if (battle.enemies.every((e) => e.dead)) { battle.over = true; battle.won = true; }
}
function payDebt(run, battle, amount, events) {
  const paid = Math.min(battle.debt, amount);
  if (paid > 0) {
    battle.debt -= paid;
    float(battle, 'hero', `🧾 -${paid} Debt`, 'info');
    const strGain = powerSum(battle, 'powerStrOnPay') * paid;
    if (strGain) battle.heroStr += strGain;
    if (has(run, 'usurers-scale')) healHero(run, battle, 2 * paid);
    events.push('coin');
  }
  return paid;
}
export function healHero(run, battle, amount) {
  const healed = Math.min(run.maxHp - run.hp, amount);
  run.hp += healed;
  if (healed > 0 && battle) float(battle, 'hero', `+${healed} HP`, 'good');
  return healed;
}
export function cardCost(run, battle, inst) {
  const card = cardView(inst);
  if (has(run, 'silent-bell') && battle.playedThisTurn === 0) return 0;
  return card.cost;
}
export function playCard(run, battle, handIdx, targetIdx, rng) {
  const events = [];
  const inst = battle.hand[handIdx];
  if (!inst || battle.over) return events;
  const card = cardView(inst);
  const cost = cardCost(run, battle, inst);
  if (cost > battle.energy) return events;
  battle.energy -= cost;
  battle.hand.splice(handIdx, 1);
  battle.playedThisTurn += 1;
  const fx = card.fx;
  const inDebt = battle.debt > 0;
  const kindleMult = has(run, 'debtors-chain') ? 2 : 1;
  const borrowBoost = card.borrow ? powerSum(battle, 'powerBorrowBoost') : 0;
  if (card.borrow) {
    battle.debt += 1;
    battle.borrowPlayed += 1;
    float(battle, 'hero', '🧾 +1 Debt', 'info');
    events.push('borrow');
    if (has(run, 'red-pen') && battle.borrowPlayed === 1) drawCards(run, battle, 1, rng);
  }
  const targets = card.target === 'all'
    ? battle.enemies.filter((e) => !e.dead)
    : card.target === 'enemy' && battle.enemies[targetIdx] && !battle.enemies[targetIdx].dead
      ? [battle.enemies[targetIdx]] : [];
  if (fx.dmg) {
    let hits = fx.hits || 1;
    if (fx.kindleHits && inDebt) hits += fx.kindleHits;
    for (const enemy of targets) {
      for (let h = 0; h < hits && !enemy.dead; h++) {
        let dmg = fx.dmg + battle.heroStr + borrowBoost;
        if (fx.kindleDmg && inDebt) dmg += fx.kindleDmg * kindleMult;
        if (fx.dmgPerDebt) dmg += fx.dmgPerDebt * battle.debt;
        if (has(run, 'ledger-knife') && battle.debt > 0) dmg += 2;
        if (battle.heroWeak > 0) dmg = Math.floor(dmg * 0.75);
        if (enemy.vuln > 0) dmg = Math.floor(dmg * 1.5);
        const wasAlive = !enemy.dead;
        damageEnemy(run, battle, enemy, dmg, events);
        if (wasAlive && enemy.dead && fx.goldOnKill) {
          run.gold += fx.goldOnKill; battle.goldEarned += fx.goldOnKill;
          float(battle, 'hero', `+${fx.goldOnKill} 🪙`, 'good');
        }
      }
    }
  }
  for (const enemy of targets) {
    if (enemy.dead) continue;
    if (fx.vuln) { enemy.vuln += fx.vuln; float(battle, battle.enemies.indexOf(enemy), `🎯 +${fx.vuln} Vuln`, 'info'); }
    if (fx.weak) { enemy.weak += fx.weak; float(battle, battle.enemies.indexOf(enemy), `🌀 +${fx.weak} Weak`, 'info'); }
    if (fx.burn) { enemy.burn += fx.burn; float(battle, battle.enemies.indexOf(enemy), `🔥 +${fx.burn} Burn`, 'info'); }
  }
  if (fx.block || fx.kindleBlock || fx.blockPerDebt) {
    let block = (fx.block || 0) + borrowBoost;
    if (fx.kindleBlock && inDebt) block += fx.kindleBlock * kindleMult;
    battle.heroBlock += block;
    if (block) { float(battle, 'hero', `🛡️ +${block}`, 'good'); events.push('block'); }
  }
  if (fx.payDebt) {
    const paid = payDebt(run, battle, fx.payDebt, events);
    if (fx.blockPerDebt && paid) battle.heroBlock += fx.blockPerDebt * paid;
  }
  if (fx.energy) battle.energy += fx.energy;
  if (fx.energyPerDebt) battle.energy += Math.min(fx.energyPerDebt, battle.debt);
  if (fx.draw) drawCards(run, battle, fx.draw, rng);
  if (fx.str) { battle.heroStr += fx.str; float(battle, 'hero', `💪 +${fx.str} Str`, 'good'); }
  if (fx.thorns) battle.thorns += fx.thorns;
  if (fx.regen) battle.regen += fx.regen;
  if (fx.heal) { healHero(run, battle, fx.heal); events.push('heal'); }
  if (fx.gold) { run.gold += fx.gold; float(battle, 'hero', `+${fx.gold} 🪙`, 'good'); events.push('coin'); }
  if (fx.selfHp) damageHero(run, battle, fx.selfHp + battle.heroBlock, events); // blood price ignores block
  if (card.type === 'power') {
    battle.powers.push({ id: card.id, name: card.name, art: card.art, fx });
    float(battle, 'hero', `${card.art} ${card.name}`, 'info');
  } else if (card.exhaust) battle.exhausted.push(inst);
  else battle.discard.push(inst);
  events.push('card');
  battle.log = `You play <b>${card.name}</b>${card.borrow ? ' — the ledger notes <b>1 Debt</b>' : ''}.`;
  checkEnd(run, battle);
  return events;
}
export function useTonic(run, battle, tonicId, targetIdx, rng) {
  const events = ['card'];
  const idx = run.tonics.indexOf(tonicId);
  if (idx < 0 || battle.over) return events;
  run.tonics.splice(idx, 1);
  const alive = battle.enemies.filter((e) => !e.dead);
  if (tonicId === 'tonic-fire' && battle.enemies[targetIdx]) damageEnemy(run, battle, battle.enemies[targetIdx], 20, events);
  if (tonicId === 'tonic-block') battle.heroBlock += 15;
  if (tonicId === 'tonic-energy') battle.energy += 2;
  if (tonicId === 'tonic-draw') drawCards(run, battle, 3, rng);
  if (tonicId === 'tonic-heal') { healHero(run, battle, 15); events.push('heal'); }
  if (tonicId === 'tonic-strength') battle.heroStr += 3;
  if (tonicId === 'tonic-clear') payDebt(run, battle, 99, events);
  if (tonicId === 'tonic-burn') for (const e of alive) e.burn += 8;
  checkEnd(run, battle);
  return events;
}
export function endTurn(run, battle, rng) {
  const events = ['turn'];
  if (battle.over) return events;
  // hand: retain stays, the rest is discarded
  const kept = [];
  for (const inst of battle.hand) {
    if (cardView(inst).retain) kept.push(inst); else battle.discard.push(inst);
  }
  battle.hand = kept;
  // enemies act on the intent they showed
  for (const enemy of battle.enemies) {
    if (enemy.dead || battle.over) continue;
    if (enemy.burn > 0) {
      const tick = enemy.burn + (has(run, 'coal-locket') ? 1 : 0);
      enemy.burn = Math.max(0, enemy.burn - 1);
      float(battle, battle.enemies.indexOf(enemy), `🔥 -${tick}`);
      enemy.hp -= tick;
      if (enemy.hp <= 0) { enemy.dead = true; float(battle, battle.enemies.indexOf(enemy), '💀 BURNED', 'info'); }
      checkEnd(run, battle);
      if (enemy.dead || battle.over) continue;
    }
    enemy.block = 0;
    const move = enemy.move;
    if (move.kind === 'attack') {
      for (let h = 0; h < move.hits && !battle.over; h++) {
        let dmg = move.dmg + enemy.str;
        if (enemy.weak > 0) dmg = Math.floor(dmg * 0.75);
        if (battle.heroVuln > 0) dmg = Math.floor(dmg * 1.5);
        damageHero(run, battle, dmg, events);
        if (battle.thorns > 0 && !enemy.dead) damageEnemy(run, battle, enemy, battle.thorns, events);
      }
      battle.log = `<b>${enemy.name}</b> hits you.`;
    } else if (move.kind === 'defend') {
      enemy.block += move.block;
      float(battle, battle.enemies.indexOf(enemy), `🛡️ +${move.block}`, 'info');
    } else if (move.kind === 'buff') {
      enemy.str += move.str;
      float(battle, battle.enemies.indexOf(enemy), `💪 +${move.str} Str`, 'info');
    } else if (move.kind === 'debuff') {
      battle.heroWeak += move.weak || 0;
      battle.heroVuln += move.vuln || 0;
      float(battle, 'hero', '🌀 Weakened', 'info');
    }
    enemy.moveIdx = (enemy.moveIdx + 1) % enemy.moves.length;
    enemy.move = enemy.moves[enemy.moveIdx];
    if (enemy.weak > 0) enemy.weak -= 1;
    if (enemy.vuln > 0) enemy.vuln -= 1;
  }
  if (battle.over) return events;
  // new hero turn: the bill comes due
  battle.turn += 1;
  battle.playedThisTurn = 0;
  battle.heroBlock = 0;
  if (battle.heroWeak > 0) battle.heroWeak -= 1;
  if (battle.heroVuln > 0) battle.heroVuln -= 1;
  const billed = battle.debt;
  battle.debt = powerSum(battle, 'powerDebt');
  battle.energy = Math.max(0, BASE_ENERGY + powerSum(battle, 'powerEnergy') - billed);
  if (billed) battle.log = `The ledger collects: <b>-${billed} Energy</b> for yesterday’s Borrow cards.`;
  else battle.log = `Turn ${battle.turn}. The intents are showing — plan around them.`;
  const startBlock = powerSum(battle, 'powerBlock');
  if (startBlock) battle.heroBlock += startBlock;
  const startBurn = powerSum(battle, 'powerBurn');
  if (startBurn) for (const e of battle.enemies) if (!e.dead) e.burn += startBurn;
  const startStr = powerSum(battle, 'powerStr');
  if (startStr) battle.heroStr += startStr;
  const regen = battle.regen + powerSum(battle, 'powerRegen');
  if (regen) healHero(run, battle, regen);
  drawCards(run, battle, HAND_SIZE, rng);
  return events;
}
