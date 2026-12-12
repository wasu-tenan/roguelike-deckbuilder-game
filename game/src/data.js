// THE NINTH BELL — all content tables, written for this game.
// Wren Halloway, last bell-ringer of Saint Vesper, climbs the flooded belfry
// floor by floor. Every card, foe, relic, potion, room and event is named here.

export const CARDS = [
  // id, name, cost, type, rarity, effects, upgrade effects, flavour
  // effects: dmg, hits, block, draw, energy, vuln, weak, poison, str, heal, aoe, exhaust, selfDmg, gold, retainBlock
  ['tolling-strike','Tolling Strike',1,'Attack','Starter',{dmg:6},{dmg:9},'One clean note, straight through the ribs.'],
  ['brace-rope','Brace the Rope',1,'Skill','Starter',{block:5},{block:8},'Feet planted. The tower can sway without you.'],
  ['clapper-jab','Clapper Jab',1,'Attack','Common',{dmg:7},{dmg:10},'Short, rude, and exactly on the beat.'],
  ['rope-burn','Rope Burn',0,'Attack','Common',{dmg:4},{dmg:6},'Friction is just fire that waited.'],
  ['swinging-beam','Swinging Beam',2,'Attack','Common',{dmg:13},{dmg:17},'Three hundred years of oak, still falling.'],
  ['double-peal','Double Peal',1,'Attack','Common',{dmg:4,hits:2},{dmg:5,hits:2},'Ding. Ding. No third warning.'],
  ['hooked-chain','Hooked Chain',1,'Attack','Common',{dmg:5,weak:1},{dmg:7,weak:2},'It catches more than bells.'],
  ['dustfall-cut','Dustfall Cut',1,'Attack','Common',{dmg:6,draw:1},{dmg:8,draw:1},'Cut the dust, read what settles.'],
  ['wet-ledger','Wet Ledger',1,'Skill','Common',{draw:2},{draw:3},'Every drowned name is still legible.'],
  ['sandbag-wall','Sandbag Wall',1,'Skill','Common',{block:8},{block:11},'Flood defences, repurposed.'],
  ['candle-guard','Candle Guard',1,'Skill','Common',{block:5,draw:1},{block:7,draw:1},'A small flame, held very steady.'],
  ['tar-flask','Tar Flask',1,'Attack','Common',{dmg:3,poison:3},{dmg:4,poison:5},'It does not wash off. Ever.'],
  ['gutter-knife','Gutter Knife',0,'Attack','Common',{dmg:3,draw:1},{dmg:5,draw:1},'Found in the drain. Kept.'],
  ['pigeon-flurry','Pigeon Flurry',1,'Attack','Common',{dmg:2,hits:3},{dmg:3,hits:3},'Forty wings, zero mercy.'],
  ['iron-shoulder','Iron Shoulder',2,'Skill','Uncommon',{block:14},{block:18},'Lean into the weather.'],
  ['counterweight','Counterweight',2,'Attack','Uncommon',{dmg:10,block:6},{dmg:13,block:8},'What goes up the rope comes down the rope.'],
  ['shatter-note','Shatter Note',1,'Attack','Uncommon',{dmg:8,vuln:2},{dmg:10,vuln:3},'The pitch that cracks stained glass.'],
  ['muffled-cloth','Muffled Cloth',1,'Skill','Uncommon',{weak:2,block:4},{weak:3,block:6},'Wrap the clapper. Soften the world.'],
  ['venom-psalm','Venom Psalm',1,'Skill','Uncommon',{poison:5},{poison:8},'Sung once, felt for days.'],
  ['second-wind','Second Wind',0,'Skill','Uncommon',{energy:1,draw:1,exhaust:1},{energy:2,draw:1,exhaust:1},'The stairs give back, sometimes.'],
  ['bell-founders-grip','Bellfounder\u2019s Grip',1,'Power','Uncommon',{str:2},{str:3},'Hands that poured bronze do not slip.'],
  ['resonant-frame','Resonant Frame',1,'Power','Uncommon',{retainBlock:1},{retainBlock:1,block:6},'Your guard hums on after the blow.'],
  ['widows-ladder','Widow\u2019s Ladder',2,'Attack','Uncommon',{dmg:9,aoe:1},{dmg:12,aoe:1},'Every rung is somebody\u2019s last.'],
  ['saints-knuckle','Saint\u2019s Knuckle',2,'Attack','Uncommon',{dmg:16},{dmg:21},'A relic, technically. A fist, practically.'],
  ['tide-ledger','Tide Ledger',2,'Skill','Uncommon',{draw:3,energy:1},{draw:4,energy:1},'The flood keeps perfect accounts.'],
  ['grave-dust','Grave Dust',1,'Skill','Uncommon',{vuln:1,weak:1,draw:1},{vuln:2,weak:2,draw:1},'A pinch for luck. A pinch for them.'],
  ['nine-tolls','Nine Tolls',3,'Attack','Rare',{dmg:3,hits:5},{dmg:4,hits:5},'Count them. The ninth is yours.'],
  ['vesper-cataclysm','Vesper Cataclysm',3,'Attack','Rare',{dmg:18,aoe:1,vuln:1},{dmg:24,aoe:1,vuln:2},'The whole tower, rung at once.'],
  ['heart-of-bronze','Heart of Bronze',2,'Power','Rare',{str:3,block:8},{str:4,block:12},'It beats at sixty tolls a minute.'],
  ['drowned-choir','Drowned Choir',2,'Skill','Rare',{poison:4,aoe:1,weak:1},{poison:6,aoe:1,weak:2},'They still harmonise under the water.'],
  ['last-light','Last Light',1,'Skill','Rare',{heal:6,draw:2,exhaust:1},{heal:10,draw:2,exhaust:1},'One candle left in the whole parish.'],
  ['executioners-rope','Executioner\u2019s Rope',2,'Attack','Rare',{dmg:22,selfDmg:3},{dmg:30,selfDmg:3},'It has never once been refused.'],
  ['golden-clapper','Golden Clapper',1,'Attack','Rare',{dmg:9,gold:12},{dmg:12,gold:20},'Every strike pays out in filings.'],
  ['storm-surge','Storm Surge',2,'Attack','Rare',{dmg:7,hits:2,aoe:1},{dmg:9,hits:2,aoe:1},'The river comes up the stairs to help.'],
  ['oath-of-silence','Oath of Silence',1,'Power','Rare',{energy:1,draw:1,exhaust:1,str:1},{energy:1,draw:2,exhaust:1,str:2},'Say nothing. Ring everything.'],
  ['cracked-halo','Cracked Halo',1,'Skill','Uncommon',{block:6,vuln:1},{block:9,vuln:2},'Light leaks out where it broke.'],
  ['funeral-march','Funeral March',2,'Attack','Uncommon',{dmg:11,weak:2},{dmg:15,weak:3},'Slow steps. Slower enemies.'],
  ['pilgrims-step','Pilgrim\u2019s Step',0,'Skill','Common',{block:3,draw:1},{block:5,draw:1},'One stair at a time, all the way up.'],
].map(([id,name,cost,type,rarity,fx,up,flavour])=>({id,name,cost,type,rarity,fx,up,flavour}));
export const CARD = Object.fromEntries(CARDS.map(c=>[c.id,c]));

