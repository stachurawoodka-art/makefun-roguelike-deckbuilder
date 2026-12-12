// STARLIT ABYSS engine — pure, deterministic, DOM-free game logic.
// The same code runs in the browser and under Node for the logic tests.
// All randomness flows from one seeded PRNG stored on the run state,
// so a seed always replays the same dive.

import { ACTS, CARDS, CARD_POOL, CHARACTERS, ENEMIES, EVENTS, POTIONS, RELICS } from './data.js';

export function hashSeed(text) {
let h = 2166136261 >>> 0;
const s = String(text);
for (let i = 0; i < s.length; i++) {
h ^= s.charCodeAt(i);
h = Math.imul(h, 16777619);
}
return h >>> 0;
}

export function nextRand(g) {
// mulberry32 step, state kept on the run so saves/tests stay exact.
g.rngState = (g.rngState + 0x6d2b79f5) >>> 0;
let t = g.rngState;
t = Math.imul(t ^ (t >>> 15), t | 1);
t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export function randInt(g, lo, hi) {
return lo + Math.floor(nextRand(g) * (hi - lo + 1));
}

export function pick(g, arr) {
return arr[Math.floor(nextRand(g) * arr.length)];
}

export function shuffle(g, arr) {
const a = arr.slice();
for (let i = a.length - 1; i > 0; i--) {
const j = Math.floor(nextRand(g) * (i + 1));
const tmp = a[i]; a[i] = a[j]; a[j] = tmp;
}
return a;
}

export function cardDef(instance) {
const base = CARDS[instance.id];
if (!instance.up) return base;
return Object.assign({}, base, base.up || {}, { name: base.name + '+', text: base.textUp || base.text });
}

export function makeCard(id, up) {
return { uid: Math.floor(Math.random() * 0) + makeCard.nextUid++, id, up: !!up };
}
makeCard.nextUid = 1;

export function relicHook(g, key) {
let total = 0;
for (const id of g.relics) {
const hook = RELICS[id] && RELICS[id].hook;
if (hook && hook[key]) total += hook[key];
}
return total;
}

export function createRun(seedText, charId) {
const ch = CHARACTERS.find((c) => c.id === charId) || CHARACTERS[0];
const g = {
seedText: String(seedText),
rngState: hashSeed(seedText + '|' + ch.id),
charId: ch.id,
screen: 'map',
act: 0,
floor: 0,
hp: ch.maxHp,
maxHp: ch.maxHp,
gold: 99,
deck: ch.deck.map((id) => makeCard(id)),
relics: [ch.relic],
potions: [ch.potion, null, null],
map: null,
currentNodeId: -1,
combat: null,
reward: null,
shop: null,
event: null,
restUsed: false,
reviveUsed: false,
log: ['The ledger opens. Dive, ' + ch.name + '.'],
fx: [],
stats: {
turns: 0, cardsPlayed: 0, damageDealt: 0, damageTaken: 0,
goldEarned: 0, fightsWon: 0, elitesSlain: 0, bossesSlain: 0,
potionsUsed: 0, cardsAdded: 0, floorsClimbed: 0, biggestHit: 0,
},
result: null,
};
g.map = genMap(g, 0);
return g;
}

export function genMap(g, act) {
// 8 rows: entry fights at the bottom, boss alone at the top.
// Each node links to 1-2 nodes in the row above; the player picks a path.
const rows = 8;
const nodes = [];
let id = 0;
const rowNodes = [];
for (let r = 0; r < rows; r++) {
const count = r === rows - 1 ? 1 : r === 0 ? 3 : randInt(g, 3, 4);
const row = [];
for (let c = 0; c < count; c++) {
const node = {
id: id++, row: r, col: c,
x: count === 1 ? 0.5 : 0.14 + (0.72 * c) / (count - 1) + (nextRand(g) - 0.5) * 0.05,
y: r / (rows - 1),
type: 'combat', visited: false, next: [],
};
nodes.push(node);
row.push(node);
}
rowNodes.push(row);
}
for (let r = 0; r < rows - 1; r++) {
const above = rowNodes[r + 1];
for (const node of rowNodes[r]) {
const sorted = above.slice().sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
node.next.push(sorted[0].id);
if (sorted[1] && nextRand(g) < 0.55) node.next.push(sorted[1].id);
}
// Guarantee every node above is reachable from somewhere below.
for (const up of above) {
if (!rowNodes[r].some((n) => n.next.includes(up.id))) {
const nearest = rowNodes[r].slice().sort((a, b) => Math.abs(a.x - up.x) - Math.abs(b.x - up.x))[0];
nearest.next.push(up.id);
}
}
}
for (const node of nodes) {
if (node.row === rows - 1) node.type = 'boss';
else if (node.row === 0) node.type = 'combat';
else if (node.row === rows - 2) node.type = nextRand(g) < 0.7 ? 'rest' : 'shop';
else {
const roll = nextRand(g);
if (roll < 0.42) node.type = 'combat';
else if (roll < 0.56) node.type = 'event';
else if (roll < 0.68) node.type = 'elite';
else if (roll < 0.80) node.type = 'rest';
else if (roll < 0.92) node.type = 'shop';
else node.type = 'treasure';
}
}
return { act, rows, nodes };
}

export function availableNodes(g) {
if (g.currentNodeId < 0) return g.map.nodes.filter((n) => n.row === 0);
const cur = g.map.nodes[g.currentNodeId];
return cur.next.map((id) => g.map.nodes[id]);
}

function log(g, text) {
g.log.push(text);
if (g.log.length > 60) g.log.shift();
}

function fx(g, kind, text, target) {
g.fx.push({ kind, text, target: target === undefined ? -1 : target });
}

export function gainGold(g, amount) {
g.gold += amount;
if (amount > 0) g.stats.goldEarned += amount;
}

export function heal(g, amount) {
const before = g.hp;
g.hp = Math.min(g.maxHp, g.hp + amount);
return g.hp - before;
}

export function gainRelic(g, id) {
if (!id || g.relics.includes(id)) return null;
g.relics.push(id);
const hook = RELICS[id].hook || {};
if (hook.maxHpOnTake) {
g.maxHp += hook.maxHpOnTake;
heal(g, hook.maxHpOnTake);
}
log(g, 'Relic gained: ' + RELICS[id].name + '.');
return id;
}

export function randomRelic(g) {
const pool = Object.keys(RELICS).filter((id) => !g.relics.includes(id));
return pool.length ? pick(g, pool) : null;
}

export function gainPotion(g, id) {
const slot = g.potions.indexOf(null);
if (slot < 0) return false;
g.potions[slot] = id || pick(g, Object.keys(POTIONS));
return true;
}

export function randomCardId(g, rarityBias) {
const roll = nextRand(g) + (rarityBias || 0);
const want = roll > 0.93 ? 'rare' : roll > 0.62 ? 'uncommon' : 'common';
let pool = CARD_POOL.filter((id) => CARDS[id].rarity === want);
if (!pool.length) pool = CARD_POOL;
return pick(g, pool);
}

function makeEnemy(g, defId, actScale) {
const def = ENEMIES[defId];
// Tier tuning: foes share the arena 2-3 at a time, so each one is
// tuned to fall in 2-4 good turns while their intents stay readable.
const tierHp = def.tier === 'boss' ? 0.55 : def.tier === 'elite' ? 0.7 : 0.62;
const hp = Math.round(randInt(g, def.hp[0], def.hp[1]) * tierHp * (1 + actScale * 0.14));
return {
defId, name: def.name, art: def.art, color: def.color, tier: def.tier,
hp, maxHp: hp, block: 0, str: 0, weak: 0, vuln: 0, poison: 0,
thorns: def.thorns || 0, regen: def.regen || 0,
patternIdx: randInt(g, 0, def.pattern.length - 1),
intent: null,
};
}

function rollIntent(g, enemy) {
const def = ENEMIES[enemy.defId];
const raw = def.pattern[enemy.patternIdx % def.pattern.length];
enemy.patternIdx++;
// Clone and tier-scale the numbers so intent pills always show truth.
const scale = enemy.tier === 'boss' ? 0.75 : enemy.tier === 'elite' ? 0.78 : 0.68;
enemy.intent = Object.assign({}, raw);
if (raw.val) enemy.intent.val = Math.max(2, Math.round(raw.val * scale));
}

export function intentText(enemy) {
const it = enemy.intent;
if (!it) return '...';
if (it.kind === 'attack') {
let dmg = it.val + enemy.str;
if (enemy.weak > 0) dmg = Math.floor(dmg * 0.75);
return '⚔ ' + dmg + (it.hits > 1 ? '×' + it.hits : '');
}
if (it.kind === 'defend') return '⬢ Block ' + it.val;
if (it.kind === 'buff') return '✦ ' + (it.label || 'Buff');
if (it.kind === 'debuff') return '☠ ' + (it.label || 'Debuff');
if (it.kind === 'curse') return '☠ ' + (it.label || 'Curse');
if (it.kind === 'summon') return '◎ ' + (it.label || 'Summon');
if (it.kind === 'heal') return '♥ Heal ' + it.val;
return it.kind;
}

export function startCombat(g, nodeType) {
const act = g.act;
let enemyIds = [];
if (nodeType === 'boss') {
enemyIds = [ACTS[act].boss];
} else if (nodeType === 'elite') {
const elites = Object.keys(ENEMIES).filter((id) => ENEMIES[id].tier === 'elite');
enemyIds = [pick(g, elites)];
if (nextRand(g) < 0.25) enemyIds.push(pick(g, ['gloom_jelly', 'ink_imp', 'lantern_eel']));
} else {
const normals = Object.keys(ENEMIES).filter((id) => ENEMIES[id].tier === 'normal');
const count = g.floor < 3 ? randInt(g, 1, 2) : nextRand(g) < 0.72 ? 2 : 3;
for (let i = 0; i < count; i++) enemyIds.push(pick(g, normals));
}
const ch = CHARACTERS.find((c) => c.id === g.charId);
const c = {
nodeType,
enemies: enemyIds.map((id) => makeEnemy(g, id, act)),
turn: 0,
energy: 0,
maxEnergy: ch.energy,
block: relicHook(g, 'blockStart'),
str: relicHook(g, 'strStart'),
weak: 0, vuln: 0, poison: 0,
thorns: relicHook(g, 'thornsStart'),
regen: 0,
powers: [],
drawPile: shuffle(g, g.deck.slice()),
hand: [], discardPile: [], exhaustPile: [],
over: false,
};
g.combat = c;
if (relicHook(g, 'healStart')) heal(g, relicHook(g, 'healStart'));
for (const e of c.enemies) rollIntent(g, e);
log(g, '— ' + c.enemies.map((e) => e.name).join(' + ') + ' —');
beginPlayerTurn(g);
g.screen = 'combat';
return c;
}

export function drawCards(g, n) {
const c = g.combat;
for (let i = 0; i < n; i++) {
if (c.hand.length >= 10) return;
if (!c.drawPile.length) {
if (!c.discardPile.length) return;
c.drawPile = shuffle(g, c.discardPile);
c.discardPile = [];
log(g, 'Discard pile reshuffled into the deck.');
}
c.hand.push(c.drawPile.pop());
}
}

function powerSum(g, key) {
let total = 0;
for (const p of g.combat.powers) if (p[key]) total += p[key];
return total;
}

export function beginPlayerTurn(g) {
const c = g.combat;
c.turn++;
g.stats.turns++;
c.block = c.turn === 1 ? c.block : 0;
c.energy = c.maxEnergy + powerSum(g, 'energyPerTurn');
if (c.turn === 1) c.energy += relicHook(g, 'energyTurn1');
if (c.regen > 0) heal(g, c.regen);
let draw = 5 + powerSum(g, 'drawPerTurn') + relicHook(g, 'drawPerTurn');
if (c.turn === 1) draw += relicHook(g, 'drawTurn1');
if (relicHook(g, 'echoBell') && c.hand.length === 0 && c.turn > 1) draw += 3;
drawCards(g, draw);
if (c.weak > 0) c.weak--;
if (c.vuln > 0) c.vuln--;
log(g, 'Turn ' + c.turn + ' — your move, diver.');
}

function damageEnemy(g, enemy, raw, isAttack) {
const c = g.combat;
let dmg = raw;
if (isAttack) {
dmg += c.str;
if (c.weak > 0) dmg = Math.floor(dmg * 0.75);
}
if (enemy.vuln > 0) dmg = Math.floor(dmg * 1.5);
dmg = Math.max(0, dmg);
const blocked = Math.min(enemy.block, dmg);
enemy.block -= blocked;
const dealt = dmg - blocked;
enemy.hp -= dealt;
g.stats.damageDealt += dealt;
if (dealt > g.stats.biggestHit) g.stats.biggestHit = dealt;
const idx = c.enemies.indexOf(enemy);
fx(g, dealt > 0 ? 'hit' : 'block', dealt > 0 ? '-' + dealt : 'BLOCKED', idx);
if (isAttack && enemy.thorns > 0 && enemy.hp > 0) {
damagePlayer(g, enemy.thorns, true);
}
if (enemy.hp <= 0) log(g, enemy.name + ' dissolves into starlight.');
checkCombatEnd(g);
return dealt;
}

export function damagePlayer(g, raw, ignoreBlock) {
const c = g.combat;
let dmg = raw;
if (c && c.vuln > 0 && !ignoreBlock) dmg = Math.floor(dmg * 1.5);
if (c && !ignoreBlock) {
const blocked = Math.min(c.block, dmg);
c.block -= blocked;
dmg -= blocked;
}
dmg = Math.max(0, dmg);
g.hp -= dmg;
g.stats.damageTaken += dmg;
fx(g, dmg > 0 ? 'hurt' : 'block', dmg > 0 ? '-' + dmg + ' HP' : 'BLOCKED', -2);
if (g.hp <= 0) {
if (relicHook(g, 'revive') && !g.reviveUsed) {
g.reviveUsed = true;
g.hp = 1;
log(g, 'The Comet Feather burns — you refuse to drown!');
fx(g, 'heal', 'REVIVED AT 1 HP', -2);
} else {
g.hp = 0;
endRun(g, false);
}
}
return dmg;
}

export function needsTarget(instance) {
const d = cardDef(instance);
return !!(d.dmg && !d.aoe) || !!(d.poison && !d.aoe) || !!(d.weak && !d.aoe) || !!(d.vuln && !d.aoe);
}

export function playCard(g, handIdx, targetIdx) {
const c = g.combat;
if (!c || c.over || g.screen !== 'combat') return { ok: false, why: 'no combat' };
const instance = c.hand[handIdx];
if (!instance) return { ok: false, why: 'no card' };
const d = cardDef(instance);
if (d.unplayable) return { ok: false, why: 'unplayable' };
if (d.cost > c.energy) return { ok: false, why: 'energy' };
const alive = c.enemies.filter((e) => e.hp > 0);
let target = null;
if (needsTarget(instance)) {
target = c.enemies[targetIdx];
if (!target || target.hp <= 0) target = alive[0];
if (!target) return { ok: false, why: 'no target' };
}
c.energy -= d.cost;
c.hand.splice(handIdx, 1);
g.stats.cardsPlayed++;
log(g, 'Played ' + d.name + (target ? ' → ' + target.name : '') + '.');
fx(g, 'card', d.name, target ? c.enemies.indexOf(target) : -2);
const venomBonus = relicHook(g, 'venomBonus');
const vulnBonus = relicHook(g, 'vulnBonus');
const applyTo = (enemy) => {
if (d.poison) enemy.poison += d.poison + venomBonus;
if (d.weak) enemy.weak += d.weak;
if (d.vuln) enemy.vuln += d.vuln + vulnBonus;
};
if (d.dmg) {
const hits = d.hits || 1;
const targets = d.aoe ? alive.slice() : [target];
for (let h = 0; h < hits; h++) {
for (const enemy of targets) {
if (enemy.hp > 0) damageEnemy(g, enemy, d.dmg, true);
}
}
const venomOnHit = powerSum(g, 'venomOnHit');
if (venomOnHit) {
for (const enemy of targets) if (enemy.hp > 0) enemy.poison += venomOnHit + venomBonus;
}
}
if (target && target.hp > 0) applyTo(target);
if (d.poisonAll) for (const e of alive) if (e.hp > 0) e.poison += d.poisonAll + venomBonus;
if (d.weakAll) for (const e of alive) if (e.hp > 0) e.weak += d.weakAll;
if (d.vulnAll) for (const e of alive) if (e.hp > 0) e.vuln += d.vulnAll + vulnBonus;
if (d.block) { c.block += d.block; fx(g, 'block', '+' + d.block + ' BLOCK', -2); }
if (d.str) { c.str += d.str; fx(g, 'buff', '+' + d.str + ' STR', -2); }
if (d.thorns) c.thorns += d.thorns;
if (d.regen) c.regen += d.regen;
if (d.heal) { const healed = heal(g, d.heal); fx(g, 'heal', '+' + healed + ' HP', -2); }
if (d.gold) { gainGold(g, d.gold); fx(g, 'gold', '+' + d.gold + ' GOLD', -2); }
if (d.energy) c.energy += d.energy;
if (d.selfHp) damagePlayer(g, d.selfHp, true);
if (d.power) {
c.powers.push(Object.assign({ name: d.name }, d.power));
if (d.power.str) c.str += d.power.str;
if (d.power.thorns) c.thorns += d.power.thorns;
if (d.power.regen) c.regen += d.power.regen;
fx(g, 'buff', 'POWER: ' + d.name, -2);
}
if (d.draw) drawCards(g, d.draw);
if (d.type === 'power' || d.exhaust) c.exhaustPile.push(instance);
else c.discardPile.push(instance);
checkCombatEnd(g);
return { ok: true };
}

export function usePotion(g, slot, targetIdx) {
const id = g.potions[slot];
if (!id) return { ok: false };
const c = g.combat;
if (id === 'healing_draught') {
heal(g, 18);
} else if (!c || g.screen !== 'combat') {
return { ok: false, why: 'combat only' };
} else if (id === 'starfire_flask') {
for (const e of c.enemies.slice()) if (e.hp > 0) damageEnemy(g, e, 14, false);
} else if (id === 'block_tonic') {
c.block += 14;
} else if (id === 'energy_elixir') {
c.energy += 2;
drawCards(g, 1);
} else if (id === 'venom_phial') {
for (const e of c.enemies) if (e.hp > 0) e.poison += 8;
} else if (id === 'strength_serum') {
c.str += 3;
}
g.potions[slot] = null;
g.stats.potionsUsed++;
log(g, 'Drank ' + POTIONS[id].name + '.');
fx(g, 'buff', POTIONS[id].name, -2);
checkCombatEnd(g);
return { ok: true };
}

export function endTurn(g) {
const c = g.combat;
if (!c || c.over) return;
c.discardPile.push(...c.hand);
c.hand = [];
// Venom ticks before the foes act.
for (const e of c.enemies) {
if (e.hp > 0 && e.poison > 0) {
e.hp -= e.poison;
g.stats.damageDealt += e.poison;
fx(g, 'poison', 'VENOM -' + e.poison, c.enemies.indexOf(e));
e.poison = Math.max(0, e.poison - 1);
if (e.hp <= 0) log(g, e.name + ' melts under its own venom.');
}
}
if (checkCombatEnd(g)) return;
for (const e of c.enemies) {
if (e.hp <= 0 || g.hp <= 0) continue;
e.block = 0;
if (e.regen > 0) e.hp = Math.min(e.maxHp, e.hp + e.regen);
const it = e.intent;
if (it.kind === 'attack') {
let dmg = it.val + e.str;
if (e.weak > 0) dmg = Math.floor(dmg * 0.75);
const hits = it.hits || 1;
for (let h = 0; h < hits; h++) {
damagePlayer(g, dmg, false);
if (c.thorns > 0 && e.hp > 0) {
e.hp -= c.thorns;
fx(g, 'hit', 'THORNS -' + c.thorns, c.enemies.indexOf(e));
}
if (g.hp <= 0) break;
}
log(g, e.name + ' attacks for ' + dmg + (hits > 1 ? '×' + hits : '') + '.');
} else if (it.kind === 'defend') {
e.block += it.val;
log(g, e.name + ' braces behind ' + it.val + ' Block.');
} else if (it.kind === 'buff') {
e.str += it.str || 0;
log(g, e.name + ': ' + (it.label || 'grows stronger') + '.');
} else if (it.kind === 'debuff') {
if (it.weak) c.weak += it.weak;
if (it.vuln) c.vuln += it.vuln;
log(g, e.name + ': ' + (it.label || 'a curse settles on you') + '.');
} else if (it.kind === 'curse') {
c.discardPile.push(makeCard('drowned_doubt'));
log(g, e.name + ' slips a Drowned Doubt into your discard.');
} else if (it.kind === 'summon') {
if (c.enemies.filter((x) => x.hp > 0).length < 3) {
const minion = makeEnemy(g, e.tier === 'boss' ? 'ink_imp' : 'gloom_jelly', g.act);
rollIntent(g, minion);
c.enemies.push(minion);
log(g, e.name + ' calls ' + minion.name + ' from the dark!');
}
} else if (it.kind === 'heal') {
e.hp = Math.min(e.maxHp, e.hp + it.val);
log(g, e.name + ' mends itself for ' + it.val + '.');
}
if (e.weak > 0) e.weak--;
if (e.vuln > 0) e.vuln--;
rollIntent(g, e);
}
if (g.hp <= 0) return;
if (checkCombatEnd(g)) return;
beginPlayerTurn(g);
}

export function checkCombatEnd(g) {
const c = g.combat;
if (!c || c.over) return c ? c.over : false;
if (g.hp <= 0) return true;
if (c.enemies.every((e) => e.hp <= 0)) {
c.over = true;
winCombat(g);
return true;
}
return false;
}

function winCombat(g) {
const c = g.combat;
g.stats.fightsWon++;
const isElite = c.nodeType === 'elite';
const isBoss = c.nodeType === 'boss';
if (isElite) g.stats.elitesSlain++;
if (isBoss) g.stats.bossesSlain++;
let gold = isBoss ? randInt(g, 90, 120) : isElite ? randInt(g, 55, 80) : randInt(g, 18, 38);
gold = Math.round(gold * (1 + relicHook(g, 'goldBonus')));
gainGold(g, gold);
const healAfter = relicHook(g, 'healAfterFight');
if (healAfter) heal(g, healAfter);
const choices = relicHook(g, 'rewardChoices') || 3;
const cards = [];
for (let i = 0; i < choices; i++) {
cards.push(makeCard(randomCardId(g, isElite || isBoss ? 0.14 : 0), nextRand(g) < 0.12));
}
g.reward = {
gold,
cards,
relic: isElite || isBoss ? randomRelic(g) : (nextRand(g) < 0.08 ? randomRelic(g) : null),
potion: nextRand(g) < (isElite ? 0.8 : 0.35) ? pick(g, Object.keys(POTIONS)) : null,
isElite, isBoss,
takenCard: false,
};
log(g, 'Victory. +' + gold + ' gold swept from the silt.');
g.screen = 'reward';
}

export function takeRewardCard(g, idx) {
const r = g.reward;
if (!r || r.takenCard) return false;
const card = r.cards[idx];
if (!card) return false;
g.deck.push(card);
g.stats.cardsAdded++;
r.takenCard = true;
log(g, 'Added ' + cardDef(card).name + ' to the ledger-deck.');
return true;
}

export function finishReward(g) {
const r = g.reward;
if (r) {
if (r.relic) gainRelic(g, r.relic);
if (r.potion) gainPotion(g, r.potion);
}
const wasBoss = r && r.isBoss;
g.reward = null;
g.combat = null;
if (wasBoss) {
if (g.act >= 2) {
endRun(g, true);
return;
}
g.act++;
g.currentNodeId = -1;
g.map = genMap(g, g.act);
heal(g, Math.round(g.maxHp * 0.3));
log(g, ACTS[g.act].name + ' — the water grows colder, the stars nearer.');
}
g.screen = 'map';
}

export function enterNode(g, nodeId) {
const node = g.map.nodes[nodeId];
if (!node) return false;
const allowed = availableNodes(g).some((n) => n.id === nodeId);
if (!allowed) return false;
node.visited = true;
g.currentNodeId = nodeId;
g.floor = g.act * 8 + node.row + 1;
g.stats.floorsClimbed++;
if (node.type === 'combat' || node.type === 'elite' || node.type === 'boss') {
startCombat(g, node.type);
} else if (node.type === 'rest') {
g.restUsed = false;
g.screen = 'rest';
log(g, 'A chart-room airlock. Breathe. Mend. Sharpen.');
} else if (node.type === 'shop') {
g.shop = genShop(g);
g.screen = 'shop';
log(g, 'The Sunken Bazaar: everything priced, nothing explained.');
} else if (node.type === 'event') {
g.event = { def: pick(g, EVENTS), resolved: null };
g.screen = 'event';
} else if (node.type === 'treasure') {
const gold = randInt(g, 45, 85);
gainGold(g, gold);
const relic = randomRelic(g);
g.reward = { gold, cards: [makeCard(randomCardId(g, 0.1)), makeCard(randomCardId(g, 0.1)), makeCard(randomCardId(g, 0.1))], relic, potion: pick(g, Object.keys(POTIONS)), isElite: false, isBoss: false, takenCard: false, treasure: true };
g.screen = 'reward';
log(g, 'A drowned strongbox! +' + gold + ' gold.');
}
return true;
}

export function genShop(g) {
const discount = 1 - relicHook(g, 'shopDiscount');
const price = (base) => Math.max(1, Math.round(base * discount));
const cards = [];
for (let i = 0; i < 5; i++) {
const id = randomCardId(g, 0.08);
const rarity = CARDS[id].rarity;
cards.push({ card: makeCard(id, nextRand(g) < 0.15), price: price(rarity === 'rare' ? 150 : rarity === 'uncommon' ? 95 : 55), sold: false });
}
const relics = [];
for (let i = 0; i < 2; i++) {
const id = randomRelic(g);
if (id && !relics.some((r) => r.id === id)) relics.push({ id, price: price(165), sold: false });
}
const potions = [];
for (let i = 0; i < 2; i++) potions.push({ id: pick(g, Object.keys(POTIONS)), price: price(48), sold: false });
return { cards, relics, potions, removePrice: price(75), removed: false };
}

export function buyShopItem(g, kind, idx) {
const shop = g.shop;
if (!shop) return { ok: false };
const item = shop[kind] && shop[kind][idx];
if (!item || item.sold) return { ok: false, why: 'sold' };
if (g.gold < item.price) return { ok: false, why: 'gold' };
g.gold -= item.price;
item.sold = true;
if (kind === 'cards') { g.deck.push(item.card); g.stats.cardsAdded++; }
if (kind === 'relics') gainRelic(g, item.id);
if (kind === 'potions') { if (!gainPotion(g, item.id)) { g.gold += item.price; item.sold = false; return { ok: false, why: 'potion slots full' }; } }
log(g, 'Bought for ' + item.price + ' gold. The vendor bows with all its eyes.');
return { ok: true };
}

export function restHeal(g) {
if (g.restUsed) return false;
g.restUsed = true;
const amount = Math.round(g.maxHp * 0.3) + relicHook(g, 'restHealBonus');
const healed = heal(g, amount);
log(g, 'Rested among the charts. Healed ' + healed + ' HP.');
return true;
}

export function restUpgrade(g, deckIdx) {
if (g.restUsed) return false;
const card = g.deck[deckIdx];
if (!card || card.up || CARDS[card.id].rarity === 'curse') return false;
card.up = true;
g.restUsed = true;
log(g, 'Upgraded ' + cardDef(card).name + ' by lantern light.');
return true;
}

export function removeCardAt(g, deckIdx) {
const removed = g.deck.splice(deckIdx, 1)[0];
if (removed) log(g, 'Tore ' + cardDef(removed).name + ' from the ledger.');
return removed || null;
}

export function resolveEventChoice(g, choiceIdx) {
const ev = g.event;
if (!ev || ev.resolved) return null;
const choice = ev.def.choices[choiceIdx];
if (!choice) return null;
const e = choice.effect || {};
const notes = [];
if (e.gold) {
if (e.gold < 0 && g.gold < -e.gold) {
notes.push('Not enough gold — the moment passes.');
ev.resolved = notes.join(' ');
return ev.resolved;
}
gainGold(g, e.gold);
notes.push((e.gold > 0 ? '+' : '') + e.gold + ' gold.');
}
if (e.gamble) {
if (g.gold < e.gamble) { ev.resolved = 'Not enough gold to wager.'; return ev.resolved; }
if (nextRand(g) < 0.5) { gainGold(g, e.gamble * 2); notes.push('The dice love you: +' + e.gamble * 2 + ' gold!'); }
else { g.gold -= e.gamble; notes.push('The reef takes its due: -' + e.gamble + ' gold.'); }
}
if (e.hp) { g.hp = Math.max(1, g.hp + e.hp); notes.push(e.hp + ' HP.'); }
if (e.heal) notes.push('Healed ' + heal(g, e.heal) + ' HP.');
if (e.maxHp) { g.maxHp += e.maxHp; notes.push('+' + e.maxHp + ' Max HP.'); }
if (e.curse) { g.deck.push(makeCard('drowned_doubt')); notes.push('A Drowned Doubt joins your deck.'); }
if (e.relic) { const id = randomRelic(g); if (id) { gainRelic(g, id); notes.push('Relic: ' + RELICS[id].name + '.'); } }
if (e.potion) { if (gainPotion(g)) notes.push('Gained a potion.'); else notes.push('Potion slots full.'); }
if (e.rareCard || e.uncommonCard) {
const pool = CARD_POOL.filter((id) => CARDS[id].rarity === (e.rareCard ? 'rare' : 'uncommon'));
const card = makeCard(pick(g, pool));
g.deck.push(card);
g.stats.cardsAdded++;
notes.push('Card gained: ' + cardDef(card).name + '.');
}
if (e.upgradeRandom) {
const pool = g.deck.filter((c) => !c.up && CARDS[c.id].rarity !== 'curse');
if (pool.length) { const c = pick(g, pool); c.up = true; notes.push('Upgraded ' + cardDef(c).name + '.'); }
}
if (e.removeStarter) {
const idx = g.deck.findIndex((c) => CARDS[c.id].rarity === 'starter');
if (idx >= 0) { notes.push('Removed ' + cardDef(g.deck[idx]).name + '.'); g.deck.splice(idx, 1); }
}
if (e.duplicate) {
const pool = g.deck.filter((c) => CARDS[c.id].rarity !== 'starter' && CARDS[c.id].rarity !== 'curse');
if (pool.length) { const c = pick(g, pool); g.deck.push(makeCard(c.id, c.up)); notes.push('Duplicated ' + cardDef(c).name + '.'); }
}
ev.resolved = notes.join(' ') || 'Nothing happens. The abyss shrugs.';
log(g, ev.def.title + ': ' + ev.resolved);
return ev.resolved;
}

export function scoreRun(g) {
const s = g.stats;
let score = 0;
score += s.floorsClimbed * 40;
score += s.fightsWon * 60;
score += s.elitesSlain * 180;
score += s.bossesSlain * 500;
score += Math.round(s.damageDealt * 0.6);
score += g.gold;
score += g.deck.length * 12;
score += g.relics.length * 90;
if (g.result && g.result.won) score += 1500 + g.hp * 10;
const grade = score >= 7500 ? 'S' : score >= 5500 ? 'A' : score >= 3800 ? 'B' : score >= 2200 ? 'C' : 'D';
return { score, grade };
}

export function endRun(g, won) {
g.result = { won, act: g.act, floor: g.floor };
g.screen = won ? 'victory' : 'defeat';
log(g, won ? 'The ledger balances. The stars come home.' : 'The ledger closes over you.');
}
