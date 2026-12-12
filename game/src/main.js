// STARLIT ABYSS — browser shell: input, screen flow, particles, sound.
// All rules live in engine.js; all drawing lives in render.js/art.js.

import { CHARACTERS, EVENTS, POTIONS, RELICS } from './data.js';
import {
availableNodes, createRun, endTurn, enterNode, finishReward, gainRelic, genShop,
makeCard, needsTarget, playCard, removeCardAt, resolveEventChoice,
restHeal, restUpgrade, startCombat, takeRewardCard, usePotion, buyShopItem,
} from './engine.js';
import { drawScene } from './render.js';
import { initAudio, isMuted, sfx, toggleMute } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
canvas.width = 1280;
canvas.height = 800;

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const shotMode = !!shot;

function freshSeed() {
const words = ['ABYSS', 'COMET', 'TIDE', 'LANTERN', 'ATLAS', 'REEF', 'ECLIPSE', 'HARBOR'];
return words[Math.floor(Math.random() * words.length)] + '-' + Math.floor(1000 + Math.random() * 9000);
}

const S = {
g: null,
screen: 'title',
seedText: params.get('seed') || freshSeed(),
mouse: { x: -100, y: -100 },
buttons: [],
tooltip: null,
selectedCard: -1,
targetIdx: 0,
overlay: null,
deckMode: null,
deckScroll: 0,
pendingRemove: false,
time: shotMode ? 2.4 : 0,
particles: [],
floaters: [],
banner: null,
hurtFlash: 0,
muted: false,
};

function fitCanvas() {
const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 800);
canvas.style.width = Math.floor(1280 * scale) + 'px';
canvas.style.height = Math.floor(800 * scale) + 'px';
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

function announce(text) {
if (statusEl) statusEl.textContent = text;
}

function spawnParticles(x, y, color, n) {
for (let i = 0; i < (n || 14); i++) {
const a = Math.random() * Math.PI * 2;
const v = 30 + Math.random() * 130;
S.particles.push({
x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 50,
r: 2 + Math.random() * 3.4, life: 0.7 + Math.random() * 0.5, color,
});
}
}

function floater(text, x, y, color, size) {
S.floaters.push({ text, x, y, color: color || '#ffffff', size: size || 22, life: 1.25 });
}

function enemyPos(idx) {
const alive = S.g && S.g.combat ? S.g.combat.enemies.filter((e) => e.hp > 0) : [];
const positions = alive.length === 1 ? [600] : alive.length === 2 ? [448, 756] : [352, 600, 848];
const aliveIdx = S.g.combat.enemies.slice(0, idx + 1).filter((e) => e.hp > 0).length - 1;
return { x: positions[Math.max(0, Math.min(positions.length - 1, aliveIdx))] || 600, y: 250 };
}

const FX_STYLE = {
hit: ['#ffd166', 'hit'], hurt: ['#ff7a66', 'hurt'], block: ['#7fd4ff', 'block'],
heal: ['#7fe08a', 'heal'], gold: ['#ffd166', 'gold'], poison: ['#8ee04f', 'poison'],
buff: ['#ffe9a8', 'buff'], card: ['#ffffff', 'card'],
};

function drainFx() {
const g = S.g;
if (!g) return;
for (const event of g.fx.splice(0)) {
const style = FX_STYLE[event.kind] || ['#ffffff', 'click'];
let pos = { x: 578, y: 300 };
if (event.target >= 0 && g.combat) pos = enemyPos(event.target);
else if (event.target === -2) pos = { x: 150, y: 210 };
floater(event.text, pos.x + (Math.random() * 36 - 18), pos.y - 30, style[0], event.kind === 'card' ? 17 : 23);
spawnParticles(pos.x, pos.y, style[0], event.kind === 'hit' || event.kind === 'hurt' ? 18 : 9);
if (!shotMode) sfx(style[1]);
if (event.kind === 'hurt') S.hurtFlash = 0.35;
}
}

