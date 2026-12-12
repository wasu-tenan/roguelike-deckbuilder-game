// THE NINTH BELL — a roguelike deckbuilder.
// Wren Halloway climbs the flooded belfry of Saint Vesper: 16 floors of named
// rooms, a branching map, 38 named cards, 16 named foes, relics, potions,
// elites, events, shops, rests — and the Mother of Bells at the top, where the
// run ends one way or the other. Seeded RNG: ?seed=N replays a run exactly.
import { CARDS, CARD, ENEMIES, ENEMY, RELICS, RELIC, POTIONS, POTION, ROOM_NAMES, EVENTS } from './data.js';
import { figure, INTENT_ICON, ROOM_ICON } from './art.js';
import { sfx } from './audio.js';

const $ = s => document.querySelector(s);
const params = new URLSearchParams(location.search);
const INSTANT = params.has('autotest') || params.has('shot');
const FLOORS = 16;

// ---------- seeded RNG (mulberry32) ----------
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- state ----------
let S = null;
function freshState(seed) {
  return {
    seed, rng: mulberry32(seed), screen: 'title',
    hp: 75, maxhp: 75, gold: 99,
    deck: [...Array(5)].map(() => ({ id: 'tolling-strike', up: false }))
      .concat([...Array(4)].map(() => ({ id: 'brace-rope', up: false })), [{ id: 'clapper-jab', up: false }]),
    relics: [], potions: ['ember-tonic'],
    map: [], pos: null, // pos = {floor, idx}
    combat: null, reward: null, shop: null, event: null, pending: null,
    log: [], stats: { kills: 0, cardsPlayed: 0, dmgDealt: 0, dmgTaken: 0, goldEarned: 0, turns: 0, rooms: 0 },
    floats: [], busy: false, selectedCard: -1, selectedPotion: -1, message: '',
  };
}
const ri = (lo, hi) => lo + Math.floor(S.rng() * (hi - lo + 1));
const pick = arr => arr[Math.floor(S.rng() * arr.length)];
function shuffle(arr) { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(S.rng() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; }
const hasRelic = id => S.relics.includes(id);
function log(html, cls = '') { S.log.push({ html, cls }); if (S.log.length > 40) S.log.shift(); }

// ---------- map ----------
function genMap() {
  const usedNames = {};
  const nameFor = type => {
    usedNames[type] = usedNames[type] || shuffle([...ROOM_NAMES[type]]);
    return usedNames[type].length ? usedNames[type].pop() : pick(ROOM_NAMES[type]);
  };
  const floors = [];
  for (let f = 0; f < FLOORS; f++) {
    if (f === FLOORS - 1) { floors.push([{ type: 'boss', name: 'THE NINTH BELL', x: 0.5, edges: [], done: false }]); continue; }
    if (f === FLOORS - 2) { floors.push([0.3, 0.7].map(x => ({ type: 'rest', name: nameFor('rest'), x, edges: [], done: false }))); continue; }
    const n = f === 0 ? 3 : (S.rng() < 0.25 ? 2 : 3);
    const xs = n === 2 ? [0.3, 0.7] : [0.18, 0.5, 0.82];
    const nodes = xs.map(x => {
      let type = 'combat';
      if (f > 0) {
        const r = S.rng();
        if (f >= 5 && r < 0.14) type = 'elite';
        else if (r < 0.26) type = 'event';
        else if (r < 0.36) type = 'rest';
        else if (r < 0.46) type = 'shop';
      }
      return { type, name: nameFor(type), x, edges: [], done: false };
    });
    if (f === 7 && !nodes.some(nd => nd.type === 'elite')) { nodes[1].type = 'elite'; nodes[1].name = nameFor('elite'); }
    if (f === 4 && !nodes.some(nd => nd.type === 'shop')) { nodes[0].type = 'shop'; nodes[0].name = nameFor('shop'); }
    floors.push(nodes);
  }
  for (let f = 0; f < FLOORS - 1; f++) {
    floors[f].forEach(node => {
      const next = floors[f + 1];
      let best = 0, bd = 9;
      next.forEach((m, j) => { const d = Math.abs(m.x - node.x); if (d < bd) { bd = d; best = j; } });
      node.edges.push(best);
      const alt = best + (S.rng() < 0.5 ? -1 : 1);
      if (next[alt] && S.rng() < 0.55) node.edges.push(alt);
      node.edges = [...new Set(node.edges)].sort();
    });
    floors[f + 1].forEach((m, j) => {
      if (!floors[f].some(node => node.edges.includes(j))) {
        let best = 0, bd = 9;
        floors[f].forEach((node, i) => { const d = Math.abs(m.x - node.x); if (d < bd) { bd = d; best = i; } });
        floors[f][best].edges.push(j); floors[f][best].edges.sort();
      }
    });
  }
  return floors;
}
function nextNodes() {
  if (!S.pos) return S.map[0].map((node, idx) => ({ floor: 0, idx, node }));
  const cur = S.map[S.pos.floor][S.pos.idx];
  return cur.edges.map(idx => ({ floor: S.pos.floor + 1, idx, node: S.map[S.pos.floor + 1][idx] }));
}

// ---------- run flow ----------
function startRun(seed) {
  S = freshState(seed);
  S.map = genMap();
  S.screen = 'choose';
  log(`Wren Halloway pushes open the drowned door of Saint Vesper. Seed ${seed}.`);
  render();
}
function enterRoom(floor, idx) {
  const node = S.map[floor][idx];
  S.pos = { floor, idx }; node.done = true; S.stats.rooms++;
  S.selectedCard = -1; S.selectedPotion = -1;
  if (node.type === 'combat' || node.type === 'elite' || node.type === 'boss') startCombat(node);
  else if (node.type === 'rest') { S.screen = 'rest'; sfx.bell(); }
  else if (node.type === 'shop') openShop(node);
  else if (node.type === 'event') { S.event = pick(EVENTS); S.screen = 'event'; }
  render();
}
function afterRoom() { S.screen = 'choose'; S.combat = null; render(); }

// ---------- combat ----------
function spawnEnemy(id) {
  const def = ENEMY[id];
  const hp = ri(def.hpMin, def.hpMax);
  const e = { def, name: def.name, hp, maxhp: hp, block: 0, str: 0, vuln: 0, weak: 0, poison: 0, intent: null, charging: 0 };
  rollIntent(e);
  return e;
}
function rollIntent(e) {
  if (e.charging) { e.intent = { name: e.chargingName || 'Unleash', kind: 'atk', val: e.charging, hits: 1 }; e.charging = 0; return; }
  const total = e.def.moves.reduce((a, m) => a + m.w, 0);
  let r = S.rng() * total;
  for (const m of e.def.moves) { r -= m.w; if (r <= 0) { e.intent = m; return; } }
  e.intent = e.def.moves[0];
}
function encounterFor(node) {
  const f = S.pos.floor;
  if (node.type === 'boss') return ['mother-of-bells'];
  if (node.type === 'elite') return [pick(ENEMIES.filter(e => e.tier === 'elite')).id];
  const pool = ENEMIES.filter(e => e.tier === 'normal').map(e => e.id);
  const tough = ['rust-knight', 'stone-gargoyle', 'gutter-ghoul', 'choir-husk', 'flood-cultist'];
  if (f < 2) return [pick(['silt-rat', 'belfry-bat', 'drowned-acolyte', 'tar-spider'])];
  if (f < 5) return shuffle([pick(pool), pick(pool)]).slice(0, S.rng() < 0.6 ? 2 : 1);
  if (f < 9) return [pick(pool), pick(pool)];
  return S.rng() < 0.5 ? [pick(tough), pick(pool), pick(pool)] : [pick(tough), pick(tough)];
}
function startCombat(node) {
  const enemies = encounterFor(node).map(spawnEnemy);
  S.combat = {
    node, enemies, turn: 0, energy: 3, maxEnergy: 3,
    block: hasRelic('brass-key') ? 6 : 0, str: hasRelic('saints-fingerbone') ? 1 : 0,
    vuln: 0, weak: 0, poison: 0, retainBlock: false, firstAttackDone: false,
    draw: shuffle(S.deck.map(c => ({ ...c }))), hand: [], discard: [], exhaust: [],
  };
  S.screen = 'combat';
  log(`<b>${node.name}</b> — ${enemies.map(e => e.name).join(' and ')} block the stair.`);
  sfx.bell(node.type === 'boss');
  beginPlayerTurn(true);
}
function drawCards(n) {
  const c = S.combat;
  for (let i = 0; i < n; i++) {
    if (!c.draw.length) { if (!c.discard.length) break; c.draw = shuffle(c.discard); c.discard = []; log('Discard pile shuffled into the draw pile.'); }
    if (c.hand.length < 10) c.hand.push(c.draw.pop());
  }
  sfx.draw();
}
function beginPlayerTurn(first = false) {
  const c = S.combat;
  c.turn++; S.stats.turns++;
  if (!first) {
    if (S.combat.poison > 0) { damagePlayer(c.poison, true); log(`Venom ticks for ${c.poison}.`, 'bad'); if (S.hp <= 0) return; }
    if (c.vuln > 0) c.vuln--; if (c.weak > 0) c.weak--;
    if (!c.retainBlock) c.block = 0;
  }
  c.energy = c.maxEnergy + (first && hasRelic('iron-lung') ? 1 : 0);
  drawCards(5 + (first && hasRelic('tide-chart') ? 1 : 0));
  log(`— Turn ${c.turn}. Your move, Wren.`);
}
function cardFx(card) { const d = CARD[card.id]; return card.up ? { ...d.fx, ...d.up } : d.fx; }
function needsTarget(card) {
  const fx = cardFx(card);
  return !fx.aoe && (fx.dmg || fx.poison || fx.vuln || fx.weak) && !(fx.block && !fx.dmg && !fx.poison);
}
function dealDamage(enemy, base, opts = {}) {
  const c = S.combat;
  let dmg = base + (opts.fromCard ? c.str : 0);
  if (opts.fromCard && !c.firstAttackDone && hasRelic('spare-clapper')) { dmg += 4; c.firstAttackDone = true; log('Spare Clapper: +4 damage.'); }
  if (opts.fromCard && c.weak > 0) dmg = Math.floor(dmg * 0.75);
  if (enemy.vuln > 0) dmg = Math.floor(dmg * 1.5);
  dmg = Math.max(0, dmg);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked; enemy.hp -= (dmg - blocked);
  S.stats.dmgDealt += dmg;
  S.floats.push({ target: enemy, text: dmg > 0 ? `-${dmg}` : '0', cls: '' });
  enemy.shake = true; enemy.flash = true;
  sfx.hit();
  if (enemy.hp <= 0 && !enemy.dead) {
    enemy.dead = true; S.stats.kills++;
    log(`<b>${enemy.name}</b> collapses into the floodwater.`);
    sfx.death();
  }
  return dmg;
}
function damagePlayer(amount, pierce = false) {
  const c = S.combat;
  let dmg = amount;
  if (!pierce && hasRelic('wax-earplugs')) dmg = Math.max(0, dmg - 1);
  if (!pierce) { const blocked = Math.min(c.block, dmg); c.block -= blocked; dmg -= blocked; }
  S.hp -= dmg; S.stats.dmgTaken += dmg;
  S.floats.push({ target: 'player', text: dmg > 0 ? `-${dmg}` : 'Blocked', cls: dmg > 0 ? '' : 'blockn' });
  if (dmg > 0) sfx.hurt(); else sfx.block();
  if (S.hp <= 0) { S.hp = 0; S.screen = 'dead'; sfx.death(); sfx.bell(true); }
  return dmg;
}
function playCard(handIdx, targetIdx = null) {
  const c = S.combat; if (!c || S.busy) return false;
  const card = c.hand[handIdx]; if (!card) return false;
  const def = CARD[card.id], fx = cardFx(card);
  if (fx.cost !== undefined) { /* cost lives on def */ }
  if (def.cost > c.energy) { log(`Not enough Energy for ${def.name} (needs ${def.cost}).`, 'bad'); render(); return false; }
  const alive = c.enemies.filter(e => !e.dead);
  if (needsTarget(card) && alive.length > 1 && targetIdx === null) {
    S.selectedCard = handIdx; log(`Choose a target for <b>${def.name}</b>.`); render(); return false;
  }
  c.energy -= def.cost;
  c.hand.splice(handIdx, 1);
  S.selectedCard = -1; S.stats.cardsPlayed++;
  sfx.play();
  const target = targetIdx !== null ? c.enemies[targetIdx] : alive[0];
  const targets = fx.aoe ? alive : (target ? [target] : []);
  if (fx.dmg) for (const t of targets) for (let h = 0; h < (fx.hits || 1); h++) if (!t.dead) dealDamage(t, fx.dmg, { fromCard: true });
  for (const t of targets) {
    if (fx.vuln) t.vuln += fx.vuln;
    if (fx.weak) t.weak += fx.weak;
    if (fx.poison) t.poison += fx.poison;
  }
  if (fx.block) { c.block += fx.block; sfx.block(); }
  if (fx.str) c.str += fx.str;
  if (fx.retainBlock) c.retainBlock = true;
  if (fx.energy) c.energy += fx.energy;
  if (fx.heal) { S.hp = Math.min(S.maxhp, S.hp + fx.heal); S.floats.push({ target: 'player', text: `+${fx.heal}`, cls: 'heal' }); }
  if (fx.gold) { S.gold += fx.gold; S.stats.goldEarned += fx.gold; sfx.coin(); }
  if (fx.selfDmg) damagePlayer(fx.selfDmg, true);
  if (fx.draw) drawCards(fx.draw);
  log(`Wren plays <b>${def.name}${card.up ? '+' : ''}</b>.`);
  if (def.type === 'Power' || fx.exhaust) c.exhaust.push(card); else c.discard.push(card);
  render();
  checkCombatEnd();
  return true;
}
function usePotion(idx, targetIdx = null) {
  const c = S.combat; if (!c || S.busy) return;
  const id = S.potions[idx]; if (!id) return;
  const alive = c.enemies.filter(e => !e.dead);
  const targeted = id === 'ember-tonic' || id === 'venom-vial';
  if (targeted && alive.length > 1 && targetIdx === null) { S.selectedPotion = idx; log(`Choose a target for <b>${POTION[id].name}</b>.`); render(); return; }
  S.potions.splice(idx, 1); S.selectedPotion = -1;
  sfx.potion();
  const t = targetIdx !== null ? c.enemies[targetIdx] : alive[0];
  if (id === 'ember-tonic' && t) dealDamage(t, 12);
  if (id === 'venom-vial' && t) t.poison += 6;
  if (id === 'warding-salt') c.block += 12;
  if (id === 'second-breath') c.energy += 2;
  if (id === 'clear-water') drawCards(3);
  if (id === 'mending-oil') S.hp = Math.min(S.maxhp, S.hp + 10);
  log(`Wren uses <b>${POTION[id].name}</b>.`);
  render(); checkCombatEnd();
}
function checkCombatEnd() {
  const c = S.combat; if (!c || S.screen !== 'combat') return;
  if (c.enemies.every(e => e.dead)) {
    if (hasRelic('pilgrim-flask')) S.hp = Math.min(S.maxhp, S.hp + 4);
    if (c.node.type === 'boss') { S.screen = 'won'; sfx.win(); render(); return; }
    const base = c.node.type === 'elite' ? ri(55, 80) : ri(18, 34) + S.pos.floor * 2;
    const gold = Math.round(base * (hasRelic('gilded-rope') ? 1.25 : 1));
    S.gold += gold; S.stats.goldEarned += gold; sfx.coin();
    S.reward = {
      gold, cards: rollCardChoices(3),
      potion: S.potions.length < 3 && S.rng() < 0.45 ? pick(POTIONS).id : null,
      relic: c.node.type === 'elite' ? rollRelic() : null, tookCard: false,
    };
    if (S.reward.relic) gainRelic(S.reward.relic);
    S.screen = 'reward';
    log(`Victory in ${c.node.name}. +${gold} gold.`, 'gold');
    render();
  }
}
function rollCardChoices(n) {
  const out = [];
  while (out.length < n) {
    const r = S.rng();
    const rarity = r < 0.55 ? 'Common' : r < 0.88 ? 'Uncommon' : 'Rare';
    const c = pick(CARDS.filter(x => x.rarity === rarity));
    if (!out.includes(c.id)) out.push(c.id);
  }
  return out;
}
function rollRelic() {
  const pool = RELICS.filter(r => !S.relics.includes(r.id));
  return pool.length ? pick(pool).id : null;
}
function gainRelic(id) {
  if (!id || S.relics.includes(id)) return;
  S.relics.push(id);
  if (id === 'drowned-coin') { S.gold += 90; S.stats.goldEarned += 90; }
  if (id === 'ninth-bell-shard') { S.maxhp += 12; S.hp += 12; }
  log(`Relic gained: <b>${RELIC[id].name}</b> — ${RELIC[id].text}`, 'gold');
}
async function endTurn() {
  const c = S.combat; if (!c || S.busy || S.screen !== 'combat') return;
  S.busy = true; S.selectedCard = -1; S.selectedPotion = -1;
  c.discard.push(...c.hand); c.hand = [];
  render();
  for (const e of c.enemies) {
    if (e.dead || S.screen !== 'combat') continue;
    if (!INSTANT) await new Promise(r => setTimeout(r, 520));
    enemyAct(e);
    render();
    if (S.screen !== 'combat') break;
  }
  S.busy = false;
  if (S.screen === 'combat') {
    for (const e of c.enemies) { if (e.vuln > 0) e.vuln--; if (e.weak > 0) e.weak--; }
    beginPlayerTurn();
    render();
  }
}
function enemyAct(e) {
  const c = S.combat;
  if (e.poison > 0) { e.hp -= e.poison; S.floats.push({ target: e, text: `-${e.poison}`, cls: 'heal' }); log(`${e.name} takes ${e.poison} venom damage.`); if (e.hp <= 0) { e.dead = true; S.stats.kills++; log(`<b>${e.name}</b> succumbs to venom.`); checkCombatEnd(); return; } }
  const m = e.intent;
  e.block = 0;
  if (m.kind === 'atk') {
    for (let h = 0; h < (m.hits || 1); h++) {
      let dmg = m.val + e.str;
      if (e.weak > 0) dmg = Math.floor(dmg * 0.75);
      if (c.vuln > 0) dmg = Math.floor(dmg * 1.5);
      const dealt = damagePlayer(dmg);
      log(`${e.name} uses <b>${m.name}</b> for ${dmg}${dealt < dmg ? ` (${dmg - dealt} blocked)` : ''}.`, dealt > 0 ? 'bad' : '');
      if (S.screen !== 'combat') return;
    }
  } else if (m.kind === 'def') { e.block += m.val; log(`${e.name} uses <b>${m.name}</b>: +${m.val} Block.`); sfx.block(); }
  else if (m.kind === 'buff') { e.str += m.val; log(`${e.name} uses <b>${m.name}</b>: +${m.val} Strength.`); }
  else if (m.kind === 'debuff') { c.weak += m.val; c.vuln += 1; log(`${e.name} uses <b>${m.name}</b>: you are Weak ${m.val}, Vulnerable 1.`, 'bad'); }
  else if (m.kind === 'poison') { c.poison += m.val; log(`${e.name} uses <b>${m.name}</b>: ${m.val} Venom on you.`, 'bad'); }
  else if (m.kind === 'charge') { e.charging = m.val; e.chargingName = m.name; log(`${e.name} is <b>${m.name === 'Ninth Toll' ? 'winding up the Ninth Toll' : 'charging ' + m.name}</b> — ${m.val} damage next turn!`, 'bad'); sfx.bell(); }
  else if (m.kind === 'summon') {
    const room = 3 - c.enemies.filter(x => !x.dead).length;
    for (let i = 0; i < Math.min(m.val, room); i++) c.enemies.push(spawnEnemy('drowned-acolyte'));
    log(`${e.name} tolls, and drowned acolytes climb the stair!`, 'bad'); sfx.bell(true);
  }
  rollIntent(e);
}

// ---------- shop / rest / event ----------
function openShop(node) {
  const cardPrice = id => ({ Common: ri(45, 60), Uncommon: ri(68, 88), Rare: ri(140, 175) }[CARD[id].rarity]);
  S.shop = {
    node,
    cards: rollCardChoices(4).map(id => ({ id, price: cardPrice(id), sold: false })),
    relics: [rollRelic(), rollRelic()].filter((v, i, a) => v && a.indexOf(v) === i).map(id => ({ id, price: ri(140, 180), sold: false })),
    potions: [pick(POTIONS).id, pick(POTIONS).id].map(id => ({ id, price: ri(48, 62), sold: false })),
    removePrice: 75, removed: false,
  };
  S.screen = 'shop';
}
function applyEventFx(fx) {
  if (fx.heal) S.hp = Math.min(S.maxhp, S.hp + fx.heal);
  if (fx.hp) S.hp = Math.max(1, S.hp + fx.hp);
  if (fx.gold) { S.gold += fx.gold; S.stats.goldEarned += fx.gold; sfx.coin(); }
  if (fx.maxhp) { S.maxhp += fx.maxhp; S.hp += fx.maxhp; }
  if (fx.relic) gainRelic(rollRelic());
  if (fx.potion && S.potions.length < 3) S.potions.push(pick(POTIONS).id);
  if (fx.rareCard) S.deck.push({ id: pick(CARDS.filter(c => c.rarity === 'Rare')).id, up: false });
  if (fx.upgrade) for (let i = 0; i < fx.upgrade; i++) { const pool = S.deck.filter(c => !c.up); if (pool.length) pick(pool).up = true; }
  if (fx.gamble) { if (S.rng() < 0.5) { S.gold += 80; S.stats.goldEarned += 80; } else S.hp = Math.max(1, S.hp - 12); }
  if (fx.remove) { S.pending = 'removeCard'; S.screen = 'pickCard'; render(); return; }
  afterRoom();
}

// ---------- card text ----------
function cardText(card) {
  const fx = cardFx(card), parts = [];
  if (fx.dmg) parts.push(`Deal <b>${fx.dmg}</b> damage${fx.hits > 1 ? ` <b>${fx.hits}</b> times` : ''}${fx.aoe ? ' to <b>ALL</b> enemies' : ''}.`);
  if (fx.block) parts.push(`Gain <b>${fx.block}</b> Block.`);
  if (fx.vuln) parts.push(`Apply <b>${fx.vuln}</b> Vulnerable${fx.aoe && !fx.dmg ? ' to ALL' : ''}.`);
  if (fx.weak) parts.push(`Apply <b>${fx.weak}</b> Weak${fx.aoe && !fx.dmg ? ' to ALL' : ''}.`);
  if (fx.poison) parts.push(`Apply <b>${fx.poison}</b> Poison${fx.aoe ? ' to ALL enemies' : ''}.`);
  if (fx.str) parts.push(`Gain <b>${fx.str}</b> Strength.`);
  if (fx.draw) parts.push(`Draw <b>${fx.draw}</b> card${fx.draw > 1 ? 's' : ''}.`);
  if (fx.energy) parts.push(`Gain <b>${fx.energy}</b> Energy.`);
  if (fx.heal) parts.push(`Heal <b>${fx.heal}</b> HP.`);
  if (fx.gold) parts.push(`Gain <b>${fx.gold}</b> gold.`);
  if (fx.selfDmg) parts.push(`Lose <b>${fx.selfDmg}</b> HP.`);
  if (fx.retainBlock) parts.push(`Block is <b>not lost</b> at turn start.`);
  if (fx.exhaust) parts.push('<b>Exhaust.</b>');
  return parts.join(' ');
}
const CARD_ICON = {
  Attack: '<svg viewBox="0 0 24 24"><path d="M5 19 L17 7 M15 3 l6 6 -3 1 -4-4z M4 15 l5 5" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',
  Skill: '<svg viewBox="0 0 24 24"><path d="M12 3 l7 3 v6 c0 5-3 8-7 9 c-4-1-7-4-7-9 V6z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7 v10" stroke="currentColor" stroke-width="2"/></svg>',
  Power: '<svg viewBox="0 0 24 24"><path d="M6 19 L8 8 a4 4 0 0 1 8 0 l2 11 q-6-2.4-12 0z" fill="currentColor"/><circle cx="12" cy="20.4" r="1.9" fill="currentColor"/></svg>',
};
function cardHTML(card, attrs = '', keyHint = '') {
  const d = CARD[card.id];
  return `<button class="card rar-${d.rarity}" ${attrs}>
    <span class="cost">${d.cost}</span>
    <span class="cname">${d.name}${card.up ? '+' : ''}</span>
    <span class="ctype ${d.type}">${d.type} · ${d.rarity}</span>
    <span class="cart">${CARD_ICON[d.type]}</span>
    <span class="ctext">${cardText(card)}</span>
    <span class="cflav">${d.flavour}</span>${keyHint ? `<span class="ckey">[${keyHint}]</span>` : ''}
  </button>`;
}

// ---------- rendering ----------
function badgesHTML(x, isPlayer = false) {
  const b = [];
  if (x.block > 0) b.push(`<span class="badge block">Block ${x.block}</span>`);
  if (x.str > 0) b.push(`<span class="badge str">Strength +${x.str}</span>`);
  if (x.vuln > 0) b.push(`<span class="badge vuln">Vulnerable ${x.vuln}</span>`);
  if (x.weak > 0) b.push(`<span class="badge weak">Weak ${x.weak}</span>`);
  if (x.poison > 0) b.push(`<span class="badge poison">Poison ${x.poison}</span>`);
  if (isPlayer && x.retainBlock) b.push('<span class="badge str">Resonant Frame</span>');
  return b.join('');
}
function intentHTML(e) {
  const m = e.intent;
  let label = '';
  if (m.kind === 'atk') label = `Attack ${m.val + e.str}${m.hits > 1 ? '×' + m.hits : ''}`;
  else if (m.kind === 'def') label = `Defend ${m.val}`;
  else if (m.kind === 'buff') label = `Buff +${m.val} Str`;
  else if (m.kind === 'debuff') label = `Debuff Weak ${m.val}`;
  else if (m.kind === 'poison') label = `Poison ${m.val}`;
  else if (m.kind === 'charge') label = `Charging ${m.val}!`;
  else if (m.kind === 'summon') label = `Summon ${m.val}`;
  return `<span class="intent ${m.kind}" title="${m.name}">${INTENT_ICON[m.kind]}${label} <span class="imove">“${m.name}”</span></span>`;
}
function renderTopbar() {
  const floor = S.pos ? S.pos.floor + 1 : 0;
  $('#topbar').innerHTML = `
    <span class="title">THE NINTH BELL</span>
    <span class="stat"><span class="lbl">Wren HP</span><span class="hpbar"><div style="width:${100 * S.hp / S.maxhp}%"></div></span><b>${S.hp}/${S.maxhp}</b></span>
    <span class="stat"><span class="lbl">Gold</span><b>${S.gold}</b></span>
    <span class="stat"><span class="lbl">Floor</span><b>${floor}/16</b></span>
    <span class="chiprow">${S.relics.slice(0, 3).map(id => `<span class="relicchip" title="${RELIC[id].text}">${RELIC[id].name}</span>`).join('')}${S.relics.length > 3 ? `<span class="relicchip" title="${S.relics.slice(3).map(id => RELIC[id].name).join(', ')}">+${S.relics.length - 3} relics</span>` : ''}${S.relics.length === 0 ? '<span class="stat"><span class="lbl">no relics yet</span></span>' : ''}</span>
    <span class="chiprow">${S.potions.map((id, i) => `<button class="potionchip" data-potion="${i}" title="${POTION[id].text}">${POTION[id].name}</button>`).join('')}</span>
    <span class="spacer"></span>
    <span class="stat"><span class="lbl">Seed</span><b>${S.seed}</b></span>
    <button class="topbtn" id="deckbtn">Deck [D]</button>`;
  $('#deckbtn').onclick = () => showDeckModal('Your deck — ' + S.deck.length + ' cards', S.deck);
  document.querySelectorAll('[data-potion]').forEach(el => el.onclick = () => { if (S.screen === 'combat') usePotion(+el.dataset.potion); });
}
function renderSidebar() {
  const W = 272, H = 500, top = 24, dy = (H - top - 16) / (FLOORS - 1);
  const X = x => 26 + x * (W - 52), Y = f => H - 16 - f * dy;
  const next = (S.screen === 'choose') ? nextNodes() : [];
  const nextSet = new Set(next.map(n => n.floor + ':' + n.idx));
  let svg = `<svg id="mapsvg" viewBox="0 0 ${W} ${H}">`;
  for (let f = 0; f < FLOORS - 1; f++) S.map[f].forEach((node, i) => node.edges.forEach(j => {
    const m = S.map[f + 1][j];
    const walked = node.done && m.done;
    svg += `<line x1="${X(node.x)}" y1="${Y(f)}" x2="${X(m.x)}" y2="${Y(f + 1)}" stroke="${walked ? '#d4a017' : '#3a4a5a'}" stroke-width="${walked ? 2.6 : 1.6}" stroke-dasharray="${walked ? '' : '4 3'}"/>`;
  }));
  for (let f = 0; f < FLOORS; f++) S.map[f].forEach((node, i) => {
    const isNext = nextSet.has(f + ':' + i);
    const isCur = S.pos && S.pos.floor === f && S.pos.idx === i;
    const r = node.type === 'boss' ? 14 : 10;
    const fill = isCur ? '#d4a017' : node.done ? '#3d5a3a' : isNext ? '#5a4a14' : '#1d2a38';
    const stroke = isCur ? '#ffe9a8' : node.type === 'boss' ? '#ffb43c' : node.type === 'elite' ? '#c84a4a' : '#5a6d80';
    const label = node.type === 'boss' ? 'THE NINTH BELL' : (node.name.length > 15 ? node.name.slice(0, 14) + '…' : node.name);
    svg += `<g class="mapnode ${isNext ? 'next' : ''}" ${isNext ? `data-room="${f}:${i}"` : ''}>
      <circle class="ring" cx="${X(node.x)}" cy="${Y(f)}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
      <g transform="translate(${X(node.x) - 7},${Y(f) - 7}) scale(0.583)" color="${isCur ? '#3a2a04' : '#e9e2d0'}">${ROOM_ICON[node.type].replace(/<svg[^>]*>|<\/svg>/g, '')}</g>
      <text class="maplabel ${node.type === 'boss' ? 'boss' : isNext ? 'next' : node.done ? 'done' : ''}" x="${X(node.x)}" y="${Y(f) + r + 10}" text-anchor="middle">${label}</text>
    </g>`;
  });
  svg += '</svg>';
  $('#mapwrap').innerHTML = svg;
  $('#mapnote').textContent = S.screen === 'choose' ? '— click a glowing room' : '16 floors to the bell';
  document.querySelectorAll('[data-room]').forEach(el => el.onclick = () => { const [f, i] = el.dataset.room.split(':').map(Number); sfx.click(); enterRoom(f, i); });
  const counts = {};
  S.deck.forEach(c => { const k = c.id + (c.up ? '+' : ''); counts[k] = (counts[k] || 0) + 1; });
  const rows = Object.entries(counts).sort((a, b) => CARD[a[0].replace('+', '')].cost - CARD[b[0].replace('+', '')].cost || a[0].localeCompare(b[0]))
    .map(([k, n]) => { const d = CARD[k.replace('+', '')]; return `<div class="drow"><span class="rar-${d.rarity}">${d.cost} · ${d.name}${k.endsWith('+') ? '+' : ''}</span><span class="cnt">×${n}</span></div>`; }).join('');
  $('#decklist').innerHTML = rows;
  $('#decknote').textContent = S.deck.length + ' cards · ' + Object.keys(counts).length + ' distinct';
}
function logHTML() {
  return S.log.slice(-4).map((l, i, a) => `<div class="${i === a.length - 1 ? 'new' : ''} ${l.cls}">${l.html}</div>`).join('');
}
function renderStage() {
  const st = $('#stage');
  if (S.screen === 'title') {
    st.innerHTML = `<div class="panel">
      <div class="titlefig">${figure('wren', '')}</div>
      <h2>THE NINTH BELL</h2>
      <p class="lead">Wren Halloway, last bell-ringer of Saint Vesper, climbs the flooded belfry —
      <b>16 floors</b> of named rooms on a branching map, a deck of <b>38 named cards</b>,
      <b>16 named foes</b> with readable intents, elites, relics, potions, shops, rests and events.
      At the top waits the <b>Mother of Bells</b>. Ring her down, or drown trying.</p>
      <p class="lead">Play cards with mouse or keys <kbd>1</kbd>–<kbd>9</kbd>, end turn with <kbd>E</kbd>, view deck with <kbd>D</kbd>.
      Watch enemy <b>intents</b>: Attack, Defend, Buff, Debuff, Poison, Charging.</p>
      <div class="choices">
        <input class="seed" id="seedin" value="${S.seed}" aria-label="seed">
        <button class="bigbtn" id="startbtn">Begin the climb<span class="bsub">same seed = same tower</span></button>
      </div></div>`;
    $('#startbtn').onclick = () => { sfx.bell(); startRun(parseInt($('#seedin').value, 10) || 1); };
    return;
  }
  if (S.screen === 'choose') {
    const next = nextNodes();
    st.innerHTML = `<div id="banner"><h1>${S.pos ? S.map[S.pos.floor][S.pos.idx].name : 'The Drowned Door'}</h1>
      <span class="sub">${S.pos ? 'Floor ' + (S.pos.floor + 1) + ' cleared. The stair splits above you.' : 'Floor 1 waits above the floodwater.'}</span></div>
      <div class="panel">
        <h2>Choose your next room</h2>
        <p class="lead">HP <b>${S.hp}/${S.maxhp}</b> · Gold <b>${S.gold}</b> · Deck <b>${S.deck.length} cards</b> ·
        Relics <b>${S.relics.length}</b> · Potions <b>${S.potions.length}</b>. The map on the left ends at <b>THE NINTH BELL</b>, floor 16.</p>
        <div class="choices">${next.map(n => `<button class="bigbtn" data-next="${n.floor}:${n.idx}">${n.node.name}
          <span class="bsub">Floor ${n.floor + 1} · ${n.node.type === 'boss' ? 'FINAL BOSS — the run ends here' : n.node.type}</span></button>`).join('')}</div>
        <div id="log" style="width:820px;flex:none">${logHTML()}</div>
      </div>`;
    document.querySelectorAll('[data-next]').forEach(el => el.onclick = () => { const [f, i] = el.dataset.next.split(':').map(Number); enterRoom(f, i); });
    return;
  }
  if (S.screen === 'combat') {
    const c = S.combat;
    const targetable = S.selectedCard >= 0 || S.selectedPotion >= 0;
    st.innerHTML = `
      <div id="banner"><h1>${c.node.name}</h1><span class="sub">Floor ${S.pos.floor + 1} · ${c.node.type === 'boss' ? 'the run ends here' : c.node.type}</span>
        <span class="turn">TURN ${c.turn}</span></div>
      <div id="enemies">${c.enemies.map((e, i) => e.dead ? '' : `
        <div class="enemy ${e.def.tier === 'boss' ? 'boss' : ''} ${targetable ? 'targetable' : ''} ${e.shake ? 'shake' : ''} ${e.flash ? 'flash' : ''}" data-enemy="${i}">
          ${intentHTML(e)}
          <div class="eportrait">${figure(e.def.art, e.def.color)}</div>
          <div class="ename">${e.name}</div>
          <div class="ehpbar"><div style="width:${Math.max(0, 100 * e.hp / e.maxhp)}%"></div><span>${Math.max(0, e.hp)} / ${e.maxhp} HP</span></div>
          <div class="badges">${badgesHTML(e)}</div>
        </div>`).join('')}</div>
      <div id="midrow">
        <div id="playerbox">${figure('wren', '')}
          <div><div class="pname">Wren Halloway</div><div class="prole">last bell-ringer of Saint Vesper</div>
          <div class="badges" style="justify-content:flex-start">${badgesHTML(c, true) || '<span class="badge">no status</span>'}</div></div>
          <div class="energyorb"><span class="enum">${c.energy}/${c.maxEnergy}</span><span class="elbl">ENERGY</span></div>
        </div>
        <div id="log">${logHTML()}</div>
        <button id="endturn" ${S.busy ? 'disabled' : ''}>END<br>TURN [E]</button>
      </div>
      <div id="handrow">
        <div class="pile"><div class="pcard" id="drawpile"><span class="pnum">${c.draw.length}</span></div><div class="plbl">Draw pile</div></div>
        <div id="hand">${c.hand.map((card, i) => cardHTML(card,
          `data-card="${i}" ${CARD[card.id].cost > c.energy || S.busy ? 'disabled' : ''} ${S.selectedCard === i ? 'class="card selected"' : ''}`, i + 1)).join('') || '<p class="hint">Hand empty — end the turn.</p>'}</div>
        <div class="pile"><div class="pcard" id="discardpile"><span class="pnum">${c.discard.length}</span></div><div class="plbl">Discard · ${c.exhaust.length} exh.</div></div>
      </div>`;
    // fix selected class merge (cardHTML already sets class) — re-apply:
    if (S.selectedCard >= 0) { const el = st.querySelector(`[data-card="${S.selectedCard}"]`); if (el) el.classList.add('selected'); }
    st.querySelectorAll('[data-card]').forEach(el => el.onclick = () => playCard(+el.dataset.card));
    st.querySelectorAll('[data-enemy]').forEach(el => el.onclick = () => {
      const i = +el.dataset.enemy;
      if (S.selectedCard >= 0) playCard(S.selectedCard, i);
      else if (S.selectedPotion >= 0) usePotion(S.selectedPotion, i);
    });
    $('#endturn').onclick = endTurn;
    $('#drawpile').onclick = () => showDeckModal('Draw pile — ' + c.draw.length + ' cards (shuffled order hidden)', c.draw);
    $('#discardpile').onclick = () => showDeckModal('Discard pile — ' + c.discard.length + ' cards', c.discard);
    c.enemies.forEach(e => { e.shake = false; e.flash = false; });
    placeFloats();
    return;
  }
  if (S.screen === 'reward') {
    const r = S.reward;
    st.innerHTML = `<div id="banner"><h1>Victory — ${S.map[S.pos.floor][S.pos.idx].name}</h1>
      <span class="sub">Floor ${S.pos.floor + 1} cleared</span></div>
      <div class="panel">
        <h2>Spoils: +${r.gold} gold${r.potion ? ' · ' + POTION[r.potion].name : ''}${r.relic ? ' · relic: ' + RELIC[r.relic].name : ''}</h2>
        <p class="lead">${r.tookCard ? 'Card added to your deck.' : 'Choose <b>1 of 3 cards</b> to add to your deck (' + S.deck.length + ' cards), or skip.'}</p>
        <div class="choices">${r.cards.map(id => cardHTML({ id, up: false }, `data-reward="${id}" ${r.tookCard ? 'disabled' : ''}`)).join('')}</div>
        <div class="choices">
          <button class="bigbtn" id="skipbtn">${r.tookCard ? 'Climb on' : 'Skip — take no card'}<span class="bsub">choose the next room on the map</span></button>
          ${r.potion && !r.potionTaken ? `<button class="bigbtn" id="potbtn">Take ${POTION[r.potion].name}<span class="bsub">${POTION[r.potion].text}</span></button>` : ''}
        </div>
        <div id="log" style="width:820px;flex:none">${logHTML()}</div>
      </div>`;
    st.querySelectorAll('[data-reward]').forEach(el => el.onclick = () => {
      S.deck.push({ id: el.dataset.reward, up: false }); r.tookCard = true; sfx.coin();
      log(`<b>${CARD[el.dataset.reward].name}</b> added to your deck (${S.deck.length} cards).`); render();
    });
    const pb = $('#potbtn'); if (pb) pb.onclick = () => { S.potions.push(r.potion); r.potionTaken = true; sfx.potion(); render(); };
    $('#skipbtn').onclick = afterRoom;
    return;
  }
  if (S.screen === 'rest') {
    const heal = Math.round(S.maxhp * 0.3);
    st.innerHTML = `<div id="banner"><h1>${S.map[S.pos.floor][S.pos.idx].name}</h1><span class="sub">Floor ${S.pos.floor + 1} · rest site</span></div>
      <div class="panel"><div class="titlefig">${figure('wren', '')}</div>
      <h2>A dry landing, a lit candle</h2>
      <p class="lead">HP <b>${S.hp}/${S.maxhp}</b>. Rest, or hone one card in the candlelight.</p>
      <div class="choices">
        <button class="bigbtn" id="healbtn">Rest — heal ${heal} HP<span class="bsub">30% of max HP</span></button>
        <button class="bigbtn" id="upbtn">Upgrade a card<span class="bsub">choose from your ${S.deck.length}-card deck</span></button>
      </div></div>`;
    $('#healbtn').onclick = () => { S.hp = Math.min(S.maxhp, S.hp + heal); sfx.potion(); log(`Wren rests and heals ${heal} HP.`); afterRoom(); };
    $('#upbtn').onclick = () => { S.pending = 'upgradeCard'; S.screen = 'pickCard'; render(); };
    return;
  }
  if (S.screen === 'shop') {
    const sh = S.shop;
    st.innerHTML = `<div id="banner"><h1>${sh.node.name}</h1><span class="sub">Floor ${S.pos.floor + 1} · shop — you have ${S.gold} gold</span></div>
      <div class="panel" style="justify-content:flex-start;padding-top:6px">
      <div class="shopgrid">
        ${sh.cards.map((it, i) => `<div class="shopitem">${cardHTML({ id: it.id, up: false }, `data-shopcard="${i}" ${it.sold || S.gold < it.price ? 'disabled' : ''}`)}
          <span class="price ${S.gold < it.price ? 'cant' : ''}">${it.sold ? 'SOLD' : it.price + ' gold'}</span></div>`).join('')}
        ${sh.relics.map((it, i) => `<div class="shopitem"><button class="itemcard" data-shoprelic="${i}" ${it.sold || S.gold < it.price ? 'disabled' : ''}>
          <div class="iname">${RELIC[it.id].name}</div>${RELIC[it.id].text}</button>
          <span class="price ${S.gold < it.price ? 'cant' : ''}">${it.sold ? 'SOLD' : it.price + ' gold'}</span></div>`).join('')}
        ${sh.potions.map((it, i) => `<div class="shopitem"><button class="itemcard" data-shoppotion="${i}" ${it.sold || S.gold < it.price || S.potions.length >= 3 ? 'disabled' : ''}>
          <div class="iname">${POTION[it.id].name}</div>${POTION[it.id].text}</button>
          <span class="price ${S.gold < it.price ? 'cant' : ''}">${it.sold ? 'SOLD' : it.price + ' gold'}</span></div>`).join('')}
        <div class="shopitem"><button class="itemcard" id="removebtn" ${sh.removed || S.gold < sh.removePrice ? 'disabled' : ''}>
          <div class="iname">Card Removal</div>Widow Fenn burns one card from your deck, no questions.</button>
          <span class="price ${S.gold < sh.removePrice ? 'cant' : ''}">${sh.removed ? 'DONE' : sh.removePrice + ' gold'}</span></div>
      </div>
      <button class="bigbtn" id="leavebtn">Leave the stall<span class="bsub">choose the next room on the map</span></button>
      </div>`;
    st.querySelectorAll('[data-shopcard]').forEach(el => el.onclick = () => { const it = sh.cards[+el.dataset.shopcard]; S.gold -= it.price; it.sold = true; S.deck.push({ id: it.id, up: false }); sfx.coin(); render(); });
    st.querySelectorAll('[data-shoprelic]').forEach(el => el.onclick = () => { const it = sh.relics[+el.dataset.shoprelic]; S.gold -= it.price; it.sold = true; gainRelic(it.id); sfx.coin(); render(); });
    st.querySelectorAll('[data-shoppotion]').forEach(el => el.onclick = () => { const it = sh.potions[+el.dataset.shoppotion]; S.gold -= it.price; it.sold = true; S.potions.push(it.id); sfx.potion(); render(); });
    $('#removebtn').onclick = () => { S.gold -= sh.removePrice; sh.removed = true; S.pending = 'removeCardShop'; S.screen = 'pickCard'; render(); };
    $('#leavebtn').onclick = afterRoom;
    return;
  }
  if (S.screen === 'event') {
    const ev = S.event;
    st.innerHTML = `<div id="banner"><h1>${S.map[S.pos.floor][S.pos.idx].name}</h1><span class="sub">Floor ${S.pos.floor + 1} · event</span></div>
      <div class="panel">
        <div class="titlefig">${figure(ev.art, '#7d8ca3')}</div>
        <h2>${ev.title}</h2><p class="lead">${ev.body}</p>
        <div class="choices">${ev.choices.map((ch, i) => `<button class="bigbtn" data-choice="${i}">${ch.label}<span class="bsub">${ch.detail}</span></button>`).join('')}</div>
      </div>`;
    st.querySelectorAll('[data-choice]').forEach(el => el.onclick = () => { sfx.bell(); applyEventFx(ev.choices[+el.dataset.choice].fx); });
    return;
  }
  if (S.screen === 'pickCard') {
    const titles = { upgradeCard: 'Choose a card to upgrade', removeCard: 'Choose a card to remove', removeCardShop: 'Choose a card for Widow Fenn to burn' };
    st.innerHTML = `<div class="panel" style="justify-content:flex-start">
      <h2>${titles[S.pending] || 'Choose a card'}</h2>
      <div class="deckgrid">${S.deck.map((card, i) => cardHTML(card, `data-pick="${i}" ${S.pending === 'upgradeCard' && card.up ? 'disabled' : ''}`)).join('')}</div>
    </div>`;
    st.querySelectorAll('[data-pick]').forEach(el => el.onclick = () => {
      const i = +el.dataset.pick;
      if (S.pending === 'upgradeCard') { S.deck[i].up = true; log(`<b>${CARD[S.deck[i].id].name}+</b> honed by candlelight.`); sfx.bell(); afterRoom(); }
      else { const [gone] = S.deck.splice(i, 1); log(`<b>${CARD[gone.id].name}</b> leaves your deck (${S.deck.length} cards).`); if (S.pending === 'removeCardShop') { S.screen = 'shop'; render(); } else afterRoom(); }
      S.pending = null;
    });
    return;
  }
  if (S.screen === 'won' || S.screen === 'dead') {
    const won = S.screen === 'won', stt = S.stats;
    st.innerHTML = `<div class="panel">
      <div class="titlefig">${figure(won ? 'mother' : 'wren', won ? '#d4a017' : '')}</div>
      <h2>${won ? 'THE NINTH BELL RINGS TRUE' : 'THE FLOOD TAKES ANOTHER RINGER'}</h2>
      <p class="lead">${won
        ? 'The Mother of Bells cracks along her oldest seam and tolls herself silent. Below, the river of Saint Vesper turns, politely, and goes back down the stairs. Wren Halloway rings the dawn in.'
        : `Wren falls on floor ${S.pos ? S.pos.floor + 1 : 1} of 16, ${S.pos ? 'in ' + S.map[S.pos.floor][S.pos.idx].name : ''}. The belfry keeps her name in the plaster now.`}</p>
      <div class="statgrid">
        <span>Floors climbed <b>${S.pos ? S.pos.floor + 1 : 0}/16</b></span><span>Rooms cleared <b>${stt.rooms}</b></span>
        <span>Foes felled <b>${stt.kills}</b></span><span>Cards played <b>${stt.cardsPlayed}</b></span>
        <span>Damage dealt <b>${stt.dmgDealt}</b></span><span>Damage taken <b>${stt.dmgTaken}</b></span>
        <span>Gold earned <b>${stt.goldEarned}</b></span><span>Turns <b>${stt.turns}</b></span>
        <span>Deck <b>${S.deck.length} cards</b></span><span>Relics <b>${S.relics.length}</b></span>
        <span>HP left <b>${S.hp}/${S.maxhp}</b></span><span>Seed <b>${S.seed}</b></span>
      </div>
      <p class="hint">Final deck: ${[...new Set(S.deck.map(c => CARD[c.id].name + (c.up ? '+' : '')))].join(' · ')}</p>
      <div class="choices">
        <button class="bigbtn" id="againbtn">Climb again — same seed ${S.seed}</button>
        <button class="bigbtn" id="newbtn">New tower — random seed</button>
      </div></div>`;
    $('#againbtn').onclick = () => startRun(S.seed);
    $('#newbtn').onclick = () => startRun(Math.floor(Math.random() * 900000) + 1000);
    return;
  }
}
function placeFloats() {
  if (!S.floats.length) return;
  const floats = S.floats; S.floats = [];
  for (const f of floats) {
    const host = f.target === 'player' ? $('#playerbox') : document.querySelector(`[data-enemy="${S.combat.enemies.indexOf(f.target)}"] .eportrait`);
    if (!host) continue;
    host.style.position = 'relative';
    const el = document.createElement('div');
    el.className = 'floatnum ' + f.cls; el.textContent = f.text;
    host.appendChild(el);
    setTimeout(() => el.remove(), 1050);
  }
}
function showDeckModal(title, cards) {
  const m = $('#modal');
  const sorted = [...cards].sort((a, b) => CARD[a.id].cost - CARD[b.id].cost || CARD[a.id].name.localeCompare(CARD[b.id].name));
  m.innerHTML = `<h2>${title}</h2><div class="deckgrid">${sorted.map(c => cardHTML(c, 'disabled')).join('') || '<p class="hint">Empty.</p>'}</div>
    <button class="bigbtn close" id="modalclose">Close [Esc]</button>`;
  m.classList.add('open');
  $('#modalclose').onclick = () => m.classList.remove('open');
}
function render() { renderTopbar(); renderSidebar(); renderStage(); }

// ---------- keyboard ----------
document.addEventListener('keydown', ev => {
  if (!S) return;
  if (ev.key === 'Escape') { $('#modal').classList.remove('open'); S.selectedCard = -1; S.selectedPotion = -1; if (S.screen === 'combat') render(); return; }
  if (ev.key === 'd' || ev.key === 'D') { showDeckModal('Your deck — ' + S.deck.length + ' cards', S.deck); return; }
  if (S.screen !== 'combat' || S.busy) return;
  if (ev.key === 'e' || ev.key === 'E' || ev.key === ' ') { ev.preventDefault(); endTurn(); return; }
  const n = parseInt(ev.key, 10);
  if (n >= 1 && n <= 9 && S.combat.hand[n - 1]) playCard(n - 1);
});

// ---------- screenshot staging (?shot=cover|reward|shop|boss&seed=N) ----------
function stageShot(name, seed) {
  S = freshState(seed);
  S.map = genMap();
  // a believable mid-run deck: 18 named cards, 4 relics, 3 potions
  S.deck = ['tolling-strike','tolling-strike','tolling-strike','brace-rope','brace-rope','brace-rope',
    'clapper-jab','shatter-note','counterweight','wet-ledger','double-peal','sandbag-wall',
    'bell-founders-grip','tar-flask','pigeon-flurry','candle-guard','nine-tolls','iron-shoulder']
    .map((id, i) => ({ id, up: i === 7 || i === 16 }));
  S.relics = ['brass-key', 'spare-clapper', 'tide-chart', 'pilgrim-flask'];
  S.potions = ['ember-tonic', 'warding-salt', 'clear-water'];
  S.gold = 143; S.hp = 57; S.maxhp = 75;
  S.stats = { kills: 11, cardsPlayed: 64, dmgDealt: 412, dmgTaken: 96, goldEarned: 388, turns: 31, rooms: 8 };
  const markPath = upto => { // light a walked path up to floor `upto`
    let idx = 0;
    for (let f = 0; f <= upto; f++) { S.map[f][idx].done = true; if (f < upto) idx = S.map[f][idx].edges[0]; }
    S.pos = { floor: upto, idx };
    return S.map[upto][idx];
  };
  if (name === 'cover') {
    const node = markPath(8); node.type = 'combat'; node.name = 'Clock Room';
    startCombat(node);
    const c = S.combat;
    c.enemies = ['rust-knight', 'candle-wraith', 'belfry-bat'].map(spawnEnemy);
    Object.assign(c.enemies[0], { hp: 24, maxhp: 34, block: 10, vuln: 2 });
    c.enemies[0].intent = { name: 'Corroded Slash', kind: 'atk', val: 9, hits: 1 };
    Object.assign(c.enemies[1], { hp: 15, maxhp: 20, poison: 3 });
    c.enemies[1].intent = { name: 'Snuff', kind: 'debuff', val: 2, hits: 1 };
    Object.assign(c.enemies[2], { hp: 12, maxhp: 14 });
    c.enemies[2].intent = { name: 'Dive Twice', kind: 'atk', val: 3, hits: 2 };
    c.turn = 3; c.energy = 3; c.block = 8; c.str = 1;
    c.hand = ['shatter-note', 'counterweight', 'wet-ledger', 'double-peal', 'sandbag-wall'].map((id, i) => ({ id, up: i === 0 }));
    c.draw = S.deck.slice(0, 8); c.discard = S.deck.slice(8, 13); c.exhaust = [{ id: 'second-wind', up: false }];
    S.log = [
      { html: 'Rust Knight raises its shield: +10 Block.', cls: '' },
      { html: 'Wren plays <b>Bellfounder\u2019s Grip</b>: +2 Strength.', cls: '' },
      { html: 'Candle Wraith takes 3 venom damage.', cls: '' },
      { html: '— Turn 3. Rust Knight is Vulnerable 2: strike now.', cls: 'new' },
    ];
  } else if (name === 'reward') {
    const node = markPath(7); node.type = 'elite'; node.name = 'Hall of the Drowned';
    S.hp = 44; S.gold = 231; S.relics.push('wax-earplugs');
    S.reward = { gold: 68, cards: ['vesper-cataclysm', 'drowned-choir', 'saints-knuckle'], potion: 'venom-vial', relic: 'wax-earplugs', tookCard: false };
    S.screen = 'reward';
    S.log = [
      { html: '<b>Sister Mercy, the Drowned</b> collapses into the floodwater.', cls: '' },
      { html: 'Relic gained: <b>Wax Earplugs</b> — take 1 less damage from every hit.', cls: 'gold' },
      { html: 'Victory in Hall of the Drowned. +68 gold.', cls: 'gold' },
    ];
  } else if (name === 'shop') {
    const node = markPath(10); node.type = 'shop'; node.name = 'Widow Fenn\u2019s Stall';
    S.gold = 212; S.hp = 61;
    S.shop = {
      node,
      cards: [{ id: 'nine-tolls', price: 158, sold: false }, { id: 'funeral-march', price: 79, sold: false },
              { id: 'golden-clapper', price: 149, sold: false }, { id: 'pilgrims-step', price: 52, sold: false }],
      relics: [{ id: 'gilded-rope', price: 165, sold: false }, { id: 'iron-lung', price: 152, sold: false }],
      potions: [{ id: 'second-breath', price: 55, sold: false }, { id: 'mending-oil', price: 58, sold: false }],
      removePrice: 75, removed: false,
    };
    S.screen = 'shop';
    S.log = [{ html: 'Widow Fenn: “Dry goods, drowned prices, no refunds.”', cls: '' }];
  } else if (name === 'boss') {
    const node = markPath(15);
    S.hp = 49; S.maxhp = 87; S.gold = 96;
    S.relics.push('ninth-bell-shard', 'saints-fingerbone');
    S.deck.push({ id: 'vesper-cataclysm', up: true }, { id: 'heart-of-bronze', up: false });
    startCombat(node);
    const c = S.combat;
    c.enemies = ['mother-of-bells', 'drowned-acolyte'].map(spawnEnemy);
    Object.assign(c.enemies[0], { hp: 121, maxhp: 168, block: 20, str: 2 });
    c.enemies[0].intent = { name: 'Ninth Toll', kind: 'charge', val: 30, hits: 1 };
    Object.assign(c.enemies[1], { hp: 18, maxhp: 24 });
    c.enemies[1].intent = { name: 'Wet Slap', kind: 'atk', val: 7, hits: 1 };
    c.turn = 6; c.energy = 3; c.block = 14; c.str = 3;
    c.hand = ['nine-tolls', 'vesper-cataclysm', 'iron-shoulder', 'wet-ledger', 'executioners-rope'].map((id, i) => ({ id, up: i === 0 || i === 1 }));
    c.draw = S.deck.slice(0, 9); c.discard = S.deck.slice(9, 15); c.exhaust = [{ id: 'oath-of-silence', up: false }];
    S.log = [
      { html: 'The Mother of Bells tolls, and a drowned acolyte climbs the stair!', cls: 'bad' },
      { html: 'Wren plays <b>Heart of Bronze</b>: +3 Strength, +8 Block.', cls: '' },
      { html: '— Turn 6. The Ninth Toll lands next turn for 30. End her first.', cls: 'new' },
    ];
  }
  render();
}

// ---------- boot ----------
const seedParam = parseInt(params.get('seed') || '7', 10) || 7;
if (params.has('shot')) {
  stageShot(params.get('shot'), seedParam);
} else if (params.has('autotest')) {
  startRun(42);
  const results = [];
  try {
    const first = nextNodes()[0];
    enterRoom(first.floor, first.idx);
    results.push('entered:' + S.screen + ':' + S.combat.enemies.map(e => e.name).join(','));
    let playable = S.combat.hand.findIndex(card => CARD[card.id].type === 'Attack' && CARD[card.id].cost <= S.combat.energy);
    if (playable < 0) playable = S.combat.hand.findIndex(card => CARD[card.id].cost <= S.combat.energy);
    const before = S.combat.enemies[0].hp;
    playCard(playable, 0);
    results.push('played:' + (S.stats.cardsPlayed === 1) + ':enemyHp ' + before + '->' + S.combat.enemies[0].hp);
    endTurn().then(() => {
      results.push('afterEndTurn:turn=' + S.combat.turn + ':hand=' + S.combat.hand.length + ':screen=' + S.screen);
      S.combat.enemies.forEach(e => { if (!e.dead) dealDamage(e, 999); });
      checkCombatEnd();
      results.push('afterKill:screen=' + S.screen + ':rewardCards=' + (S.reward ? S.reward.cards.length : 0));
      if (S.screen === 'reward') { S.deck.push({ id: S.reward.cards[0], up: false }); afterRoom(); }
      const nxt = nextNodes()[0];
      results.push('chooseNext:' + S.screen + ':' + nxt.node.name + ' floor ' + (nxt.floor + 1));
      enterRoom(nxt.floor, nxt.idx);
      results.push('enteredNext:screen=' + S.screen + ':floor=' + (S.pos.floor + 1));
      document.title = 'AUTOTEST ' + results.join(' | ');
      const div = document.createElement('div'); div.id = 'autotest-result';
      div.textContent = 'AUTOTEST ' + results.join(' | ');
      document.body.appendChild(div);
    });
  } catch (err) {
    document.title = 'AUTOTEST ERROR ' + err.message;
  }
} else {
  S = freshState(seedParam);
  S.map = genMap();
  render();
}
