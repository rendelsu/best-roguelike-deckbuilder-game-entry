// 18 relics and 8 tonics. Relic hooks are read in combat.js by id.
export const RELICS = [
  { id:'brass-bell', name:'Brass Bell', icon:'🔔', text:'Start each battle with 6 Block.' },
  { id:'coal-locket', name:'Coal Locket', icon:'🖤', text:'Your Burn ticks for +1 damage.' },
  { id:'red-pen', name:'Red Pen', icon:'🖊️', text:'The first Borrow card each battle draws 1.' },
  { id:'toll-coin', name:'Toll Coin', icon:'🪙', text:'Gain 25 gold after every battle.' },
  { id:'ember-boots', name:'Ember Boots', icon:'🥾', text:'Draw 1 extra card on turn 1.' },
  { id:'iron-quill', name:'Iron Quill', icon:'🪶', text:'Start each battle with 1 Strength.' },
  { id:'glass-eye', name:'Glass Eye', icon:'👁️', text:'Enemies start each battle with 1 Vulnerable.' },
  { id:'debtors-chain', name:'Debtor’s Chain', icon:'⛓️', text:'Kindle bonuses are doubled.' },
  { id:'hearth-stone', name:'Hearth Stone', icon:'🪨', text:'Heal 4 HP after every battle.' },
  { id:'paper-crown', name:'Paper Crown', icon:'👑', text:'+1 Energy on turn 1 of each battle.' },
  { id:'ashen-flask', name:'Ashen Flask', icon:'🧪', text:'Gain a random tonic after every elite.' },
  { id:'vault-key', name:'Vault Key', icon:'🗝️', text:'Strongboxes hold a relic AND 80 gold.' },
  { id:'usurers-scale', name:'Usurer’s Scale', icon:'⚖️', text:'Paying Debt also heals 2 HP.' },
  { id:'ember-heart', name:'Ember Heart', icon:'❤️‍🔥', text:'+12 Max HP. Heal 12 now.' },
  { id:'silent-bell', name:'Silent Bell', icon:'🔕', text:'The first card you play each turn costs 0.' },
  { id:'ledger-knife', name:'Ledger Knife', icon:'🔪', text:'Attacks deal +2 damage while you owe Debt.' },
  { id:'frost-ink', name:'Frost Ink', icon:'🧊', text:'Start each battle: all enemies gain 2 Weak.' },
  { id:'phoenix-feather', name:'Phoenix Feather', icon:'🪶', text:'Once per run, revive at 40% HP instead of dying.' },
];
export const relicById = Object.fromEntries(RELICS.map((r) => [r.id, r]));
export const TONICS = [
  { id:'tonic-fire', name:'Fire Tonic', icon:'🧪', text:'Deal 20 damage to an enemy.', target:'enemy' },
  { id:'tonic-block', name:'Stone Tonic', icon:'🍶', text:'Gain 15 Block.', target:'self' },
  { id:'tonic-energy', name:'Spark Tonic', icon:'⚗️', text:'Gain 2 Energy.', target:'self' },
  { id:'tonic-draw', name:'Swift Tonic', icon:'🫙', text:'Draw 3 cards.', target:'self' },
  { id:'tonic-heal', name:'Hearth Tonic', icon:'🍯', text:'Heal 15 HP.', target:'self' },
  { id:'tonic-strength', name:'Iron Tonic', icon:'🥤', text:'Gain 3 Strength.', target:'self' },
  { id:'tonic-clear', name:'Clean Slate', icon:'🧴', text:'Pay off ALL Debt.', target:'self' },
  { id:'tonic-burn', name:'Cinder Tonic', icon:'🌋', text:'Apply 8 Burn to ALL enemies.', target:'all' },
];
export const tonicById = Object.fromEntries(TONICS.map((t) => [t.id, t]));