// Enemy moves: kind atk (val dmg, hits), def (block), buff (str), debuff (weak/vuln on you),
// poison (on you), charge (next turn big atk), summon (boss only).
export const ENEMIES = [
  // id, name, tier, hpMin, hpMax, art, palette, moves [name, kind, val, hits, weight]
  ['silt-rat','Silt Rat','normal',14,18,'rat','#8a7a5c',[['Gnaw','atk',5,1,3],['Scurry','def',6,1,2],['Foul Bite','poison',2,1,2]]],
  ['drowned-acolyte','Drowned Acolyte','normal',20,26,'acolyte','#4e7d86',[['Wet Slap','atk',7,1,3],['Gurgled Hymn','debuff',1,1,2],['Kneel','def',8,1,1]]],
  ['belfry-bat','Belfry Bat','normal',12,16,'bat','#6b5b95',[['Swoop','atk',6,1,3],['Shriek','debuff',1,1,2],['Dive Twice','atk',3,2,2]]],
  ['tar-spider','Tar Spider','normal',18,24,'spider','#3d3d4d',[['Fang','atk',6,1,2],['Venom Thread','poison',3,1,2],['Web Wall','def',7,1,2]]],
  ['rust-knight','Rust Knight','normal',30,38,'knight','#9c5a3c',[['Corroded Slash','atk',9,1,3],['Raise Shield','def',10,1,2],['Oath of Rust','buff',2,1,1]]],
  ['candle-wraith','Candle Wraith','normal',16,22,'wraith','#c9a24b',[['Wax Burn','atk',8,1,3],['Snuff','debuff',2,1,2],['Flicker','def',6,1,1]]],
  ['gutter-ghoul','Gutter Ghoul','normal',26,34,'ghoul','#5f7355',[['Maul','atk',10,1,3],['Feast','buff',2,1,1],['Lunge','atk',5,2,2]]],
  ['pigeon-king','Pigeon King','normal',24,30,'pigeon','#7d8ca3',[['Royal Peck','atk',4,3,3],['Decree','buff',2,1,1],['Flutter Guard','def',8,1,2]]],
  ['flood-cultist','Flood Cultist','normal',22,28,'cultist','#35618e',[['Tide Knife','atk',8,1,3],['Call the Water','poison',2,1,2],['Chant','buff',2,1,2]]],
  ['stone-gargoyle','Stone Gargoyle','normal',36,44,'gargoyle','#7a7f87',[['Stone Fist','atk',11,1,3],['Perch','def',12,1,2],['Crack','charge',18,1,1]]],
  ['bell-thief','Bell Thief','normal',20,26,'thief','#a3703f',[['Shiv','atk',6,2,3],['Smoke','def',7,1,2],['Cut Purse','debuff',1,1,1]]],
  ['choir-husk','Choir Husk','normal',28,36,'husk','#8e6b8f',[['Hollow Note','atk',9,1,3],['Dissonance','debuff',2,1,2],['Harmonise','buff',3,1,1]]],
  ['sister-mercy','Sister Mercy, the Drowned','elite',72,80,'sister','#b04a5a',[['Mercy Stroke','atk',13,1,3],['Baptise','poison',4,1,2],['Veil of Rain','def',14,1,2],['Absolution','buff',3,1,1]]],
  ['old-clapper','Old Clapper','elite',84,92,'golem','#b07d2b',[['Bronze Slam','atk',15,1,3],['Resonate','charge',24,1,2],['Iron Hide','def',16,1,2]]],
  ['the-verger','The Verger','elite',76,84,'verger','#546e4a',[['Key Ring Flail','atk',7,3,3],['Lock the Door','debuff',2,1,2],['Sermon','buff',3,1,1]]],
  ['mother-of-bells','MOTHER OF BELLS','boss',168,168,'mother','#d4a017',[['Cathedral Toll','atk',16,1,3],['Summon Acolytes','summon',2,1,1],['Bronze Veil','def',20,1,2],['Ninth Toll','charge',30,1,2],['Deafen','debuff',2,1,2]]],
].map(([id,name,tier,hpMin,hpMax,art,color,moves])=>({id,name,tier,hpMin,hpMax,art,color,
  moves:moves.map(([mname,kind,val,hits,w])=>({name:mname,kind,val,hits,w}))}));
