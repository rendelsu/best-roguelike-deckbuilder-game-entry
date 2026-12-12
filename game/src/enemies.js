// 18 enemy kinds and 3 act bosses. Every move is telegraphed as an intent
// before it lands, so the hand you keep is a plan, not a guess.
const atk = (dmg, hits = 1) => ({ kind: 'attack', dmg, hits });
const def = (block) => ({ kind: 'defend', block });
const buf = (str) => ({ kind: 'buff', str });
const deb = (weak = 0, vuln = 0) => ({ kind: 'debuff', weak, vuln });
export const ENEMIES = [
  // Act I — the Tollhouse
  { id:'toll-rat', name:'Toll Rat', face:'🐀', act:1, hp:[26,32], moves:[atk(6),atk(4,2),def(6)] },
  { id:'soot-imp', name:'Soot Imp', face:'👺', act:1, hp:[24,30], moves:[atk(7),deb(1),atk(5,2)] },
  { id:'gate-hound', name:'Gate Hound', face:'🐺', act:1, hp:[34,42], moves:[atk(9),atk(9),buf(2)] },
  { id:'ledger-moth', name:'Ledger Moth', face:'🦋', act:1, hp:[22,28], moves:[deb(0,1),atk(6),atk(3,3)] },
  { id:'coal-golem', name:'Coal Golem', face:'🗿', act:1, hp:[48,58], moves:[def(10),atk(12),atk(8),def(8)] },
  { id:'toll-wraith', name:'Toll Wraith', face:'👻', act:1, hp:[36,44], moves:[atk(8),deb(2),atk(11)] },
  // Act II — the Counting-House
  { id:'drowned-clerk', name:'Drowned Clerk', face:'🧟', act:2, hp:[46,56], moves:[atk(11),def(12),atk(6,2)] },
  { id:'ink-squid', name:'Ink Squid', face:'🦑', act:2, hp:[42,50], moves:[deb(2),atk(9),atk(5,3)] },
  { id:'vault-spider', name:'Vault Spider', face:'🕷️', act:2, hp:[40,48], moves:[atk(7,2),deb(0,2),atk(13)] },
  { id:'brass-automaton', name:'Brass Automaton', face:'🤖', act:2, hp:[62,74], moves:[def(14),atk(15),buf(3),atk(10,2)] },
  { id:'paper-ghost', name:'Paper Ghost', face:'📜', act:2, hp:[44,52], moves:[atk(12),atk(12),deb(1,1)] },
  { id:'interest-eel', name:'Interest Eel', face:'🐍', act:2, hp:[50,60], moves:[atk(8,2),buf(2),atk(16)] },
  // Act III — the Vault
  { id:'ember-knight', name:'Ember Knight', face:'♞', act:3, hp:[78,92], moves:[atk(16),def(16),atk(9,2),buf(3)] },
  { id:'cinder-dragon', name:'Cinder Whelp', face:'🐉', act:3, hp:[70,84], moves:[atk(10,2),deb(0,2),atk(20)] },
  { id:'vault-warden', name:'Vault Warden', face:'🛡️', act:3, hp:[96,112], moves:[def(20),atk(18),atk(12,2)] },
  { id:'debt-devil', name:'Debt Devil', face:'😈', act:3, hp:[72,86], moves:[deb(2,1),atk(14),atk(7,3),buf(3)] },
  { id:'ash-phoenix', name:'Ash Phoenix', face:'🦅', act:3, hp:[66,78], moves:[atk(13),atk(13),def(14),atk(22)] },
  { id:'final-auditor', name:'The Other Auditor', face:'🎭', act:3, hp:[84,98], moves:[atk(9,2),deb(2,2),atk(19),def(15)] },
];
export const ELITES = [
  { id:'elite-ogre', name:'Toll Ogre', face:'👹', act:1, hp:[86,96], moves:[atk(14),atk(8,2),buf(3),atk(17)] },
  { id:'elite-kraken', name:'Counting Kraken', face:'🐙', act:2, hp:[118,132], moves:[atk(9,3),deb(2),atk(20),def(16)] },
  { id:'elite-reaper', name:'Ledger Reaper', face:'💀', act:3, hp:[150,168], moves:[atk(22),deb(0,2),atk(12,2),buf(4)] },
];
export const BOSSES = [
  { id:'boss-tollmaster', name:'The Tollmaster', face:'👑', act:1, hp:[128,128],
    moves:[atk(13),def(14),atk(7,3),buf(3),atk(19)], taunt:'“No coin? Then pay in years.”' },
  { id:'boss-drowned-bank', name:'The Drowned Bank', face:'🏦', act:2, hp:[188,188],
    moves:[atk(16),deb(2,1),atk(9,3),def(20),atk(25)], taunt:'“Your account is… underwater.”' },
  { id:'boss-ember-creditor', name:'The Ember Creditor', face:'🔥', act:3, hp:[262,262],
    moves:[atk(20),atk(11,3),deb(2,2),buf(4),atk(30),def(24)], taunt:'“Every Borrow card. I kept the receipts.”' },
];
export function intentText(move, enemy) {
  const str = enemy.str || 0;
  if (move.kind === 'attack') {
    const each = move.dmg + str;
    return move.hits > 1 ? `⚔️ ${each}×${move.hits}` : `⚔️ ${each}`;
  }
  if (move.kind === 'defend') return `🛡️ Block ${move.block}`;
  if (move.kind === 'buff') return `💪 +${move.str} Strength`;
  const parts = [];
  if (move.weak) parts.push(`${move.weak} Weak`);
  if (move.vuln) parts.push(`${move.vuln} Vulnerable`);
  return `🌀 ${parts.join(', ')}`;
}
export function intentClass(move) {
  return move.kind === 'attack' ? '' : move.kind === 'buff' ? 'buff' : 'calm';
}
