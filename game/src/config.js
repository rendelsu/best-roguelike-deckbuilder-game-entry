// CINDER LEDGER — the shape of a run: three acts, one ledger of debt.
export const ACTS = [
  { name: 'Act I — The Ashen Tollhouse', short: 'Ashen Tollhouse', hue: '#ff8a3c' },
  { name: 'Act II — The Drowned Counting-House', short: 'Drowned Counting-House', hue: '#4fd1c5' },
  { name: 'Act III — The Vault of Embers', short: 'Vault of Embers', hue: '#b388ff' },
];
export const FLOORS_PER_ACT = 15;
export const HAND_SIZE = 5;
export const BASE_ENERGY = 3;
export const KEYWORDS = {
  borrow: 'Borrow — free now; each Borrow card adds 1 Debt, and Debt is subtracted from next turn’s Energy.',
  kindle: 'Kindle — stronger while you owe Debt.',
  exhaust: 'Exhaust — removed for the rest of this battle.',
  retain: 'Retain — stays in your hand at end of turn.',
  innate: 'Innate — always in your opening hand.',
};
export const NODE_INFO = {
  battle: { icon: '⚔️', label: 'Battle' },
  elite: { icon: '👹', label: 'Elite — a relic if you win' },
  rest: { icon: '🔥', label: 'Hearth — heal or forge a card' },
  shop: { icon: '🪙', label: 'Peddler — cards, relics, tonics' },
  event: { icon: '❓', label: 'A strange ledger page' },
  treasure: { icon: '🎁', label: 'A sealed strongbox' },
  boss: { icon: '👑', label: 'The act’s creditor' },
};