export const ENEMY = Object.fromEntries(ENEMIES.map(e=>[e.id,e]));

export const RELICS = [
  ['brass-key','Brass Stair Key','Start each combat with 6 Block.'],
  ['wax-earplugs','Wax Earplugs','Take 1 less damage from every hit.'],
  ['pilgrim-flask','Pilgrim\u2019s Flask','Heal 4 HP after every combat.'],
  ['gilded-rope','Gilded Rope','Gain 25% more gold from combats.'],
  ['spare-clapper','Spare Clapper','Your first Attack each combat deals +4 damage.'],
  ['tide-chart','Tide Chart','Draw 1 extra card on turn 1.'],
  ['iron-lung','Iron Lung','Gain +1 Energy on turn 1.'],
  ['saints-fingerbone','Saint\u2019s Fingerbone','Start each combat with 1 Strength.'],
  ['drowned-coin','Drowned Coin','Gain 90 gold now. It is always wet.'],
  ['ninth-bell-shard','Shard of the Ninth Bell','Max HP +12. It hums near the top.'],
].map(([id,name,text])=>({id,name,text}));
export const RELIC = Object.fromEntries(RELICS.map(r=>[r.id,r]));

export const POTIONS = [
  ['ember-tonic','Ember Tonic','Deal 12 damage to one enemy.'],
  ['warding-salt','Warding Salt','Gain 12 Block.'],
  ['second-breath','Second Breath','Gain 2 Energy.'],
  ['clear-water','Clear Water','Draw 3 cards.'],
  ['venom-vial','Venom Vial','Apply 6 Poison to one enemy.'],
  ['mending-oil','Mending Oil','Heal 10 HP.'],
].map(([id,name,text])=>({id,name,text}));
export const POTION = Object.fromEntries(POTIONS.map(p=>[p.id,p]));

