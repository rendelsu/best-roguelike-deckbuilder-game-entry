// 12 ledger-page events. fx keys are applied in main.js applyEventFx().
export const EVENTS = [
  { id:'weeping-statue', title:'The Weeping Statue', art:'🗿',
    body:'A toll-collector carved in salt weeps into a basin. The water smells of rain and old coins.',
    choices:[
      { label:'Drink deep', detail:'Heal 18 HP.', fx:{heal:18} },
      { label:'Search the basin', detail:'Gain 70 gold, lose 6 HP to the salt.', fx:{gold:70,hurt:6} },
      { label:'Leave an offering', detail:'Pay 40 gold. Gain a random relic.', fx:{payGold:40,relic:true} }] },
  { id:'burning-library', title:'The Burning Library', art:'📚',
    body:'Every book here is a debt someone owed. The fire is patient. It can wait for you to read one.',
    choices:[
      { label:'Read a burning page', detail:'Add a random rare card to your deck.', fx:{rareCard:true} },
      { label:'Warm your hands', detail:'Upgrade a random card.', fx:{upgradeRandom:true} },
      { label:'Run', detail:'Nothing happens. The fire sighs.', fx:{} }] },
  { id:'toll-ghost', title:'The Toll Ghost', art:'👻',
    body:'“One coin for the bridge,” says a voice with no mouth. “Or one memory. I am not picky.”',
    choices:[
      { label:'Pay the coin', detail:'Pay 50 gold. Gain 8 Max HP.', fx:{payGold:50,maxHp:8} },
      { label:'Pay a memory', detail:'Remove a random card from your deck. Gain 60 gold.', fx:{removeRandom:true,gold:60} },
      { label:'Refuse', detail:'Lose 10 HP. Gain a random tonic.', fx:{hurt:10,tonic:true} }] },
  { id:'ember-well', title:'The Ember Well', art:'🕳️',
    body:'The well is full of glowing coals. Something at the bottom is counting, slowly, in your voice.',
    choices:[
      { label:'Reach in', detail:'Gain a random relic. Lose 12 HP.', fx:{relic:true,hurt:12} },
      { label:'Toss a card in', detail:'Remove a random card. Heal 10 HP.', fx:{removeRandom:true,heal:10} },
      { label:'Walk away', detail:'The counting stops. Probably.', fx:{} }] },
  { id:'peddler-ghost', title:'A Peddler of Second Chances', art:'🎪',
    body:'“First loan is free,” she grins, fanning Borrow cards like a hand of knives. “The second one sings.”',
    choices:[
      { label:'Take the free loan', detail:'Add 2 random Borrow cards to your deck. Gain 40 gold.', fx:{borrowCards:2,gold:40} },
      { label:'Buy a clean slate', detail:'Pay 60 gold. Remove a random card and upgrade a random card.', fx:{payGold:60,removeRandom:true,upgradeRandom:true} },
      { label:'Decline politely', detail:'She bows. “See you at the Vault.”', fx:{} }] },
  { id:'flooded-vault', title:'The Flooded Vault', art:'🌊',
    body:'Black water, gold glinting below. The last diver’s boots are still by the edge, neatly paired.',
    choices:[
      { label:'Dive', detail:'Gain 110 gold. Lose 14 HP.', fx:{gold:110,hurt:14} },
      { label:'Fish with a hook', detail:'Gain 45 gold.', fx:{gold:45} },
      { label:'Drain it slowly', detail:'Gain a random tonic and 25 gold.', fx:{tonic:true,gold:25} }] },
  { id:'mirror-auditor', title:'The Mirror Auditor', art:'🪞',
    body:'Your reflection holds a ledger. Every line is your handwriting. One line is circled in red.',
    choices:[
      { label:'Read the circled line', detail:'Upgrade 2 random cards. Lose 8 HP.', fx:{upgradeRandom:2,hurt:8} },
      { label:'Shatter the mirror', detail:'Gain 5 Max HP.', fx:{maxHp:5} },
      { label:'Sign the page', detail:'Gain a random rare card. Lose 6 Max HP.', fx:{rareCard:true,maxHp:-6} }] },
  { id:'hearth-shrine', title:'Shrine of the First Hearth', art:'🔥',
    body:'The flame here has burned since before the Vault. It asks for nothing. That is the trap, or the gift.',
    choices:[
      { label:'Rest by the flame', detail:'Heal 25 HP.', fx:{heal:25} },
      { label:'Forge in the flame', detail:'Upgrade a random card and heal 8 HP.', fx:{upgradeRandom:true,heal:8} },
      { label:'Take a coal', detail:'Gain a random relic.', fx:{relic:true} }] },
  { id:'rat-market', title:'The Rat Market', art:'🐀',
    body:'A hundred toll rats run a market in the walls. Prices are fair. The rats are not.',
    choices:[
      { label:'Buy a tonic', detail:'Pay 35 gold. Gain 2 random tonics.', fx:{payGold:35,tonic:2} },
      { label:'Sell your shadow', detail:'Gain 90 gold. Lose 8 Max HP.', fx:{gold:90,maxHp:-8} },
      { label:'Pet the mayor', detail:'Heal 8 HP. The mayor allows it.', fx:{heal:8} }] },
  { id:'sealed-door', title:'The Sealed Door', art:'🚪',
    body:'A vault door with no handle, only a slot shaped exactly like a Borrow card.',
    choices:[
      { label:'Feed it a Borrow card', detail:'Remove a random Borrow card. Gain a random relic.', fx:{removeBorrow:true,relic:true} },
      { label:'Knock three times', detail:'Gain 55 gold. Something knocks back.', fx:{gold:55} },
      { label:'Leave it sealed', detail:'Some doors are load-bearing.', fx:{} }] },
  { id:'cinder-rain', title:'Cinder Rain', art:'🌧️',
    body:'It rains warm ash for an hour. Where it lands on skin, it writes tiny numbers.',
    choices:[
      { label:'Stand in it', detail:'Gain 6 Max HP. Lose 6 HP.', fx:{maxHp:6,hurt:6} },
      { label:'Catch it in a jar', detail:'Gain a random tonic and heal 6 HP.', fx:{tonic:true,heal:6} },
      { label:'Shelter under the ledger', detail:'Upgrade a random card.', fx:{upgradeRandom:true} }] },
  { id:'old-tollkeeper', title:'The Old Tollkeeper', art:'🧙',
    body:'“I kept this bridge for ninety years,” she says. “The trick is never lending to yourself.”',
    choices:[
      { label:'Ask her secret', detail:'Add a random uncommon card. Heal 10 HP.', fx:{uncommonCard:true,heal:10} },
      { label:'Share your rations', detail:'Pay 30 gold. Gain a random relic.', fx:{payGold:30,relic:true} },
      { label:'Thank her and go', detail:'Gain 20 gold from her tip jar.', fx:{gold:20} }] },
];
