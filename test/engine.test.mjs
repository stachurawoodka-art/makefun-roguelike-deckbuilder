// STARLIT ABYSS logic tests — run with: node test/engine.test.mjs
// Exercises the pure engine: determinism, maps, combat math, statuses,
// rewards, shop, rest, events and a full simulated run to an ending.

import assert from 'node:assert';
import { CARDS, CARD_POOL, CHARACTERS, ENEMIES, EVENTS, POTIONS, RELICS } from '../game/src/data.js';
import {
availableNodes, createRun, endTurn, enterNode, finishReward, genMap,
makeCard, playCard, resolveEventChoice, restHeal, restUpgrade,
scoreRun, startCombat, takeRewardCard, usePotion, buyShopItem, genShop,
} from '../game/src/engine.js';

let passed = 0;
function check(name, fn) {
fn();
passed++;
console.log('ok - ' + name);
}

check('content counts meet the design brief', () => {
assert.equal(CHARACTERS.length, 3);
assert.ok(Object.keys(CARDS).length >= 40, 'cards: ' + Object.keys(CARDS).length);
assert.ok(CARD_POOL.length >= 36);
assert.ok(Object.keys(RELICS).length >= 12, 'relics: ' + Object.keys(RELICS).length);
assert.equal(Object.keys(POTIONS).length, 6);
assert.ok(Object.keys(ENEMIES).length >= 12);
assert.equal(EVENTS.length, 8);
for (const id of CARD_POOL) {
assert.ok(CARDS[id].text.length > 4, id + ' has rules text');
assert.ok(CARDS[id].textUp, id + ' has an upgraded form');
}
});

check('same seed and diver replay the identical chart', () => {
const a = createRun('ABYSS-1234', 'mira');
const b = createRun('ABYSS-1234', 'mira');
assert.deepEqual(
a.map.nodes.map((n) => [n.type, n.next.join(',')]),
b.map.nodes.map((n) => [n.type, n.next.join(',')]),
);
const c = createRun('ABYSS-9999', 'mira');
assert.notDeepEqual(a.map.nodes.map((n) => n.type), c.map.nodes.map((n) => n.type));
});

check('every chart is fully connected and ends in one boss', () => {
for (const seed of ['A-1', 'B-2', 'C-3', 'D-4', 'E-5']) {
const g = createRun(seed, 'orin');
for (let act = 0; act < 3; act++) {
const map = genMap(g, act);
assert.equal(map.nodes.filter((n) => n.type === 'boss').length, 1);
for (const node of map.nodes) {
if (node.row < map.rows - 1) assert.ok(node.next.length >= 1, 'node ' + node.id + ' links upward');
}
// Reachability: BFS from row 0 must touch every node.
const seen = new Set(map.nodes.filter((n) => n.row === 0).map((n) => n.id));
const queue = [...seen];
while (queue.length) {
const node = map.nodes[queue.shift()];
for (const next of node.next) if (!seen.has(next)) { seen.add(next); queue.push(next); }
}
assert.equal(seen.size, map.nodes.length, seed + ' act ' + act + ' fully reachable');
}
}
});

check('combat: energy, block, damage and intents resolve', () => {
const g = createRun('TEST-COMBAT', 'mira');
startCombat(g, 'combat');
const c = g.combat;
assert.equal(c.turn, 1);
assert.ok(c.hand.length >= 5, 'opening hand drawn');
assert.ok(c.energy >= 3);
for (const enemy of c.enemies) assert.ok(enemy.intent, 'every foe telegraphs intent');
// Force a known hand and verify exact math.
c.enemies = [Object.assign({}, c.enemies[0], {
name: 'Target Dummy', hp: 50, maxHp: 50, block: 0, str: 0, weak: 0, vuln: 0,
poison: 0, thorns: 0, regen: 0, intent: { kind: 'attack', val: 10 },
})];
c.hand = [makeCard('charted_jab'), makeCard('brass_guard')];
c.energy = 3;
c.str = 0;
c.weak = 0;
assert.equal(playCard(g, 0, 0).ok, true);
assert.equal(c.enemies[0].hp, 43, 'Charted Jab deals exactly 7');
assert.equal(playCard(g, 0, 0).ok, true);
assert.equal(c.block, 8, 'Brass Guard grants exactly 8 Block');
const hpBefore = g.hp;
endTurn(g);
assert.equal(g.hp, hpBefore - 2, '10 damage into 8 Block costs 2 HP');
assert.equal(c.turn, 2);
assert.equal(c.energy, c.maxEnergy, 'energy refills');
});

