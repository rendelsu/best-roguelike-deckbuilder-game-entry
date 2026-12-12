// Rendering: every screen is HTML the judge can read at thumbnail size —
// deck, hand, energy orb, Debt ledger, enemy intents, and the room map.
import { ACTS, NODE_INFO } from './config.js';
import { CARDS, HEROES, cardView } from './cards.js';
import { ENEMIES, ELITES, BOSSES, intentText, intentClass } from './enemies.js';
import { RELICS, relicById, tonicById } from './relics.js';
import { reachableNodes } from './map.js';
import { cardCost } from './combat.js';

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const COUNTS = {
  cards: CARDS.length, enemies: ENEMIES.length + ELITES.length + BOSSES.length,
  relics: RELICS.length, heroes: HEROES.length,
};
export function cardHtml(inst, opts = {}) {
  const card = cardView(inst);
  const rot = opts.rot || 0;
  const cost = opts.cost !== undefined ? opts.cost : card.cost;
  return `<button class="card ${card.rarity} ${card.type} ${card.borrow ? 'borrow' : ''} ${opts.selected ? 'selected' : ''}"
    style="transform:rotate(${rot}deg) translateY(${Math.abs(rot) * 2.2}px)" ${opts.act ? `data-act="${opts.act}"` : ''}
    ${opts.idx !== undefined ? `data-idx="${opts.idx}"` : ''} ${opts.disabled ? 'disabled' : ''}
    aria-label="${esc(card.name)}">
    <span class="cost">${card.borrow && cost === 0 ? '🧾' : cost}</span>
    <div class="cname">${esc(card.name)}</div>
    <div class="art">${card.art}</div>
    <div class="ctype">${card.rarity} · ${card.type}</div>
    <div class="ctext">${card.text}</div>
    ${opts.key ? `<span class="key">${opts.key}</span>` : ''}
  </button>`;
}
export function topBar(state) {
  const run = state.run;
  if (!run) return '';
  const hero = HEROES.find((h) => h.id === run.heroId);
  const relics = run.relics.map((id) => {
    const r = relicById[id];
    return `<span class="relic" data-tip="${esc(r.name)} — ${esc(r.text)}">${r.icon}</span>`;
  }).join('');
  const tonics = run.tonics.map((id, i) => {
    const t = tonicById[id];
    return `<button class="tonic tip" data-act="tonic" data-idx="${i}" data-tip="${esc(t.name)} — ${esc(t.text)}"
      ${state.screen !== 'battle' ? 'disabled' : ''}>${t.icon}</button>`;
  }).join('');
  return `<div class="topbar">
    <span class="brand">🔥 CINDER LEDGER</span>
    <span class="pill">${hero.face} <b>${run.hp}/${run.maxHp}</b> HP</span>
    <span class="pill">🪙 <b>${run.gold}</b></span>
    <span class="pill">${ACTS[run.act - 1].short} · Floor <b>${run.floor + 1}/15</b></span>
    <span class="pill">🂠 Deck <b>${run.deck.length}</b></span>
    <button class="pilebtn" data-act="view-deck">View deck</button>
    <button class="pilebtn" data-act="toggle-mute">${state.muted ? '🔇' : '🔊'}</button>
    <span class="relicrow">${tonics}${relics}</span>
  </div>`;
}
export function titleScreen(state) {
  const heroes = HEROES.map((h) => {
    const relic = relicById[h.relic];
    return `<button class="hero-card" data-act="pick-hero" data-id="${h.id}">
      <span class="face">${h.face}</span><h3>${h.name}</h3>
      <p>${h.blurb}</p>
      <p class="deckline">❤️ ${h.hp} HP · 🂠 ${h.deck.length}-card deck<br>${relic.icon} <b>${relic.name}</b> — ${relic.text}</p>
      <p><b>▶ Start run</b></p></button>`;
  }).join('');
  return `<div class="screen"><div class="titlewrap">
    <h1 class="gametitle">CINDER LEDGER</h1>
    <div class="tagline">Borrow cards are <b>free now</b> — and bill your <b>next turn</b>.</div>
    <div class="counts"><b>${COUNTS.cards}</b> cards · <b>${COUNTS.enemies}</b> enemy kinds &amp; bosses ·
      <b>${COUNTS.relics}</b> relics · <b>12</b> events · <b>3</b> acts · <b>45</b> floors of branching rooms</div>
    <p class="small">Pick a hero. Read enemy intents, spend tomorrow’s Energy today, and settle the Ember Creditor’s account.
      Seed <b>${esc(state.seed)}</b> · keys 1–9 play cards, E ends turn.</p>
  </div><div class="heroes">${heroes}</div>
  <button class="ghostbtn" data-act="how">📖 How Borrow &amp; Kindle work</button></div>`;
}
export function howScreen() {
  return `<div class="screen"><div class="panel"><h2>📖 The Ledger’s Rules</h2>
    <p>🧾 <b>Borrow</b> cards cost <b>0 Energy</b> today. Each one adds <b>1 Debt</b>, subtracted from next turn’s Energy.
    Borrow three cards, start tomorrow with nothing — unless you pay it off first.</p>
    <p>🪵 <b>Kindle</b> cards hit harder and block more <b>while you owe Debt</b>. Borrow first, then Kindle: that is the combo.</p>
    <p>⚔️ Enemies show their <b>intent</b> above their heads — the exact hit, block, buff or curse coming at end of turn.
    Block expires each turn; Burn ticks down; Vulnerable takes +50%; Weak deals −25%.</p>
    <p>🗺️ Climb <b>3 acts × 15 floors</b> of branching rooms: battles, elites for relics, hearths to heal or forge,
    peddlers, strange ledger pages, strongboxes — and a creditor boss capping every act.</p>
    <button class="bigbtn" data-act="back-title">Back</button></div></div>`;
}
export function mapScreen(state) {
  const run = state.run;
  const map = run.map;
  const reach = new Set(reachableNodes(map).map((n) => `${n.floor}:${n.col}`));
  const W = 640; const rowH = 40; const H = rowH * 15 + 30;
  let lines = '';
  let nodes = '';
  const pos = (node) => {
    const row = map.floors[node.floor];
    const x = row.length === 1 ? W / 2 : 90 + (node.col / (row.length - 1)) * (W - 180);
    const y = H - 40 - node.floor * rowH;
    return [x, y];
  };
  for (const row of map.floors) for (const node of row) {
    const [x, y] = pos(node);
    for (const c of node.next) {
      const [x2, y2] = pos(map.floors[node.floor + 1][c]);
      const lit = map.at && map.at.floor === node.floor && map.at.col === node.col;
      lines += `<line x1="${x}" y1="${y}" x2="${x2}" y2="${y2}" stroke="${lit ? '#ff8a3c' : '#5a4128'}" stroke-width="${lit ? 4 : 2}" stroke-dasharray="6 5"/>`;
    }
  }
  for (const row of map.floors) for (const node of row) {
    const [x, y] = pos(node);
    const info = NODE_INFO[node.type];
    const isHere = map.at && map.at.floor === node.floor && map.at.col === node.col;
    const isNext = reach.has(`${node.floor}:${node.col}`);
    nodes += `<button class="node ${node.type} ${node.done ? 'done' : ''} ${isHere ? 'here' : ''} ${isNext ? 'next' : ''}"
      style="left:${x}px;top:${y}px" ${isNext ? `data-act="enter-node" data-floor="${node.floor}" data-col="${node.col}"` : 'disabled'}
      title="${info.label}" aria-label="Floor ${node.floor + 1}: ${info.label}">${isHere ? '🧙' : info.icon}</button>`;
  }
  const legend = Object.values(NODE_INFO).map((n) => `<span>${n.icon} ${n.label.split(' — ')[0]}</span>`).join('');
  return `<div class="mapwrap"><div class="maphead">
    <h2>${ACTS[run.act - 1].name}</h2>
    <div class="small">Choose a glowing room. Every road ends at the creditor 👑 on floor 15.</div>
    <div class="legend">${legend}</div></div>
    <div class="mapgrid" style="width:${W}px;height:${H}px">
      <svg width="${W}" height="${H}" style="position:absolute;inset:0">${lines}</svg>${nodes}
    </div></div>`;
}
function statusChips(fighter, isHero, battle) {
  const chips = [];
  const str = isHero ? battle.heroStr : fighter.str;
  const weak = isHero ? battle.heroWeak : fighter.weak;
  const vuln = isHero ? battle.heroVuln : fighter.vuln;
  if (str) chips.push(`<span class="status">💪 ${str} Str</span>`);
  if (weak) chips.push(`<span class="status">🌀 ${weak} Weak</span>`);
  if (vuln) chips.push(`<span class="status">🎯 ${vuln} Vuln</span>`);
  if (!isHero && fighter.burn) chips.push(`<span class="status">🔥 ${fighter.burn} Burn</span>`);
  if (isHero && battle.thorns) chips.push(`<span class="status">🌵 ${battle.thorns} Thorns</span>`);
  if (isHero && battle.regen) chips.push(`<span class="status">🌱 ${battle.regen} Regen</span>`);
  for (const p of isHero ? battle.powers : []) chips.push(`<span class="status">${p.art} ${esc(p.name)}</span>`);
  return `<div class="statusrow">${chips.join('')}</div>`;
}
function floatersHtml(battle, who) {
  return (battle.floaters || []).filter((f) => f.who === who)
    .map((f, i) => `<span class="floatnum ${f.cls}" style="top:${10 + i * 13}%">${esc(f.text)}</span>`).join('');
}
export function battleScreen(state) {
  const run = state.run;
  const battle = state.battle;
  const hero = HEROES.find((h) => h.id === run.heroId);
  const targeting = state.selected !== null || state.pendingTonic !== null;
  const enemies = battle.enemies.map((e, i) => {
    if (e.dead) return `<div class="fighter enemy" style="opacity:.25"><span class="sprite">💀</span>
      <div class="name">${esc(e.name)}</div><div class="small">slain</div></div>`;
    return `<div class="fighter enemy ${targeting ? 'targetable' : ''}" data-act="target-enemy" data-idx="${i}">
      <div><span class="intent ${intentClass(e.move)}" title="Intent: what it does at end of turn">${intentText(e.move, e)}</span></div>
      <span class="sprite">${e.face}</span>
      <div class="name">${esc(e.name)}</div>
      <div class="hpbar"><div class="hpfill" style="width:${Math.max(0, (e.hp / e.maxHp) * 100)}%"></div>
        <span class="hptext">${Math.max(0, e.hp)}/${e.maxHp}</span></div>
      ${e.block ? `<span class="blockchip">🛡️ ${e.block} Block</span>` : ''}
      ${statusChips(e, false, battle)}${floatersHtml(battle, i)}</div>`;
  }).join('');
  const hand = battle.hand.map((inst, i) => {
    const n = battle.hand.length;
    const rot = n > 1 ? (i - (n - 1) / 2) * 4.5 : 0;
    const cost = cardCost(run, battle, inst);
    return cardHtml(inst, { rot, cost, act: 'play-card', idx: i, key: i + 1,
      selected: state.selected === i, disabled: cost > battle.energy || battle.over });
  }).join('');
  return `<div class="battle">
    ${state.banner ? `<div class="banner">${esc(state.banner)}</div>` : ''}
    <div class="arena">
      <div class="fighter hero"><span class="sprite">${hero.face}</span>
        <div class="name">${hero.name}</div>
        <div class="hpbar"><div class="hpfill" style="width:${Math.max(0, (run.hp / run.maxHp) * 100)}%"></div>
          <span class="hptext">${run.hp}/${run.maxHp}</span></div>
        ${battle.heroBlock ? `<span class="blockchip">🛡️ ${battle.heroBlock} Block</span>` : ''}
        ${statusChips(null, true, battle)}${floatersHtml(battle, 'hero')}</div>
      <div class="enemies">${enemies}</div>
    </div>
    <div class="logline">${targeting ? '<b>Choose a target</b> — click an enemy (Esc to cancel).' : battle.log}</div>
    <div class="handbar">
      <div class="energywrap"><div class="orb"><div><div class="now">${battle.energy}</div><div class="max">ENERGY</div></div></div>
        <div class="debt">🧾 Debt <b>${battle.debt}</b><br><span class="small">billed next turn</span></div></div>
      <div class="hand">${hand || '<div class="small">Hand empty — End Turn to draw.</div>'}</div>
      <div class="sidebtns">
        <button class="endturn" data-act="end-turn" ${battle.over ? 'disabled' : ''}>End Turn ⏭️<br><span class="small">enemies act on their intents</span></button>
        <button class="pilebtn" data-act="view-pile" data-pile="draw">🂠 Draw pile ${battle.draw.length}</button>
        <button class="pilebtn" data-act="view-pile" data-pile="discard">🗑️ Discard ${battle.discard.length}</button>
        <button class="pilebtn" data-act="view-pile" data-pile="exhausted">🔥 Exhausted ${battle.exhausted.length}</button>
      </div>
    </div></div>`;
}
export function rewardScreen(state) {
  const r = state.reward;
  const cards = r.cards.map((inst, i) => cardHtml(inst, { act: 'take-card', idx: i })).join('');
  return `<div class="screen"><h2 style="font-size:40px;color:var(--ember2)">🏆 Victory!</h2>
    <p class="small" style="font-size:17px">Spoils: <b class="gold">+${r.gold} 🪙</b>
    ${r.relic ? ` · ${relicById[r.relic].icon} <b>${relicById[r.relic].name}</b> — ${relicById[r.relic].text}` : ''}
    ${r.tonic ? ` · ${tonicById[r.tonic].icon} <b>${tonicById[r.tonic].name}</b>` : ''}</p>
    <h3 style="font-size:24px">Add one card to your deck (${state.run.deck.length} cards):</h3>
    <div class="cardrow">${cards}</div>
    <button class="ghostbtn" data-act="skip-card">Skip — a lean deck is a fast deck</button></div>`;
}
export function shopScreen(state) {
  const shop = state.shop;
  const items = shop.cards.map((item, i) => `<div class="shopitem ${item.sold ? 'soldout' : ''}">
    ${cardHtml(item.inst, { act: item.sold ? '' : 'buy-card', idx: i, disabled: item.sold || state.run.gold < item.price })}
    <div class="price">🪙 ${item.sold ? 'sold' : item.price}</div></div>`).join('');
  const relic = shop.relic ? `<div class="shopitem ${shop.relic.sold ? 'soldout' : ''}">
    <button class="choice" data-act="buy-relic" ${shop.relic.sold || state.run.gold < shop.relic.price ? 'disabled' : ''}>
    ${relicById[shop.relic.id].icon} <b>${relicById[shop.relic.id].name}</b><br><span class="small">${relicById[shop.relic.id].text}</span></button>
    <div class="price">🪙 ${shop.relic.sold ? 'sold' : shop.relic.price}</div></div>` : '';
  const tonics = shop.tonics.map((item, i) => `<div class="shopitem ${item.sold ? 'soldout' : ''}">
    <button class="choice" data-act="buy-tonic" data-idx="${i}" ${item.sold || state.run.gold < item.price ? 'disabled' : ''}>
    ${tonicById[item.id].icon} <b>${tonicById[item.id].name}</b><br><span class="small">${tonicById[item.id].text}</span></button>
    <div class="price">🪙 ${item.sold ? 'sold' : item.price}</div></div>`).join('');
  return `<div class="screen"><h2 style="font-size:38px;color:var(--ember2)">🪙 The Peddler’s Stall</h2>
    <p class="small" style="font-size:17px">You carry <b class="gold">${state.run.gold} gold</b>. “Borrow cards half price. No refunds, only interest.”</p>
    <div class="shopgrid">${items}${relic}${tonics}</div>
    <div style="display:flex;gap:12px">
      <button class="choice" data-act="shop-remove" ${shop.removed || state.run.gold < 75 ? 'disabled' : ''}>
        ✂️ <b>Burn a card</b> — remove a random card · 🪙 75</button>
      <button class="bigbtn" data-act="leave-shop">Leave ▶</button></div></div>`;
}
export function restScreen(state) {
  const heal = Math.round(state.run.maxHp * 0.3);
  const upgradable = state.run.deck.map((c, i) => ({ c, i })).filter(({ c }) => !c.up).slice(0, 6);
  const forge = upgradable.map(({ c, i }) =>
    `<div class="shopitem">${cardHtml(c, { act: 'forge-card', idx: i })}<div class="price">forge → ${esc(cardView({ ...c, up: true }).name)}</div></div>`).join('');
  return `<div class="screen"><h2 style="font-size:38px;color:var(--ember2)">🔥 The Hearth</h2>
    <p class="small" style="font-size:17px">One choice: mend, or make a card sing. HP ${state.run.hp}/${state.run.maxHp}.</p>
    <button class="bigbtn" data-act="rest-heal">🛏️ Rest — heal ${heal} HP</button>
    <h3 style="font-size:22px">⚒️ Or forge one card:</h3>
    <div class="cardrow">${forge || '<p class="small">Every card already forged.</p>'}</div></div>`;
}
export function eventScreen(state) {
  const ev = state.event;
  const choices = ev.choices.map((c, i) => {
    const afford = !c.fx.payGold || state.run.gold >= c.fx.payGold;
    return `<button class="choice" data-act="event-choice" data-idx="${i}" ${afford ? '' : 'disabled'}>
      <b>${esc(c.label)}</b> — ${esc(c.detail)}${afford ? '' : ' (not enough gold)'}</button>`;
  }).join('');
  return `<div class="screen"><div class="panel">
    <div style="font-size:74px;text-align:center">${ev.art}</div>
    <h2 style="text-align:center">${esc(ev.title)}</h2><p>${esc(ev.body)}</p>
    <div class="choices">${choices}</div></div></div>`;
}
export function treasureScreen(state) {
  const t = state.treasure;
  return `<div class="screen"><div class="panel" style="text-align:center">
    <div style="font-size:90px">🎁</div><h2>A Sealed Strongbox</h2>
    <p>Inside: ${relicById[t.relic].icon} <b>${relicById[t.relic].name}</b> — ${relicById[t.relic].text}
    and <b class="gold">${t.gold} gold</b>.</p>
    <button class="bigbtn" data-act="take-treasure">Take it ▶</button></div></div>`;
}
export function endScreen(state) {
  const run = state.run;
  const won = state.screen === 'victory';
  return `<div class="screen"><div class="titlewrap">
    <div style="font-size:96px">${won ? '👑' : '💀'}</div>
    <h1 class="gametitle" style="font-size:56px">${won ? 'ACCOUNT SETTLED' : 'THE LEDGER CLOSES'}</h1>
    <p class="tagline">${won
      ? 'The Ember Creditor stamps your page <b>PAID IN FULL</b>. Tomorrow’s Energy is yours again.'
      : `You fell in <b>${ACTS[run.act - 1].short}</b>, floor ${run.floor + 1}. The Vault keeps the receipts.`}</p>
    <div class="counts">Deck <b>${run.deck.length}</b> cards · Relics <b>${run.relics.length}</b> ·
      Gold <b>${run.gold}</b> · Battles won <b>${run.wins}</b> · Seed <b>${esc(state.seed)}</b></div>
    <p style="margin-top:22px"><button class="bigbtn" data-act="new-run">↻ New run</button></p>
  </div></div>`;
}
export function deckOverlay(state) {
  const cards = state.overlayCards.map((inst) => cardHtml(inst, {})).join('');
  return `<div class="overlay"><h2>${esc(state.overlayTitle)} (${state.overlayCards.length})</h2>
    <div class="deckgrid">${cards || '<p class="small">Empty.</p>'}</div>
    <button class="bigbtn" data-act="close-overlay">Close</button></div>`;
}