function banner(title, sub) {
S.banner = { title, sub, life: 2.2 };
}

function afterAction(prevScreen, prevAct) {
drainFx();
const g = S.g;
if (!g) return;
S.selectedCard = -1;
if (g.combat) {
const aliveIdx = g.combat.enemies.findIndex((e) => e.hp > 0);
if (aliveIdx >= 0) S.targetIdx = aliveIdx;
}
if (g.screen === 'victory' && prevScreen !== 'victory') { sfx('victory'); banner('★ THE LEDGER BALANCES ★', 'The Unlit Sun burns again.'); }
if (g.screen === 'defeat' && prevScreen !== 'defeat') { sfx('defeat'); banner('☠ THE LEDGER CLOSES ☠', 'Another diver will read your page.'); }
if (g.screen === 'reward' && prevScreen === 'combat') sfx('relic');
if (g.act !== prevAct && g.screen === 'map') banner('ACT ' + (g.act + 1), 'The water grows colder. The stars grow nearer.');
announce('Starlit Abyss: ' + g.screen + ', HP ' + g.hp + ' of ' + g.maxHp + ', gold ' + g.gold + '.');
}

function startRun(charIdx) {
S.g = createRun(S.seedText, CHARACTERS[charIdx].id);
S.screen = 'game';
S.overlay = null;
S.deckMode = null;
banner('ACT I — THE FLOODED GALLERY', 'Chart your course, ' + CHARACTERS[charIdx].name + '.');
announce('Run started as ' + CHARACTERS[charIdx].name + '. Choose a glowing room on the chart.');
}

function tryPlayCard(handIdx) {
const g = S.g;
if (!g || !g.combat) return;
const instance = g.combat.hand[handIdx];
if (!instance) return;
const alive = g.combat.enemies.filter((e) => e.hp > 0);
if (needsTarget(instance) && alive.length > 1 && S.selectedCard !== handIdx) {
S.selectedCard = handIdx;
sfx('click');
return;
}
const prevScreen = g.screen;
const prevAct = g.act;
const result = playCard(g, handIdx, S.targetIdx);
if (!result.ok) {
floater(result.why === 'energy' ? 'NOT ENOUGH ENERGY' : result.why.toUpperCase(), 578, 500, '#ff9e8a', 19);
sfx('hurt');
return;
}
afterAction(prevScreen, prevAct);
}