check('statuses: venom ticks, vulnerable amplifies, weak softens', () => {
const g = createRun('TEST-STATUS', 'orin');
startCombat(g, 'combat');
const c = g.combat;
c.enemies = [Object.assign({}, c.enemies[0], {
name: 'Venom Dummy', hp: 60, maxHp: 60, block: 0, str: 0, weak: 0, vuln: 2,
poison: 0, thorns: 0, regen: 0, intent: { kind: 'defend', val: 0 },
})];
c.hand = [makeCard('venom_cartouche')];
c.energy = 3;
c.str = 0;
c.weak = 0;
playCard(g, 0, 0);
// 5 damage amplified by Vulnerable to 7, plus 4 Venom applied.
assert.equal(c.enemies[0].hp, 53);
assert.equal(c.enemies[0].poison, 4);
endTurn(g);
assert.equal(c.enemies[0].hp, 49, 'venom ticked for 4 before the foe acted');
assert.equal(c.enemies[0].poison, 3, 'venom fades by 1');
});

check('powers persist and potions work', () => {
const g = createRun('TEST-POWER', 'sana');
startCombat(g, 'combat');
const c = g.combat;
c.hand = [makeCard('star_engine')];
c.energy = 3;
assert.equal(playCard(g, 0, 0).ok, true);
assert.equal(c.powers.length, 1);
assert.equal(c.exhaustPile.length, 1, 'powers leave the hand for good');
endTurn(g);
assert.equal(c.energy, c.maxEnergy + 1, 'Star Engine grants +1 energy');
g.potions = ['healing_draught', null, null];
g.hp = 40;
assert.equal(usePotion(g, 0, 0).ok, true);
assert.equal(g.hp, 58);
assert.equal(g.potions[0], null);
});

check('winning a fight pays gold and offers a card', () => {
const g = createRun('TEST-REWARD', 'mira');
startCombat(g, 'elite');
const c = g.combat;
for (const enemy of c.enemies) enemy.hp = 1;
c.hand = [makeCard('starfall_pike')];
c.energy = 3;
const goldBefore = g.gold;
const deckBefore = g.deck.length;
playCard(g, 0, 0);
assert.equal(g.screen, 'reward');
assert.ok(g.gold > goldBefore, 'gold paid');
assert.ok(g.reward.cards.length >= 3, 'card choices offered');
assert.ok(g.reward.relic, 'elite guarantees a relic');
assert.equal(takeRewardCard(g, 0), true);
assert.equal(g.deck.length, deckBefore + 1);
finishReward(g);
assert.equal(g.screen, 'map');
assert.ok(g.relics.length >= 2, 'relic collected');
});

check('shop, rest and events mutate the run correctly', () => {
const g = createRun('TEST-TOWN', 'mira');
g.gold = 500;
g.shop = genShop(g);
const deckBefore = g.deck.length;
assert.equal(buyShopItem(g, 'cards', 0).ok, true);
assert.equal(g.deck.length, deckBefore + 1);
assert.ok(g.gold < 500);
g.hp = 30;
g.restUsed = false;
assert.equal(restHeal(g), true);
assert.ok(g.hp > 30);
g.restUsed = false;
const idx = g.deck.findIndex((card) => !card.up);
assert.equal(restUpgrade(g, idx), true);
assert.equal(g.deck[idx].up, true);
g.event = { def: EVENTS[0], resolved: null };
const goldBefore = g.gold;
resolveEventChoice(g, 2);
assert.ok(g.event.resolved);
assert.equal(g.gold, goldBefore);
});

check('a full simulated dive reaches an ending without crashing', () => {
for (const seed of ['SIM-1', 'SIM-2', 'SIM-3']) {
const g = createRun(seed, 'mira');
let guard = 0;
while (g.screen !== 'victory' && g.screen !== 'defeat' && guard++ < 4000) {
if (g.screen === 'map') {
const nodes = availableNodes(g);
assert.ok(nodes.length > 0, 'always somewhere to dive');
const safest = nodes.find((n) => n.type === 'rest') || nodes[0];
enterNode(g, safest.id);
} else if (g.screen === 'combat') {
// Greedy bot: play every affordable card at the weakest foe.
let played = true;
let inner = 0;
while (played && inner++ < 30 && g.screen === 'combat') {
played = false;
const c = g.combat;
const target = c.enemies.reduce((best, e, i) => (e.hp > 0 && (best < 0 || e.hp < c.enemies[best].hp) ? i : best), -1);
for (let i = 0; i < c.hand.length; i++) {
const result = playCard(g, i, Math.max(0, target));
if (result.ok) { played = true; break; }
}
}
if (g.screen === 'combat') endTurn(g);
} else if (g.screen === 'reward') {
takeRewardCard(g, 0);
finishReward(g);
} else if (g.screen === 'shop') {
g.screen = 'map';
} else if (g.screen === 'rest') {
if (g.hp < g.maxHp * 0.6) restHeal(g);
g.screen = 'map';
} else if (g.screen === 'event') {
resolveEventChoice(g, g.event.def.choices.length - 1);
g.screen = 'map';
} else break;
}
assert.ok(g.screen === 'victory' || g.screen === 'defeat', seed + ' ended: ' + g.screen);
const { score, grade } = scoreRun(g);
assert.ok(score > 0 && 'SABCD'.includes(grade));
console.log('  ' + seed + ': ' + g.screen + ' at floor ' + g.floor + ', score ' + score + ' (' + grade + ')');
}
});

console.log('\nAll ' + passed + ' engine tests passed.');