export const ROOM_NAMES = {
  combat:['Flooded Nave','Cracked Gallery','Pigeon Loft','Sunken Vestry','Rope Walk','Drowned Stair','Candle Alcove','Tar Pit Landing','Broken Arch','Whispering Triforium','Moss Chapel','Clock Room','Silt Balcony','Narrow Buttress','Rain Gutter Walk'],
  elite:['Hall of the Drowned','The Bronze Landing','Verger\u2019s Court','Chapel of Echoes'],
  rest:['Dry Landing','Candle Shrine','Ringer\u2019s Rest','Warm Belfry Nook'],
  shop:['Widow Fenn\u2019s Stall','The Salvage Merchant','Dry Goods & Relics','Old Tam\u2019s Cart'],
  event:['Flooded Confessional','The Listening Wall','A Door Ajar','The Sunken Font','Names in the Plaster','The Seventh Step'],
  boss:['THE NINTH BELL'],
};

export const EVENTS = [
  {id:'confessional',title:'The Flooded Confessional',art:'acolyte',
   body:'A voice behind the grille confesses to ringing the bell the night the river rose. It asks what you would have done.',
   choices:[
     {label:'Forgive the voice',detail:'Heal 12 HP',fx:{heal:12}},
     {label:'Demand its tithe',detail:'Gain 60 gold, lose 6 HP',fx:{gold:60,hp:-6}},
     {label:'Ring once, say nothing',detail:'Upgrade a random card',fx:{upgrade:1}}]},
  {id:'listening-wall',title:'The Listening Wall',art:'gargoyle',
   body:'Pressed ears have worn the plaster smooth. Something on the other side is holding its breath, politely.',
   choices:[
     {label:'Whisper your name',detail:'Gain a random relic, lose 8 HP',fx:{relic:1,hp:-8}},
     {label:'Knock twice and leave',detail:'Gain 35 gold',fx:{gold:35}}]},
  {id:'door-ajar',title:'A Door Ajar',art:'thief',
   body:'Warm light, dry floor, a table set for one. The soup is still steaming. Nobody has lived here for ninety years.',
   choices:[
     {label:'Eat the soup',detail:'Heal 16 HP',fx:{heal:16}},
     {label:'Take the silverware',detail:'Gain 75 gold',fx:{gold:75}},
     {label:'Set a second place',detail:'Gain a random potion and 20 gold',fx:{potion:1,gold:20}}]},
  {id:'sunken-font',title:'The Sunken Font',art:'sister',
   body:'The baptismal font is full of black water and floating candle stubs. Coins glint at the bottom, very deep.',
   choices:[
     {label:'Dive for the coins',detail:'Gain 90 gold, lose 10 HP',fx:{gold:90,hp:-10}},
     {label:'Bless the water',detail:'Remove a card from your deck',fx:{remove:1}},
     {label:'Drink',detail:'Max HP +6',fx:{maxhp:6}}]},
  {id:'names-plaster',title:'Names in the Plaster',art:'husk',
   body:'Every ringer since 1741 carved their name here. The last space is exactly your size. The chisel is warm.',
   choices:[
     {label:'Carve your name',detail:'Gain a random Rare card',fx:{rareCard:1}},
     {label:'Carve a warning instead',detail:'Upgrade 2 random cards',fx:{upgrade:2}}]},
  {id:'seventh-step',title:'The Seventh Step',art:'knight',
   body:'Seven steps, seven tolls painted on the risers. The seventh is worn to a shine by careful feet.',
   choices:[
     {label:'Step carefully',detail:'Gain a random potion',fx:{potion:1}},
     {label:'Leap all seven',detail:'50% gain 80 gold, else lose 12 HP',fx:{gamble:1}}]},
];