function doAction(action) {
const g = S.g;
const prevScreen = g ? g.screen : 'title';
const prevAct = g ? g.act : 0;
if (action.startsWith('char:')) { startRun(Number(action.slice(5))); return; }
if (action === 'reseed') { S.seedText = freshSeed(); sfx('click'); return; }
if (action === 'mute') { initAudio(); S.muted = toggleMute(); return; }
if (action === 'help') { S.overlay = 'help'; sfx('click'); return; }
if (action === 'closehelp') { S.overlay = null; return; }
if (action === 'newrun') {
S.g = null;
S.screen = 'title';
S.seedText = freshSeed();
S.overlay = null;
return;
}
if (!g) return;
if (action === 'deck') { S.overlay = 'deck'; S.deckMode = null; S.deckScroll = 0; sfx('click'); return; }
if (action === 'closedeck') { S.overlay = null; S.deckMode = null; S.pendingRemove = false; return; }
if (action === 'deckprev') { S.deckScroll = Math.max(0, S.deckScroll - 1); return; }
if (action === 'decknext') { S.deckScroll++; return; }
if (action.startsWith('node:')) {
enterNode(g, Number(action.slice(5)));
sfx(g.screen === 'combat' ? 'turn' : 'click');
if (g.screen === 'combat') banner(g.combat.nodeType === 'boss' ? '☠ BOSS FIGHT' : g.combat.nodeType === 'elite' ? '♛ ELITE FIGHT' : '⚔ FIGHT', g.combat.enemies.map((e) => e.name).join(' + '));
afterAction(prevScreen, prevAct);
return;
}
if (action.startsWith('card:')) { tryPlayCard(Number(action.slice(5))); return; }
if (action.startsWith('enemy:')) {
const idx = Number(action.slice(6));
S.targetIdx = idx;
if (S.selectedCard >= 0) {
const handIdx = S.selectedCard;
S.selectedCard = -1;
const result = playCard(g, handIdx, idx);
if (result.ok) afterAction(prevScreen, prevAct);
} else sfx('click');
return;
}
if (action === 'endturn') {
endTurn(g);
sfx('turn');
afterAction(prevScreen, prevAct);
return;
}
if (action.startsWith('potion:')) {
const result = usePotion(g, Number(action.slice(7)), S.targetIdx);
if (result.ok) afterAction(prevScreen, prevAct);
else floater('CANNOT DRINK THAT NOW', 578, 500, '#ff9e8a', 18);
return;
}
if (action.startsWith('reward:')) {
if (takeRewardCard(g, Number(action.slice(7)))) { sfx('relic'); drainFx(); }
return;
}
if (action === 'skipreward') { sfx('click'); return; }
if (action === 'continuereward') {
finishReward(g);
sfx('click');
afterAction(prevScreen, prevAct);
return;
}
if (action.startsWith('buy:')) {
const [, kind, idx] = action.split(':');
const result = buyShopItem(g, kind, Number(idx));
if (result.ok) { sfx('gold'); drainFx(); }
else floater(result.why === 'gold' ? 'NOT ENOUGH GOLD' : 'CANNOT BUY', 748, 520, '#ff9e8a', 19);
return;
}
if (action === 'shopremove') {
S.overlay = 'deck';
S.deckMode = 'remove';
S.pendingRemove = true;
S.deckScroll = 0;
return;
}
if (action === 'leaveshop' || action === 'leaverest' || action === 'leaveevent') {
g.screen = 'map';
sfx('click');
afterAction(prevScreen, prevAct);
return;
}
if (action === 'restheal') {
if (restHeal(g)) { sfx('heal'); floater('RESTED', 578, 300, '#7fe08a', 26); }
return;
}
if (action === 'restupgrade') {
S.overlay = 'deck';
S.deckMode = 'upgrade';
S.deckScroll = 0;
return;
}
if (action.startsWith('event:')) {
resolveEventChoice(g, Number(action.slice(6)));
sfx('relic');
drainFx();
return;
}
if (action.startsWith('deckpick:')) {
const idx = Number(action.slice(9));
if (S.deckMode === 'upgrade') {
if (restUpgrade(g, idx)) { sfx('relic'); floater('★ UPGRADED ★', 640, 300, '#ffd166', 26); }
} else if (S.deckMode === 'remove' && S.pendingRemove) {
if (g.gold >= g.shop.removePrice) {
g.gold -= g.shop.removePrice;
g.shop.removed = true;
removeCardAt(g, idx);
sfx('gold');
}
S.pendingRemove = false;
}
S.overlay = null;
S.deckMode = null;
drainFx();
return;
}
}

function buttonAt(x, y) {
// Later buttons draw on top, so search in reverse.
for (let i = S.buttons.length - 1; i >= 0; i--) {
const b = S.buttons[i];
if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b;
}
return null;
}

function toGameCoords(event) {
const rect = canvas.getBoundingClientRect();
return {
x: ((event.clientX - rect.left) / rect.width) * 1280,
y: ((event.clientY - rect.top) / rect.height) * 800,
};
}

canvas.addEventListener('mousemove', (event) => {
S.mouse = toGameCoords(event);
});
canvas.addEventListener('click', (event) => {
initAudio();
const pos = toGameCoords(event);
S.mouse = pos;
const button = buttonAt(pos.x, pos.y);
if (button) doAction(button.action);
else if (S.selectedCard >= 0) S.selectedCard = -1;
});
canvas.addEventListener('contextmenu', (event) => event.preventDefault());
canvas.addEventListener('wheel', (event) => {
if (S.overlay === 'deck') {
S.deckScroll = Math.max(0, S.deckScroll + (event.deltaY > 0 ? 1 : -1));
event.preventDefault();
}
}, { passive: false });

window.addEventListener('keydown', (event) => {
initAudio();
const key = event.key;
const g = S.g;
if (key === 'Escape') {
if (S.overlay) doAction(S.overlay === 'deck' ? 'closedeck' : 'closehelp');
else S.selectedCard = -1;
return;
}
if (key.toLowerCase() === 'm') { doAction('mute'); return; }
if (key.toLowerCase() === 'h') { S.overlay = S.overlay === 'help' ? null : 'help'; return; }
if (!g || S.screen === 'title') {
if (key === '1' || key === '2' || key === '3') startRun(Number(key) - 1);
if (key.toLowerCase() === 'r') doAction('reseed');
return;
}
if (key.toLowerCase() === 'd') {
if (S.overlay === 'deck') doAction('closedeck');
else doAction('deck');
return;
}
if (S.overlay) return;
if (g.screen === 'combat') {
if (/^[1-9]$/.test(key)) { tryPlayCard(Number(key) - 1); return; }
if (key === 'ArrowLeft' || key === 'ArrowRight') {
const alive = g.combat.enemies.map((e, i) => (e.hp > 0 ? i : -1)).filter((i) => i >= 0);
const pos = Math.max(0, alive.indexOf(S.targetIdx));
const next = key === 'ArrowRight' ? (pos + 1) % alive.length : (pos - 1 + alive.length) % alive.length;
S.targetIdx = alive[next];
sfx('click');
return;
}
if (key === 'Enter' || key === ' ') {
event.preventDefault();
if (S.selectedCard >= 0) {
const handIdx = S.selectedCard;
S.selectedCard = -1;
const prevScreen = g.screen;
if (playCard(g, handIdx, S.targetIdx).ok) afterAction(prevScreen, g.act);
} else doAction('endturn');
return;
}
}
if (g.screen === 'map' && /^[1-9]$/.test(key)) {
const nodes = availableNodes(g);
const node = nodes[Number(key) - 1];
if (node) doAction('node:' + node.id);
return;
}
if (g.screen === 'reward') {
if (/^[1-4]$/.test(key)) doAction('reward:' + (Number(key) - 1));
if (key === 'Enter') doAction('continuereward');
return;
}
if (g.screen === 'event' && g.event && !g.event.resolved && /^[1-3]$/.test(key)) {
doAction('event:' + (Number(key) - 1));
return;
}
if ((g.screen === 'victory' || g.screen === 'defeat') && key === 'Enter') doAction('newrun');
});

// ---- Screenshot staging (?shot=cover|map|reward|victory) ----
// Real game states, arranged rich so one frame shows the whole game.
function enrichRun(g, opts) {
const extra = ['glass_harpoon', 'star_engine', 'venom_cartouche', 'mirror_shard', 'gravity_well',
'astral_muscle', 'event_horizon', 'pocket_observatory', 'coral_armor', 'comet_barrage',
'supernova_ledger', 'thorn_reef', 'leech_lantern', 'siren_lullaby'];
for (let i = 0; i < (opts.extraCards || 10); i++) g.deck.push(makeCard(extra[i % extra.length], i % 4 === 0));
for (const id of opts.relics || []) gainRelic(g, id);
g.gold = opts.gold || 214;
g.hp = opts.hp || 58;
g.potions = ['starfire_flask', 'energy_elixir', 'healing_draught'];
g.stats.fightsWon = 9;
g.stats.elitesSlain = 2;
g.stats.damageDealt = 612;
g.stats.goldEarned = 486;
g.stats.floorsClimbed = 11;
g.stats.cardsPlayed = 74;
g.stats.turns = 31;
g.stats.biggestHit = 34;
}

function stageShot(name) {
const g = createRun(S.seedText, 'mira');
S.g = g;
S.screen = 'game';
if (name === 'cover' || name === 'combat') {
g.act = 1;
g.floor = 12;
enrichRun(g, { relics: ['star_chart', 'pressure_valve', 'iron_kelp', 'golden_barnacle', 'pocket_sun', 'venom_charm', 'cartographer_gloves'], hp: 57, gold: 236 });
// Stage a legible mid-fight: elite + two foes, all intents showing.
startCombat(g, 'combat');
g.combat.nodeType = 'elite';
const c = g.combat;
while (c.enemies.length < 3) {
const extra = Object.assign({}, c.enemies[0]);
c.enemies.push(extra);
}
const staging = [
{ defId: 'gloom_jelly', name: 'Gloom Jelly', art: 'jelly', color: '#b49aff', tier: 'normal', hp: 19, maxHp: 36, block: 0, poison: 6, weak: 1, vuln: 0, thorns: 0, regen: 0, str: 0, intent: { kind: 'attack', val: 9 } },
{ defId: 'cathedral_crab', name: 'Cathedral Crab', art: 'crab', color: '#a8c8ff', tier: 'elite', hp: 84, maxHp: 126, block: 12, vuln: 2, weak: 0, poison: 0, thorns: 3, regen: 0, str: 0, intent: { kind: 'attack', val: 9, hits: 3 } },
{ defId: 'lantern_eel', name: 'Lantern Eel', art: 'eel', color: '#ffe29a', tier: 'normal', hp: 27, maxHp: 38, block: 0, str: 2, weak: 0, vuln: 0, poison: 0, thorns: 0, regen: 0, intent: { kind: 'buff', str: 2, label: 'Charge: +2 Str' } },
];
c.enemies.forEach((enemy, i) => Object.assign(enemy, staging[i], { patternIdx: 1 }));
c.turn = 4;
c.energy = 3;
c.maxEnergy = 4;
c.block = 14;
c.str = 3;
c.thorns = 3;
c.regen = 2;
c.powers = [{ name: 'Star Engine', energyPerTurn: 1 }, { name: 'Venom Glands', venomOnHit: 2 }];
c.hand = [makeCard('event_horizon'), makeCard('mirror_shard', true), makeCard('venom_cartouche'),
makeCard('chart_current'), makeCard('glass_harpoon', true), makeCard('lantern_veil')];
c.drawPile = g.deck.slice(0, 11);
c.discardPile = g.deck.slice(11, 17);
c.exhaustPile = [makeCard('ink_cloud'), makeCard('deep_breath')];
g.log = [
'Turn 4 — your move, diver.',
'Mirror Shard+ → Cathedral Crab.',
'Venom ticks: Gloom Jelly -6.',
'Cathedral Crab braces behind 12 Block.',
'Star Engine hums: +1 Energy.',
'Intent read: the Crab strikes 9×3 next.',
];
S.selectedCard = 0;
S.targetIdx = 1;
S.floaters = [
{ text: '-18', x: 600, y: 196, color: '#ffd166', size: 27, life: 1.2 },
{ text: 'VENOM -6', x: 352, y: 214, color: '#8ee04f', size: 19, life: 1.2 },
];
for (let i = 0; i < 46; i++) {
S.particles.push({
x: 300 + ((i * 173) % 640), y: 150 + ((i * 97) % 300),
vx: 0, vy: 0, r: 1.6 + (i % 4), life: 0.5 + (i % 5) * 0.12,
color: i % 3 ? '#7fd4ff' : '#ffd166',
});
}
} else if (name === 'map') {
g.act = 1;
g.floor = 11;
enrichRun(g, { relics: ['star_chart', 'moon_compass', 'golden_barnacle', 'iron_kelp', 'abyssal_wallet'], hp: 61, gold: 187 });
// Walk a believable visited path up the chart.
let node = g.map.nodes.find((n) => n.row === 0);
for (let step = 0; step < 4 && node; step++) {
node.visited = true;
g.currentNodeId = node.id;
node = g.map.nodes[node.next[0]];
}
g.screen = 'map';
g.log = ['ACT II — THE CHOIR DEPTHS', 'Elite slain: Mirror Siren. Relic gained.', 'Rested among the charts. Healed 18 HP.', 'Choose the next glowing room.'];
} else if (name === 'reward') {
g.act = 1;
g.floor = 13;
enrichRun(g, { relics: ['star_chart', 'pressure_valve', 'golden_barnacle', 'iron_kelp'], hp: 49, gold: 268 });
g.reward = {
gold: 74,
cards: [makeCard('event_horizon'), makeCard('abyss_crown'), makeCard('leviathans_oath', true), makeCard('supernova_ledger')],
relic: 'comet_feather',
potion: 'starfire_flask',
isElite: true, isBoss: false, takenCard: false,
};
g.screen = 'reward';
g.log = ['♛ ELITE SLAIN — Clockwork Kraken.', 'Victory. +74 gold swept from the silt.', 'Relic found: Comet Feather.', 'Choose 1 card for your deck.'];
} else if (name === 'victory') {
g.act = 2;
g.floor = 24;
enrichRun(g, { extraCards: 14, relics: ['star_chart', 'pressure_valve', 'iron_kelp', 'golden_barnacle', 'pocket_sun', 'venom_charm', 'comet_feather', 'anchor_dawn'], hp: 44, gold: 312 });
g.maxHp = 87;
g.hp = 44;
g.stats.fightsWon = 21;
g.stats.elitesSlain = 5;
g.stats.bossesSlain = 3;
g.stats.turns = 96;
g.stats.cardsPlayed = 238;
g.stats.damageDealt = 2418;
g.stats.damageTaken = 486;
g.stats.goldEarned = 1642;
g.stats.floorsClimbed = 24;
g.stats.biggestHit = 52;
g.stats.potionsUsed = 7;
g.result = { won: true, act: 2, floor: 24 };
g.screen = 'victory';
} else if (name === 'shop' || name === 'rest' || name === 'event' || name === 'deck') {
g.act = 1;
g.floor = 10;
enrichRun(g, { relics: ['star_chart', 'golden_barnacle', 'abyssal_wallet'], hp: 52, gold: 342 });
if (name === 'shop') { g.shop = genShop(g); g.screen = 'shop'; }
if (name === 'rest') { g.screen = 'rest'; }
if (name === 'event') { g.event = { def: EVENTS[2], resolved: null }; g.screen = 'event'; }
if (name === 'deck') { g.screen = 'map'; S.overlay = 'deck'; }
g.log = ['The Sunken Bazaar: everything priced, nothing explained.', 'Choose carefully, diver.'];
} else if (name === 'title') {
S.g = null;
S.screen = 'title';
}
}

if (shotMode) stageShot(shot);

let lastTime = performance.now();
function frame(now) {
const dt = Math.min(0.05, (now - lastTime) / 1000);
lastTime = now;
if (!shotMode) {
S.time += dt;
S.hurtFlash = Math.max(0, S.hurtFlash - dt);
if (S.banner) {
S.banner.life -= dt;
if (S.banner.life <= 0) S.banner = null;
}
for (const p of S.particles) {
p.x += p.vx * dt;
p.y += p.vy * dt;
p.vy += 130 * dt;
p.life -= dt;
}
S.particles = S.particles.filter((p) => p.life > 0);
for (const f of S.floaters) {
f.y -= 42 * dt;
f.life -= dt;
}
S.floaters = S.floaters.filter((f) => f.life > 0);
}
drawScene(S, ctx);
requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

window.__abyss = { S, doAction, startRun };
