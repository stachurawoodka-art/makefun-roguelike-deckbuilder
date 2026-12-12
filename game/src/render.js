// STARLIT ABYSS rendering — a dense, labelled, screenshot-first HUD.
// Every number a player needs is on screen: HP, Block, Energy, piles,
// intents, relics, potions, the chart, the log and the key hints.

import { ACTS, CARDS, CHARACTERS, EVENTS, GAME_SUBTITLE, GAME_TITLE, NODE_INFO, POTIONS, RELICS } from './data.js';
import { availableNodes, cardDef, intentText, scoreRun } from './engine.js';
import { H, W, bar, drawBackground, drawCreature, drawDiver, glowDot, panel, pseudo, rr, text, wrap } from './art.js';

const RARITY_COLOR = {
starter: '#9aa7bd', common: '#7fd4e8', uncommon: '#6fe08a', rare: '#ffd166', curse: '#8a5aa8',
};
const TYPE_LABEL = { attack: 'ATTACK', skill: 'SKILL', power: 'POWER', curse: 'CURSE' };

function hover(S, x, y, w, h) {
return S.mouse.x >= x && S.mouse.x <= x + w && S.mouse.y >= y && S.mouse.y <= y + h;
}

function button(S, ctx, x, y, w, h, label, action, opts) {
const o = opts || {};
S.buttons.push({ x, y, w, h, action });
const hot = hover(S, x, y, w, h) && !o.disabled;
rr(ctx, x, y, w, h, o.radius || 10);
ctx.fillStyle = o.disabled ? 'rgba(40,52,72,0.85)' : hot ? (o.hotFill || '#1d6f8e') : (o.fill || 'rgba(13,44,70,0.95)');
ctx.fill();
ctx.strokeStyle = o.disabled ? 'rgba(140,160,190,0.35)' : (o.stroke || '#37c8d9');
ctx.lineWidth = hot ? 2.6 : 1.6;
ctx.stroke();
if (o.sub) {
text(ctx, label, x + w / 2, y + h / 2 - 10, o.size || 16, o.disabled ? '#8aa0b8' : '#ffffff', 'center', 900);
text(ctx, o.sub, x + w / 2, y + h / 2 + 13, 11.5, o.disabled ? '#71879e' : '#bfe8ff', 'center', 700);
} else {
text(ctx, label, x + w / 2, y + h / 2 + 1, o.size || 15, o.disabled ? '#8aa0b8' : '#ffffff', 'center', 900);
}
return hot;
}

function chip(ctx, x, y, label, color) {
ctx.font = '800 11px system-ui, sans-serif';
const w = ctx.measureText(label).width + 14;
rr(ctx, x, y, w, 19, 9);
ctx.fillStyle = 'rgba(4,14,28,0.85)';
ctx.fill();
ctx.strokeStyle = color;
ctx.lineWidth = 1.2;
ctx.stroke();
text(ctx, label, x + w / 2, y + 10, 11, color, 'center', 800);
return w + 5;
}

function statusChips(ctx, x, y, maxW, entries) {
let cx = x;
let cy = y;
for (const [label, color] of entries) {
ctx.font = '800 11px system-ui, sans-serif';
const w = ctx.measureText(label).width + 19;
if (cx + w > x + maxW) { cx = x; cy += 23; }
cx += chip(ctx, cx, cy, label, color);
}
return cy + 23;
}

export function drawCard(S, ctx, x, y, w, h, instance, opts) {
const o = opts || {};
const d = cardDef(instance);
const rarity = RARITY_COLOR[d.rarity] || '#fff';
const affordable = o.affordable !== false && !d.unplayable;
ctx.save();
if (o.lift) ctx.translate(0, -o.lift);
if (o.dim && !affordable) ctx.globalAlpha = 0.62;
// Shadow and body.
rr(ctx, x + 4, y + 6, w, h, 13);
ctx.fillStyle = 'rgba(0,0,0,0.45)';
ctx.fill();
const body = ctx.createLinearGradient(x, y, x, y + h);
body.addColorStop(0, '#16324e');
body.addColorStop(0.5, '#0e2438');
body.addColorStop(1, '#081826');
rr(ctx, x, y, w, h, 13);
ctx.fillStyle = body;
ctx.fill();
ctx.strokeStyle = o.selected ? '#ffffff' : rarity;
ctx.lineWidth = o.selected ? 3.4 : 2.2;
ctx.stroke();
rr(ctx, x + 4, y + 4, w - 8, h - 8, 10);
ctx.strokeStyle = 'rgba(255,255,255,0.14)';
ctx.lineWidth = 1;
ctx.stroke();
// Name banner.
rr(ctx, x + 7, y + 7, w - 14, 30, 8);
ctx.fillStyle = 'rgba(255,255,255,0.08)';
ctx.fill();
let nameSize = 15.5 * (w / 140);
ctx.font = '900 ' + nameSize + 'px system-ui, sans-serif';
while (ctx.measureText(d.name).width > w - 54 && nameSize > 9) {
nameSize -= 0.5;
ctx.font = '900 ' + nameSize + 'px system-ui, sans-serif';
}
text(ctx, d.name, x + w / 2 + 12, y + 23, nameSize, '#ffffff', 'center', 900);
// Cost orb.
glowDot(ctx, x + 19, y + 22, 24, affordable ? '#ffd166' : '#5a6478', 0.55);
ctx.beginPath();
ctx.arc(x + 19, y + 22, 15, 0, Math.PI * 2);
const orb = ctx.createRadialGradient(x + 13, y + 15, 3, x + 19, y + 22, 16);
orb.addColorStop(0, '#fff3c9');
orb.addColorStop(1, affordable ? '#d98a1f' : '#5a6478');
ctx.fillStyle = orb;
ctx.fill();
ctx.strokeStyle = '#7a5210';
ctx.lineWidth = 2;
ctx.stroke();
text(ctx, d.unplayable ? '—' : String(d.cost), x + 19, y + 23, 17, '#3a2a08', 'center', 900);
// Art window: a little drowned-observatory vignette per card.
const ax = x + 10, ay = y + 43, aw = w - 20, ah = h * 0.34;
rr(ctx, ax, ay, aw, ah, 9);
const art = ctx.createLinearGradient(ax, ay, ax, ay + ah);
art.addColorStop(0, d.hue);
art.addColorStop(1, '#0a1e33');
ctx.fillStyle = art;
ctx.fill();
ctx.save();
rr(ctx, ax, ay, aw, ah, 9);
ctx.clip();
for (let i = 0; i < 16; i++) {
ctx.globalAlpha = 0.5;
ctx.fillStyle = '#ffffff';
ctx.beginPath();
ctx.arc(ax + pseudo(i, d.name.length) * aw, ay + pseudo(i, 4) * ah, 1.3, 0, Math.PI * 2);
ctx.fill();
}
ctx.globalAlpha = 0.28;
ctx.fillStyle = '#04101f';
ctx.beginPath();
ctx.arc(ax + aw / 2, ay + ah + 26, aw * 0.62, Math.PI, 0);
ctx.fill();
ctx.globalAlpha = 1;
glowDot(ctx, ax + aw / 2, ay + ah / 2, ah * 0.75, '#ffffff', 0.35);
text(ctx, d.icon, ax + aw / 2, ay + ah / 2 + 2, ah * 0.72, '#ffffff', 'center', 900);
ctx.restore();
rr(ctx, ax, ay, aw, ah, 9);
ctx.strokeStyle = 'rgba(255,255,255,0.35)';
ctx.lineWidth = 1.2;
ctx.stroke();
// Type / rarity strip.
const ty = ay + ah + 7;
rr(ctx, x + 12, ty, w - 24, 19, 9);
ctx.fillStyle = rarity;
ctx.fill();
text(ctx, TYPE_LABEL[d.type] + ' · ' + d.rarity.toUpperCase(), x + w / 2, ty + 10, w < 140 ? 9 : 10, '#0a1a2c', 'center', 900);
// Rules text.
wrap(ctx, d.text, x + w / 2, ty + 34, w - 22, 16, 13 * (w / 140), '#eaf6ff', 'center', 650);
if (instance.up) text(ctx, '★ UPGRADED ★', x + w / 2, y + h - 13, 10, '#ffd166', 'center', 900);
if (o.hotkey) {
rr(ctx, x + w - 27, y + h - 27, 20, 20, 6);
ctx.fillStyle = 'rgba(4,14,28,0.9)';
ctx.fill();
ctx.strokeStyle = '#7fd4e8';
ctx.stroke();
text(ctx, o.hotkey, x + w - 17, y + h - 16, 12, '#bfe8ff', 'center', 900);
}
ctx.restore();
if (o.action) S.buttons.push({ x, y: y - (o.lift || 0), w, h, action: o.action });
}

function relicRow(S, ctx, g, x, y, maxW, withNames) {
let cx = x;
let cy = y;
for (const id of g.relics) {
const r = RELICS[id];
if (cx + 26 > x + maxW) { cx = x; cy += 30; }
rr(ctx, cx, cy, 26, 26, 8);
ctx.fillStyle = 'rgba(10,30,52,0.95)';
ctx.fill();
ctx.strokeStyle = r.color;
ctx.lineWidth = 1.6;
ctx.stroke();
text(ctx, r.icon, cx + 13, cy + 14, 15, r.color, 'center', 900);
if (hover(S, cx, cy, 26, 26)) S.tooltip = r.name + ' — ' + r.text;
cx += 30;
}
return cy + 30;
}

function potionSlots(S, ctx, g, x, y, clickable) {
text(ctx, 'POTIONS', x, y, 11, '#8fd0e8', 'left', 900);
g.potions.forEach((id, i) => {
const px = x + i * 52;
const py = y + 10;
rr(ctx, px, py, 44, 44, 11);
ctx.fillStyle = id ? 'rgba(16,44,70,0.95)' : 'rgba(10,24,42,0.7)';
ctx.fill();
ctx.strokeStyle = id ? POTIONS[id].color : 'rgba(140,170,200,0.35)';
ctx.lineWidth = 1.8;
ctx.stroke();
if (id) {
glowDot(ctx, px + 22, py + 22, 26, POTIONS[id].color, 0.4);
text(ctx, POTIONS[id].icon, px + 22, py + 23, 22, POTIONS[id].color, 'center', 900);
if (hover(S, px, py, 44, 44)) S.tooltip = POTIONS[id].name + ' — ' + POTIONS[id].text + (clickable ? ' (click to drink)' : '');
if (clickable) S.buttons.push({ x: px, y: py, w: 44, h: 44, action: 'potion:' + i });
} else {
text(ctx, '·', px + 22, py + 22, 20, '#5a7a96', 'center', 900);
}
});
return y + 62;
}

function topBar(S, ctx, g) {
panel(ctx, 10, 8, W - 20, 48, 'rgba(5,18,34,0.92)', 'rgba(120,200,230,0.4)');
text(ctx, '✦ ' + GAME_TITLE, 26, 33, 19, '#ffd166', 'left', 900, 'Georgia, serif');
const ch = CHARACTERS.find((c) => c.id === g.charId);
text(ctx, ch.name + ' · ' + ch.role, 252, 33, 13.5, ch.color, 'left', 800);
// HP.
text(ctx, '♥ HP', 512, 24, 11, '#ff9ecb', 'left', 900);
bar(ctx, 512, 34, 150, 13, g.hp / g.maxHp, '#e84a6e');
text(ctx, g.hp + ' / ' + g.maxHp, 587, 41, 12, '#ffffff', 'center', 900);
// Gold, act, floor, deck.
text(ctx, '● ' + g.gold + ' GOLD', 690, 33, 15, '#ffd166', 'left', 900);
text(ctx, ACTS[g.act].name.split('—')[0].trim() + ' · FLOOR ' + Math.max(1, g.floor), 812, 33, 13.5, '#bfe8ff', 'left', 800);
text(ctx, 'SEED ' + g.seedText, 1012, 33, 12, '#8fd0e8', 'left', 700);
button(S, ctx, 1116, 16, 66, 32, '▤ DECK ' + g.deck.length, 'deck', { size: 12 });
button(S, ctx, 1190, 16, 34, 32, '?', 'help', { size: 15 });
button(S, ctx, 1230, 16, 34, 32, S.muted ? '✕♪' : '♪', 'mute', { size: 13 });
}

function logPanel(ctx, g, x, y, w, h, title) {
panel(ctx, x, y, w, h);
text(ctx, title || 'CAPTAIN\u2019S LOG', x + 14, y + 18, 12, '#8fd0e8', 'left', 900);
const lines = g.log.slice(-Math.max(2, Math.min(8, Math.floor((h - 44) / 19))));
let cy = y + 40;
lines.forEach((line, i) => {
const alpha = 0.45 + 0.55 * ((i + 1) / lines.length);
ctx.save();
ctx.globalAlpha = alpha;
const used = wrap(ctx, line, x + 14, cy, w - 26, 15, 12, i === lines.length - 1 ? '#ffffff' : '#b9d6ea', 'left', 600);
ctx.restore();
cy += used * 15 + 4;
if (cy > y + h - 12) return;
});
}

function miniMap(ctx, g, x, y, w, h) {
const avail = new Set(availableNodes(g).map((n) => n.id));
for (const node of g.map.nodes) {
for (const nextId of node.next) {
const up = g.map.nodes[nextId];
ctx.strokeStyle = node.visited && up.visited ? '#ffd166' : 'rgba(140,200,235,0.28)';
ctx.lineWidth = node.visited && up.visited ? 2.4 : 1.2;
ctx.beginPath();
ctx.moveTo(x + node.x * w, y + h - node.y * h);
ctx.lineTo(x + up.x * w, y + h - up.y * h);
ctx.stroke();
}
}
for (const node of g.map.nodes) {
const nx = x + node.x * w;
const ny = y + h - node.y * h;
const info = NODE_INFO[node.type];
ctx.beginPath();
ctx.arc(nx, ny, node.type === 'boss' ? 11 : 8, 0, Math.PI * 2);
ctx.fillStyle = node.visited ? '#ffd166' : avail.has(node.id) ? info.color : 'rgba(16,40,66,0.95)';
ctx.fill();
ctx.strokeStyle = info.color;
ctx.lineWidth = 1.6;
ctx.stroke();
text(ctx, info.icon, nx, ny + 1, node.type === 'boss' ? 12 : 10, node.visited || avail.has(node.id) ? '#0a1a2c' : info.color, 'center', 900);
if (node.id === g.currentNodeId) {
ctx.beginPath();
ctx.arc(nx, ny, 15, 0, Math.PI * 2);
ctx.strokeStyle = '#ffffff';
ctx.lineWidth = 2;
ctx.stroke();
}
}
}

function leftRail(S, ctx, g, portraitScale) {
const ch = CHARACTERS.find((c) => c.id === g.charId);
panel(ctx, 12, 64, 204, 452);
text(ctx, 'THE DIVER', 24, 84, 11.5, '#8fd0e8', 'left', 900);
drawDiver(ctx, 114, 196, portraitScale || 0.92, ch.color, ch.accent, S.time, S.hurtFlash > 0);
text(ctx, ch.name, 114, 306, 17, '#ffffff', 'center', 900);
text(ctx, ch.role, 114, 326, 12.5, ch.color, 'center', 800);
bar(ctx, 28, 340, 172, 16, g.hp / g.maxHp, '#e84a6e');
text(ctx, '♥ ' + g.hp + ' / ' + g.maxHp + ' HP', 114, 349, 12.5, '#ffffff', 'center', 900);
potionSlots(S, ctx, g, 28, 372, g.screen === 'combat');
text(ctx, 'RELICS (' + g.relics.length + ')', 28, 448, 11, '#8fd0e8', 'left', 900);
relicRow(S, ctx, g, 28, 458, 176, false);
}

function drawTitle(S, ctx) {
drawBackground(ctx, 0, S.time, 0.18);
text(ctx, '✦  A ROGUELIKE DECKBUILDER IN THE DROWNED OBSERVATORY  ✦', W / 2, 44, 14, '#8fd0e8', 'center', 900);
ctx.save();
ctx.shadowColor = 'rgba(55,200,217,0.8)';
ctx.shadowBlur = 26;
text(ctx, GAME_TITLE, W / 2, 102, 76, '#ffffff', 'center', 900, 'Georgia, "Times New Roman", serif');
ctx.restore();
text(ctx, '— ' + GAME_SUBTITLE + ' —', W / 2, 148, 22, '#ffd166', 'center', 700, 'Georgia, serif');
wrap(ctx, 'Three acts beneath a flooded star-chart. Build a deck of comets, venom and brass; read every foe\u2019s intent; chart a path through fights, elites, shrines and shops — and balance the ledger against the Unlit Sun.',
W / 2, 180, 880, 21, 15, '#d9f0ff', 'center', 600);
// Content-count banner: the whole game at a glance.
panel(ctx, 240, 216, 800, 40, 'rgba(6,24,44,0.9)', '#ffd166');
text(ctx, '3 DIVERS   ·   44 CARDS   ·   18 RELICS   ·   6 POTIONS   ·   14 FOES   ·   3 ACTS   ·   8 EVENTS', W / 2, 237, 15.5, '#ffe9a8', 'center', 900);
text(ctx, 'CHOOSE YOUR DIVER — CLICK A CARD, OR PRESS 1 / 2 / 3', W / 2, 282, 13.5, '#8fd0e8', 'center', 900);
CHARACTERS.forEach((ch, i) => {
const x = 92 + i * 386;
const y = 300;
const w = 356;
const h = 356;
const hot = hover(S, x, y, w, h);
panel(ctx, x, y, w, h, hot ? 'rgba(14,44,72,0.96)' : 'rgba(7,24,44,0.92)', hot ? '#ffffff' : ch.color);
S.buttons.push({ x, y, w, h, action: 'char:' + i });
glowDot(ctx, x + w / 2, y + 96, 104, ch.color, 0.3);
drawDiver(ctx, x + w / 2, y + 102, 0.7, ch.color, ch.accent, S.time + i * 2, false);
text(ctx, (i + 1) + ' · ' + ch.name, x + w / 2, y + 198, 21, '#ffffff', 'center', 900);
text(ctx, ch.role + '  ·  ♥ ' + ch.maxHp + ' HP  ·  ⚡ ' + ch.energy + ' ENERGY', x + w / 2, y + 220, 13, ch.color, 'center', 800);
wrap(ctx, ch.blurb, x + w / 2, y + 244, w - 44, 18, 13, '#d9f0ff', 'center', 600);
rr(ctx, x + 18, y + 282, w - 36, 34, 9);
ctx.fillStyle = 'rgba(255,209,102,0.12)';
ctx.fill();
ctx.strokeStyle = 'rgba(255,209,102,0.55)';
ctx.stroke();
wrap(ctx, '★ ' + ch.perk, x + w / 2, y + 299, w - 52, 15, 12, '#ffe9a8', 'center', 700);
text(ctx, 'STARTING DECK: 10 CARDS · RELIC: ' + RELICS[ch.relic].name.toUpperCase(), x + w / 2, y + 336, 11, '#8fd0e8', 'center', 800);
});
panel(ctx, 92, 672, 1096, 104);
text(ctx, 'HOW TO DIVE', 116, 694, 13, '#ffd166', 'left', 900);
wrap(ctx, 'Mouse: click cards, foes, chart nodes and buttons. Keys: 1–9 play a card · ←/→ target · Enter ends the turn · D deck · H help · M mute. Enemies telegraph their intent — Block the big hits and grow your deck after every fight.',
116, 716, 1048, 20, 13.5, '#d9f0ff', 'left', 600);
text(ctx, 'SEED: ' + S.seedText, 116, 758, 13, '#8fd0e8', 'left', 800);
button(S, ctx, 980, 738, 184, 30, '↻ NEW SEED (R)', 'reseed', { size: 12.5 });
}

function drawMapScreen(S, ctx, g) {
drawBackground(ctx, g.act, S.time, 0.34);
topBar(S, ctx, g);
leftRail(S, ctx, g, 0.92);
// Centre chart.
panel(ctx, 228, 64, 700, 452, 'rgba(6,22,42,0.9)');
text(ctx, ACTS[g.act].name, 578, 90, 19, '#ffffff', 'center', 900, 'Georgia, serif');
text(ctx, 'CHART YOUR COURSE — GLOWING ROOMS ARE REACHABLE · THE BOSS WAITS AT THE TOP', 578, 114, 12, '#8fd0e8', 'center', 800);
const mx = 268, my = 146, mw = 620, mh = 338;
const avail = new Set(availableNodes(g).map((n) => n.id));
for (const node of g.map.nodes) {
for (const nextId of node.next) {
const up = g.map.nodes[nextId];
ctx.strokeStyle = node.visited && up.visited ? '#ffd166' : 'rgba(140,200,235,0.32)';
ctx.lineWidth = node.visited && up.visited ? 3.4 : 1.8;
ctx.setLineDash(node.visited && up.visited ? [] : [5, 5]);
ctx.beginPath();
ctx.moveTo(mx + node.x * mw, my + mh - node.y * mh);
ctx.lineTo(mx + up.x * mw, my + mh - up.y * mh);
ctx.stroke();
ctx.setLineDash([]);
}
}
for (const node of g.map.nodes) {
const nx = mx + node.x * mw;
const ny = my + mh - node.y * mh;
const info = NODE_INFO[node.type];
const isAvail = avail.has(node.id);
const r = node.type === 'boss' ? 21 : 15.5;
if (isAvail) glowDot(ctx, nx, ny, r * 2.4 + Math.sin(S.time * 4) * 5, info.color, 0.55);
ctx.beginPath();
ctx.arc(nx, ny, r, 0, Math.PI * 2);
ctx.fillStyle = node.visited ? '#ffd166' : isAvail ? info.color : 'rgba(14,38,64,0.97)';
ctx.fill();
ctx.strokeStyle = node.id === g.currentNodeId ? '#ffffff' : info.color;
ctx.lineWidth = node.id === g.currentNodeId ? 3.4 : 2;
ctx.stroke();
text(ctx, info.icon, nx, ny + 1, node.type === 'boss' ? 18 : 14, node.visited || isAvail ? '#0a1a2c' : info.color, 'center', 900);
text(ctx, info.label, nx, node.type === 'boss' ? ny - r - 9 : ny + r + 9, 9.5, node.visited ? '#ffd166' : isAvail ? '#ffffff' : '#8fb6d4', 'center', 900);
if (isAvail) S.buttons.push({ x: nx - r - 4, y: ny - r - 4, w: (r + 4) * 2, h: (r + 4) * 2, action: 'node:' + node.id });
if (hover(S, nx - r, ny - r, r * 2, r * 2)) {
S.tooltip = info.label + ' — floor ' + (g.act * 8 + node.row + 1) + (isAvail ? ' (click to enter)' : node.visited ? ' (visited)' : '');
}
}
text(ctx, '▲ DEEPER', 262, 170, 11, '#8fd0e8', 'center', 900);
text(ctx, 'ENTRY ▼', 262, 462, 11, '#8fd0e8', 'center', 900);
// Right rail: legend, run stats, log.
panel(ctx, 940, 64, 328, 452);
text(ctx, 'CHART LEGEND', 958, 86, 12.5, '#8fd0e8', 'left', 900);
Object.values(NODE_INFO).forEach((info, i) => {
const y = 112 + i * 27;
ctx.beginPath();
ctx.arc(972, y, 11, 0, Math.PI * 2);
ctx.fillStyle = 'rgba(14,38,64,0.97)';
ctx.fill();
ctx.strokeStyle = info.color;
ctx.stroke();
text(ctx, info.icon, 972, y + 1, 12, info.color, 'center', 900);
const desc = {
FIGHT: 'Win gold + choose a card', ELITE: 'Hard fight, guaranteed relic',
REST: 'Heal 30% or upgrade a card', SHOP: 'Cards, relics, card removal',
EVENT: 'A strange choice awaits', TREASURE: 'Gold, relic and a card',
BOSS: 'End the act — or the run',
}[info.label];
text(ctx, info.label, 992, y, 12.5, '#ffffff', 'left', 900);
text(ctx, desc, 1062, y, 12, '#b9d6ea', 'left', 600);
});
text(ctx, 'RUN LEDGER', 958, 318, 12.5, '#8fd0e8', 'left', 900);
const s = g.stats;
const rows = [
['Floors climbed', s.floorsClimbed], ['Fights won', s.fightsWon],
['Elites slain', s.elitesSlain], ['Deck size', g.deck.length + ' cards'],
['Relics', g.relics.length], ['Gold earned', s.goldEarned],
];
rows.forEach((row, i) => {
const y = 342 + i * 24;
text(ctx, row[0], 958, y, 12.5, '#b9d6ea', 'left', 650);
text(ctx, String(row[1]), 1250, y, 13, '#ffffff', 'right', 900);
});
panel(ctx, 12, 526, 1256, 262, 'rgba(5,18,34,0.88)');
text(ctx, 'YOUR DECK AT A GLANCE — ' + g.deck.length + ' CARDS (PRESS D FOR THE FULL LEDGER)', 28, 550, 13, '#ffd166', 'left', 900);
const counts = {};
for (const c of g.deck) {
const key = c.id + (c.up ? '+' : '');
counts[key] = (counts[key] || 0) + 1;
}
const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 24);
entries.forEach(([key, n], i) => {
const id = key.replace(/\+$/, '');
const d = CARDS[id];
const x = 28 + (i % 6) * 208;
const y = 584 + Math.floor(i / 6) * 48;
rr(ctx, x, y, 196, 40, 9);
ctx.fillStyle = 'rgba(13,40,66,0.95)';
ctx.fill();
ctx.strokeStyle = RARITY_COLOR[d.rarity];
ctx.lineWidth = 1.4;
ctx.stroke();
text(ctx, d.icon, x + 20, y + 21, 17, d.hue, 'center', 900);
text(ctx, d.name + (key.endsWith('+') ? '+' : ''), x + 38, y + 15, 12.5, '#ffffff', 'left', 800);
text(ctx, '×' + n + ' · ' + TYPE_LABEL[d.type] + ' · cost ' + (d.unplayable ? '—' : d.cost), x + 38, y + 30, 11, '#8fd0e8', 'left', 700);
});
}

function enemySlots(count) {
if (count === 1) return [{ x: 600, s: 1.28 }];
if (count === 2) return [{ x: 448, s: 1.08 }, { x: 756, s: 1.08 }];
return [{ x: 352, s: 0.94 }, { x: 600, s: 1.0 }, { x: 848, s: 0.94 }];
}

function drawCombat(S, ctx, g) {
drawBackground(ctx, g.act, S.time, 0.22);
topBar(S, ctx, g);
const c = g.combat;
const ch = CHARACTERS.find((cc) => cc.id === g.charId);
// Left rail: diver, statuses, powers, potions, relics.
panel(ctx, 12, 64, 204, 452);
text(ctx, 'THE DIVER', 24, 84, 11.5, '#8fd0e8', 'left', 900);
drawDiver(ctx, 70, 172, 0.76, ch.color, ch.accent, S.time, S.hurtFlash > 0);
text(ctx, ch.name, 152, 114, 14, '#ffffff', 'center', 900);
text(ctx, ch.role, 152, 133, 10.5, ch.color, 'center', 800);
text(ctx, 'BLOCK', 152, 158, 10.5, '#8fd0e8', 'center', 900);
text(ctx, '⬢ ' + c.block, 152, 180, 24, c.block > 0 ? '#7fd4ff' : '#5a7a96', 'center', 900);
bar(ctx, 28, 216, 172, 17, g.hp / g.maxHp, '#e84a6e');
text(ctx, '♥ ' + g.hp + ' / ' + g.maxHp, 114, 225, 12.5, '#ffffff', 'center', 900);
const myStatuses = [];
if (c.str) myStatuses.push(['✦ STR ' + c.str, '#ff8a4c']);
if (c.weak) myStatuses.push(['☠ WEAK ' + c.weak, '#c39aff']);
if (c.vuln) myStatuses.push(['◎ VULN ' + c.vuln, '#ff7a66']);
if (c.thorns) myStatuses.push(['▲ THORNS ' + c.thorns, '#7fe08a']);
if (c.regen) myStatuses.push(['♥ REGEN ' + c.regen, '#ff9ecb']);
if (!myStatuses.length) myStatuses.push(['NO STATUS', '#5a7a96']);
statusChips(ctx, 28, 242, 176, myStatuses);
text(ctx, 'POWERS IN PLAY', 28, 296, 11, '#8fd0e8', 'left', 900);
if (c.powers.length) {
c.powers.slice(0, 3).forEach((p, i) => {
text(ctx, '★ ' + p.name, 28, 315 + i * 18, 12.5, '#ffe9a8', 'left', 800);
});
} else {
text(ctx, '— none yet —', 28, 315, 12, '#5a7a96', 'left', 650);
}
potionSlots(S, ctx, g, 28, 372, true);
text(ctx, 'RELICS (' + g.relics.length + ') — HOVER FOR DETAIL', 28, 444, 10.5, '#8fd0e8', 'left', 900);
relicRow(S, ctx, g, 28, 454, 176, false);
// Arena.
panel(ctx, 228, 64, 700, 452, 'rgba(6,22,42,0.55)', 'rgba(120,200,230,0.3)');
const alive = c.enemies.filter((e) => e.hp > 0);
text(ctx, (c.nodeType === 'boss' ? '☠ BOSS FIGHT' : c.nodeType === 'elite' ? '♛ ELITE FIGHT' : '⚔ FIGHT') + ' · TURN ' + c.turn + ' · ' + ACTS[g.act].name,
578, 88, 14.5, '#ffffff', 'center', 900);
text(ctx, S.selectedCard >= 0 ? 'CHOOSE A TARGET — CLICK A FOE (OR ←/→ + ENTER)' : 'READ THE INTENTS · PLAY CARDS · THEN END YOUR TURN',
578, 110, 12, S.selectedCard >= 0 ? '#ffd166' : '#8fd0e8', 'center', 900);
const slots = enemySlots(Math.max(1, alive.length));
let slotI = 0;
c.enemies.forEach((enemy, idx) => {
if (enemy.hp <= 0) return;
const slot = slots[slotI++];
const ex = slot.x;
const ey = 284;
// Ground shadow and targeting ring.
ctx.save();
ctx.globalAlpha = 0.4;
ctx.fillStyle = '#000';
ctx.beginPath();
ctx.ellipse(ex, ey + 104 * slot.s, 78 * slot.s, 15, 0, 0, Math.PI * 2);
ctx.fill();
ctx.restore();
if (S.selectedCard >= 0 || S.targetIdx === idx) {
ctx.beginPath();
ctx.ellipse(ex, ey + 104 * slot.s, 92 * slot.s, 19, 0, 0, Math.PI * 2);
ctx.strokeStyle = S.targetIdx === idx ? '#ffffff' : '#ffd166';
ctx.lineWidth = 2.6;
ctx.setLineDash([8, 6]);
ctx.stroke();
ctx.setLineDash([]);
}
drawCreature(ctx, enemy.art, ex, ey, slot.s, enemy.color, S.time, idx + 1);
// Intent pill — the single most important read in the game.
const intent = 'INTENT  ' + intentText(enemy);
ctx.font = '900 14.5px system-ui, sans-serif';
const iw = ctx.measureText(intent).width + 30;
const ix = Math.max(238, Math.min(918 - iw, ex - iw / 2));
const iy = ey - 158 * slot.s;
glowDot(ctx, ex, iy + 16, 52, '#ff5d5d', 0.35);
rr(ctx, ix, iy, iw, 32, 16);
ctx.fillStyle = 'rgba(70,12,20,0.94)';
ctx.fill();
ctx.strokeStyle = '#ff7a66';
ctx.lineWidth = 2;
ctx.stroke();
text(ctx, intent, ix + iw / 2, iy + 17, 14.5, '#ffffff', 'center', 900);
// Name, HP, block, statuses.
ctx.font = '900 15px system-ui, sans-serif';
const nameW = ctx.measureText(enemy.name).width + 26;
rr(ctx, ex - nameW / 2, ey + 112, nameW, 26, 13);
ctx.fillStyle = 'rgba(4,16,30,0.88)';
ctx.fill();
ctx.strokeStyle = 'rgba(140,210,240,0.4)';
ctx.lineWidth = 1.2;
ctx.stroke();
text(ctx, enemy.name, ex, ey + 126, enemy.name.length > 20 ? 13 : 15, '#ffffff', 'center', 900);
bar(ctx, ex - 82, ey + 144, 164, 16, enemy.hp / enemy.maxHp, enemy.tier === 'boss' ? '#ff5d5d' : '#e84a6e');
text(ctx, (enemy.tier !== 'normal' ? enemy.tier.toUpperCase() + ' · ' : '') + '♥ ' + Math.max(0, enemy.hp) + ' / ' + enemy.maxHp, ex, ey + 153, 12, '#ffffff', 'center', 900);
const chips = [];
if (enemy.block > 0) chips.push(['⬢ BLOCK ' + enemy.block, '#7fd4ff']);
if (enemy.str) chips.push(['✦ STR ' + enemy.str, '#ff8a4c']);
if (enemy.weak) chips.push(['☠ WEAK ' + enemy.weak, '#c39aff']);
if (enemy.vuln) chips.push(['◎ VULN ' + enemy.vuln, '#ff7a66']);
if (enemy.poison) chips.push(['☣ VENOM ' + enemy.poison, '#8ee04f']);
if (enemy.thorns) chips.push(['▲ THORNS ' + enemy.thorns, '#7fe08a']);
if (enemy.regen) chips.push(['♥ REGEN ' + enemy.regen, '#ff9ecb']);
let totalW = 0;
ctx.font = '800 11px system-ui, sans-serif';
for (const [label] of chips) totalW += ctx.measureText(label).width + 19;
statusChips(ctx, ex - Math.min(totalW, 220) / 2, ey + 166, 230, chips);
S.buttons.push({ x: ex - 86, y: ey - 120 * slot.s, w: 172, h: 250, action: 'enemy:' + idx });
});
// Right rail: mini chart, intent summary, piles, log.
panel(ctx, 940, 64, 328, 452);
text(ctx, 'CHART — ' + ACTS[g.act].name.split('—')[0].trim(), 958, 84, 12, '#8fd0e8', 'left', 900);
miniMap(ctx, g, 990, 96, 228, 106);
text(ctx, 'INCOMING INTENTS', 958, 222, 12, '#ff9e8a', 'left', 900);
alive.forEach((enemy, i) => {
const y = 243 + i * 22;
text(ctx, enemy.name.length > 22 ? enemy.name.slice(0, 22) + '…' : enemy.name, 958, y, 12, '#d9f0ff', 'left', 700);
text(ctx, intentText(enemy), 1250, y, 12.5, '#ffb3a3', 'right', 900);
});
const pileY = 243 + Math.max(1, alive.length) * 22 + 6;
text(ctx, 'PILES', 958, pileY, 12, '#8fd0e8', 'left', 900);
const piles = [
['DRAW', c.drawPile.length, '#7fd4e8'], ['HAND', c.hand.length, '#ffffff'],
['DISCARD', c.discardPile.length, '#9aa7bd'], ['EXHAUST', c.exhaustPile.length, '#c39aff'],
];
piles.forEach(([label, n, color], i) => {
const x = 958 + i * 78;
rr(ctx, x, pileY + 12, 70, 46, 10);
ctx.fillStyle = 'rgba(13,40,66,0.95)';
ctx.fill();
ctx.strokeStyle = color;
ctx.lineWidth = 1.5;
ctx.stroke();
text(ctx, String(n), x + 35, pileY + 30, 19, '#ffffff', 'center', 900);
text(ctx, label, x + 35, pileY + 49, 9.5, color, 'center', 900);
});
logPanel(ctx, g, 958, pileY + 72, 292, 516 - (pileY + 72) - 8, 'COMBAT LOG');
// Hand tray.
panel(ctx, 12, 526, 1256, 262, 'rgba(5,18,34,0.9)');
// Energy orb.
glowDot(ctx, 74, 606, 62, '#ffd166', 0.5);
ctx.beginPath();
ctx.arc(74, 606, 42, 0, Math.PI * 2);
const eOrb = ctx.createRadialGradient(58, 586, 6, 74, 606, 44);
eOrb.addColorStop(0, '#fff3c9');
eOrb.addColorStop(0.6, '#ffb84c');
eOrb.addColorStop(1, '#c96a1f');
ctx.fillStyle = eOrb;
ctx.fill();
ctx.strokeStyle = '#7a5210';
ctx.lineWidth = 3;
ctx.stroke();
text(ctx, c.energy + '/' + c.maxEnergy, 74, 600, 24, '#3a2a08', 'center', 900);
text(ctx, 'ENERGY', 74, 626, 11, '#3a2a08', 'center', 900);
text(ctx, 'DRAW ' + c.drawPile.length, 74, 672, 12.5, '#7fd4e8', 'center', 900);
text(ctx, 'DISCARD ' + c.discardPile.length, 74, 694, 12.5, '#9aa7bd', 'center', 900);
text(ctx, 'EXHAUST ' + c.exhaustPile.length, 74, 716, 12.5, '#c39aff', 'center', 900);
// Cards in hand.
const hand = c.hand;
const cardW = hand.length > 7 ? 118 : 136;
const cardH = hand.length > 7 ? 176 : 196;
const spacing = hand.length > 1 ? Math.min(cardW + 10, 830 / hand.length) : cardW + 10;
const totalHandW = spacing * (hand.length - 1) + cardW;
const startX = 578 - totalHandW / 2;
hand.forEach((instance, i) => {
const d = cardDef(instance);
const x = startX + i * spacing;
const hot = hover(S, x, 546, cardW, cardH);
const lift = S.selectedCard === i ? 26 : hot ? 14 : 0;
drawCard(S, ctx, x, 546, cardW, cardH, instance, {
action: 'card:' + i,
affordable: d.cost <= c.energy && !d.unplayable,
dim: true,
selected: S.selectedCard === i,
lift,
hotkey: String(i + 1),
});
});
if (!hand.length) text(ctx, 'YOUR HAND IS EMPTY — END THE TURN', 578, 640, 17, '#8fd0e8', 'center', 900);
// End turn + hints.
button(S, ctx, 1084, 556, 164, 74, 'END TURN ⏎', 'endturn', {
sub: 'foes act on their intents', size: 19, fill: 'rgba(110,52,16,0.97)', stroke: '#ffb84c', hotFill: '#a8621c',
});
button(S, ctx, 1084, 642, 164, 40, '▤ VIEW DECK (D)', 'deck', { size: 13 });
text(ctx, 'TURN ' + c.turn, 1166, 706, 15, '#ffffff', 'center', 900);
text(ctx, 'damage dealt ' + g.stats.damageDealt, 1166, 728, 11.5, '#8fd0e8', 'center', 700);
text(ctx, 'KEYS: 1–9 PLAY CARD · ←/→ TARGET · ENTER END TURN · D DECK · H HELP · M MUTE      CLICK: CARDS, FOES, POTIONS', W / 2, 770, 12, '#7fa8c4', 'center', 800);
}

function drawReward(S, ctx, g) {
drawBackground(ctx, g.act, S.time, 0.3);
topBar(S, ctx, g);
leftRail(S, ctx, g, 0.92);
const r = g.reward;
panel(ctx, 228, 64, 700, 452, 'rgba(6,22,42,0.92)', '#ffd166');
text(ctx, r.treasure ? '◆ DROWNED STRONGBOX ◆' : r.isBoss ? '☠ BOSS SLAIN ☠' : r.isElite ? '♛ ELITE SLAIN ♛' : '⚔ VICTORY ⚔',
578, 100, 30, '#ffd166', 'center', 900, 'Georgia, serif');
text(ctx, 'SPOILS:  ● +' + r.gold + ' GOLD' + (r.relic ? '   ·   RELIC: ' + RELICS[r.relic].icon + ' ' + RELICS[r.relic].name.toUpperCase() : '') + (r.potion ? '   ·   POTION: ' + POTIONS[r.potion].name.toUpperCase() : ''),
578, 132, 13.5, '#ffe9a8', 'center', 900);
if (r.relic) wrap(ctx, RELICS[r.relic].name + ' — ' + RELICS[r.relic].text, 578, 154, 620, 17, 13, '#bfe8ff', 'center', 650);
text(ctx, r.takenCard ? 'CARD ADDED TO YOUR DECK ✓' : 'CHOOSE 1 CARD FOR YOUR DECK — OR SKIP', 578, 190, 15, '#ffffff', 'center', 900);
const n = r.cards.length;
const cardW = 150;
const spacing = n > 3 ? 162 : 176;
const startX = 578 - ((n - 1) * spacing + cardW) / 2;
r.cards.forEach((instance, i) => {
const x = startX + i * spacing;
const hot = hover(S, x, 214, cardW, 216);
drawCard(S, ctx, x, 214, cardW, 216, instance, {
action: r.takenCard ? null : 'reward:' + i,
affordable: true,
lift: hot && !r.takenCard ? 10 : 0,
hotkey: String(i + 1),
});
});
button(S, ctx, 408, 452, 160, 48, r.takenCard ? 'SKIP CARD' : 'SKIP CARD', 'skipreward', { size: 15, disabled: r.takenCard });
button(S, ctx, 588, 452, 160, 48, 'CONTINUE ▶', 'continuereward', { size: 16, fill: 'rgba(20,90,60,0.97)', stroke: '#7fe08a', hotFill: '#237a50' });
panel(ctx, 940, 64, 328, 452);
text(ctx, 'CHART', 958, 86, 12, '#8fd0e8', 'left', 900);
miniMap(ctx, g, 990, 100, 228, 150);
logPanel(ctx, g, 958, 272, 292, 228, 'CAPTAIN\u2019S LOG');
panel(ctx, 12, 526, 1256, 262, 'rgba(5,18,34,0.88)');
text(ctx, 'DECK: ' + g.deck.length + ' CARDS · RELICS: ' + g.relics.length + ' · GOLD: ' + g.gold + ' · HP: ' + g.hp + '/' + g.maxHp, 28, 552, 14, '#ffd166', 'left', 900);
g.relics.forEach((id, i) => {
const x = 28 + (i % 4) * 312;
const y = 582 + Math.floor(i / 4) * 44;
if (y > 740) return;
text(ctx, RELICS[id].icon, x + 14, y + 14, 19, RELICS[id].color, 'center', 900);
text(ctx, RELICS[id].name, x + 36, y + 8, 13, '#ffffff', 'left', 800);
text(ctx, RELICS[id].text, x + 36, y + 25, 11.5, '#9fc6de', 'left', 600);
});
const rs = g.stats;
text(ctx, 'RUN LEDGER — FIGHTS WON ' + rs.fightsWon + ' · ELITES ' + rs.elitesSlain + ' · DAMAGE DEALT ' + rs.damageDealt + ' · BIGGEST HIT ' + rs.biggestHit + ' · GOLD EARNED ' + rs.goldEarned + ' · TURNS ' + rs.turns,
28, 712, 13, '#bfe8ff', 'left', 800);
text(ctx, 'NEXT: BACK TO THE CHART — GLOWING ROOMS AWAIT. REST BEFORE THE BOSS, SPEND GOLD BEFORE IT SPENDS YOU.', 28, 740, 12.5, '#8fd0e8', 'left', 800);
}

function drawShop(S, ctx, g) {
drawBackground(ctx, g.act, S.time, 0.32);
topBar(S, ctx, g);
leftRail(S, ctx, g, 0.92);
const shop = g.shop;
panel(ctx, 228, 64, 1040, 452, 'rgba(6,22,42,0.92)', '#ffe29a');
text(ctx, '● THE SUNKEN BAZAAR ●', 748, 96, 27, '#ffe29a', 'center', 900, 'Georgia, serif');
text(ctx, '"Everything priced. Nothing explained."   ·   YOUR GOLD: ● ' + g.gold + '   ·   CLICK TO BUY', 748, 126, 13.5, '#bfe8ff', 'center', 800);
shop.cards.forEach((item, i) => {
const x = 252 + i * 202;
drawCard(S, ctx, x, 146, 142, 202, item.card, {
action: item.sold ? null : 'buy:cards:' + i,
affordable: g.gold >= item.price && !item.sold,
dim: true,
hotkey: String(i + 1),
});
if (item.sold) text(ctx, 'SOLD', x + 71, 240, 24, '#ff7a66', 'center', 900);
button(S, ctx, x + 11, 356, 120, 34, item.sold ? 'SOLD' : '● ' + item.price + ' BUY', 'buy:cards:' + i, {
size: 14, disabled: item.sold || g.gold < item.price, stroke: '#ffd166',
});
});
let bx = 252;
shop.relics.forEach((item, i) => {
const r = RELICS[item.id];
rr(ctx, bx, 406, 272, 62, 12);
ctx.fillStyle = 'rgba(13,40,66,0.95)';
ctx.fill();
ctx.strokeStyle = r.color;
ctx.lineWidth = 1.8;
ctx.stroke();
text(ctx, r.icon, bx + 26, 438, 26, r.color, 'center', 900);
text(ctx, r.name, bx + 48, 424, 13.5, '#ffffff', 'left', 900);
wrap(ctx, r.text, bx + 48, 444, 126, 13, 11, '#b9d6ea', 'left', 600);
button(S, ctx, bx + 184, 420, 76, 34, item.sold ? 'SOLD' : '● ' + item.price, 'buy:relics:' + i, {
size: 13.5, disabled: item.sold || g.gold < item.price, stroke: '#ffd166',
});
bx += 284;
});
shop.potions.forEach((item, i) => {
const p = POTIONS[item.id];
rr(ctx, bx, 406, 196, 62, 12);
ctx.fillStyle = 'rgba(13,40,66,0.95)';
ctx.fill();
ctx.strokeStyle = p.color;
ctx.lineWidth = 1.8;
ctx.stroke();
text(ctx, p.icon, bx + 22, 428, 22, p.color, 'center', 900);
text(ctx, p.name, bx + 40, 424, 11.5, '#ffffff', 'left', 900);
wrap(ctx, p.text, bx + 14, 448, 104, 13, 10.5, '#b9d6ea', 'left', 600);
button(S, ctx, bx + 122, 420, 64, 34, item.sold ? 'SOLD' : '● ' + item.price, 'buy:potions:' + i, {
size: 13, disabled: item.sold || g.gold < item.price, stroke: '#ffd166',
});
bx += 208;
});
panel(ctx, 12, 526, 1256, 262, 'rgba(5,18,34,0.88)');
text(ctx, 'SERVICES & LEDGER', 28, 552, 14, '#ffd166', 'left', 900);
button(S, ctx, 28, 574, 300, 62, '✂ REMOVE A CARD — ● ' + shop.removePrice, 'shopremove', {
sub: shop.removed ? 'service used this visit' : 'thin the deck, sharpen the dive',
size: 15, disabled: shop.removed || g.gold < shop.removePrice,
});
button(S, ctx, 344, 574, 220, 62, '▤ VIEW DECK (D)', 'deck', { size: 15 });
button(S, ctx, 580, 574, 220, 62, 'LEAVE BAZAAR ▶', 'leaveshop', {
size: 16, fill: 'rgba(20,90,60,0.97)', stroke: '#7fe08a', hotFill: '#237a50',
});
logPanel(ctx, g, 824, 540, 428, 232, 'CAPTAIN\u2019S LOG');
text(ctx, 'TIP: A THIN DECK DRAWS ITS BEST CARDS MORE OFTEN. REMOVING STARTERS IS OFTEN WORTH MORE THAN A NEW CARD.', 28, 676, 12.5, '#8fd0e8', 'left', 800);
text(ctx, 'DECK ' + g.deck.length + ' CARDS · RELICS ' + g.relics.length + ' · HP ' + g.hp + '/' + g.maxHp + ' · FLOOR ' + g.floor, 28, 706, 13, '#ffffff', 'left', 800);
}

function drawRest(S, ctx, g) {
drawBackground(ctx, g.act, S.time, 0.3);
topBar(S, ctx, g);
leftRail(S, ctx, g, 0.92);
panel(ctx, 228, 64, 700, 452, 'rgba(6,22,42,0.92)', '#7fe08a');
text(ctx, '☾ CHART-ROOM AIRLOCK', 578, 106, 29, '#ffffff', 'center', 900, 'Georgia, serif');
wrap(ctx, 'Dry air, a brass kettle, charts of stars that no longer exist. For one quiet hour, the abyss lets you choose: mend the diver, or sharpen the deck.',
578, 142, 600, 21, 14.5, '#d9f0ff', 'center', 600);
const healAmt = Math.round(g.maxHp * 0.3);
button(S, ctx, 268, 206, 320, 150, '♥ REST', 'restheal', {
sub: 'heal ' + healAmt + ' HP (30% of max)', size: 26, disabled: g.restUsed,
fill: 'rgba(20,80,52,0.95)', stroke: '#7fe08a', hotFill: '#237a50',
});
text(ctx, 'HP ' + g.hp + ' → ' + Math.min(g.maxHp, g.hp + healAmt), 428, 330, 14, '#bff5cf', 'center', 900);
button(S, ctx, 608, 206, 280, 150, '★ UPGRADE', 'restupgrade', {
sub: 'improve 1 card forever', size: 26, disabled: g.restUsed,
fill: 'rgba(90,66,16,0.95)', stroke: '#ffd166', hotFill: '#a87c1e',
});
text(ctx, g.deck.filter((c) => !c.up).length + ' cards can still improve', 748, 330, 14, '#ffe9a8', 'center', 900);
if (g.restUsed) text(ctx, '✓ DONE — THE TIDE IS TURNING', 578, 392, 15, '#7fe08a', 'center', 900);
button(S, ctx, 468, 424, 220, 54, 'DIVE ON ▶', 'leaverest', {
size: 17, fill: 'rgba(20,90,60,0.97)', stroke: '#7fe08a', hotFill: '#237a50',
});
panel(ctx, 940, 64, 328, 452);
text(ctx, 'CHART', 958, 86, 12, '#8fd0e8', 'left', 900);
miniMap(ctx, g, 990, 100, 228, 150);
logPanel(ctx, g, 958, 272, 292, 228, 'CAPTAIN\u2019S LOG');
panel(ctx, 12, 526, 1256, 262, 'rgba(5,18,34,0.88)');
text(ctx, 'UPGRADE CANDIDATES IN YOUR DECK', 28, 552, 14, '#ffd166', 'left', 900);
const candidates = g.deck.filter((c) => !c.up).slice(0, 8);
candidates.forEach((instance, i) => {
drawCard(S, ctx, 36 + i * 154, 572, 132, 188, instance, { affordable: true });
});
}

function drawEvent(S, ctx, g) {
drawBackground(ctx, g.act, S.time, 0.3);
topBar(S, ctx, g);
leftRail(S, ctx, g, 0.92);
const ev = g.event;
panel(ctx, 228, 64, 700, 452, 'rgba(6,22,42,0.93)', '#c39aff');
glowDot(ctx, 578, 150, 90, '#c39aff', 0.35);
text(ctx, ev.def.icon, 578, 148, 64, '#e6d4ff', 'center', 900);
text(ctx, ev.def.title.toUpperCase(), 578, 204, 27, '#ffffff', 'center', 900, 'Georgia, serif');
wrap(ctx, ev.def.body, 578, 240, 600, 22, 15, '#d9f0ff', 'center', 600);
if (ev.resolved) {
panel(ctx, 308, 316, 540, 76, 'rgba(20,60,44,0.92)', '#7fe08a');
wrap(ctx, ev.resolved, 578, 346, 500, 20, 15, '#d8ffe2', 'center', 750);
button(S, ctx, 468, 420, 220, 56, 'DIVE ON ▶', 'leaveevent', {
size: 17, fill: 'rgba(20,90,60,0.97)', stroke: '#7fe08a', hotFill: '#237a50',
});
} else {
ev.def.choices.forEach((choice, i) => {
button(S, ctx, 308, 312 + i * 66, 540, 56, (i + 1) + '. ' + choice.label, 'event:' + i, {
sub: choice.detail, size: 16.5,
});
});
}
panel(ctx, 940, 64, 328, 452);
text(ctx, 'CHART', 958, 86, 12, '#8fd0e8', 'left', 900);
miniMap(ctx, g, 990, 100, 228, 150);
text(ctx, 'THE LEDGER SO FAR', 958, 282, 12, '#8fd0e8', 'left', 900);
const s = g.stats;
[['HP', g.hp + ' / ' + g.maxHp], ['Gold', g.gold], ['Deck', g.deck.length + ' cards'],
['Relics', g.relics.length], ['Fights won', s.fightsWon], ['Elites slain', s.elitesSlain]].forEach((row, i) => {
const y = 308 + i * 27;
text(ctx, row[0], 958, y, 13, '#b9d6ea', 'left', 650);
text(ctx, String(row[1]), 1250, y, 13.5, '#ffffff', 'right', 900);
});
logPanel(ctx, g, 12, 526, 760, 262, 'CAPTAIN\u2019S LOG — EVERY CHOICE IS WRITTEN DOWN');
panel(ctx, 784, 526, 484, 262, 'rgba(5,18,34,0.88)');
text(ctx, 'WHAT YOU CARRY INTO THE CHOICE', 808, 552, 13.5, '#ffd166', 'left', 900);
const carry = [
['Deck', g.deck.length + ' cards (' + g.deck.filter((c) => c.up).length + ' upgraded)'],
['Relics', g.relics.map((id) => RELICS[id].name).join(', ')],
['Potions', g.potions.filter(Boolean).map((id) => POTIONS[id].name).join(', ') || 'none'],
['Gold', '● ' + g.gold],
['Health', '♥ ' + g.hp + ' / ' + g.maxHp],
];
carry.forEach((row, i) => {
text(ctx, row[0].toUpperCase(), 808, 584 + i * 42, 10.5, '#8fd0e8', 'left', 900);
wrap(ctx, String(row[1]), 808, 602 + i * 42, 436, 16, 13, '#ffffff', 'left', 750);
});
}

function drawEnd(S, ctx, g) {
const won = g.screen === 'victory';
drawBackground(ctx, won ? 0 : 2, S.time, 0.28);
topBar(S, ctx, g);
const ch = CHARACTERS.find((c) => c.id === g.charId);
panel(ctx, 60, 72, 1160, 470, 'rgba(6,22,42,0.93)', won ? '#ffd166' : '#ff7a66');
drawDiver(ctx, 210, 300, 1.25, ch.color, ch.accent, S.time, !won);
text(ctx, won ? '★ THE LEDGER BALANCES ★' : '☠ THE LEDGER CLOSES ☠', 700, 122, 40, won ? '#ffd166' : '#ff9e8a', 'center', 900, 'Georgia, serif');
wrap(ctx, won
? 'The Unlit Sun gutters, catches, and burns again above a calm black sea. ' + ch.name + ' surfaces with a complete chart of the drowned sky — every star accounted for, every debt paid.'
: ch.name + ' drifts down past the last chart-room, ledger still open. The observatory keeps the page. Another diver will read it, and dive wiser.',
700, 168, 760, 22, 15, '#d9f0ff', 'center', 600);
const { score, grade } = scoreRun(g);
glowDot(ctx, 1086, 268, 96, won ? '#ffd166' : '#ff7a66', 0.45);
ctx.beginPath();
ctx.arc(1086, 268, 62, 0, Math.PI * 2);
ctx.fillStyle = 'rgba(10,30,52,0.97)';
ctx.fill();
ctx.strokeStyle = won ? '#ffd166' : '#ff7a66';
ctx.lineWidth = 3.4;
ctx.stroke();
text(ctx, grade, 1086, 256, 58, won ? '#ffd166' : '#ff9e8a', 'center', 900, 'Georgia, serif');
text(ctx, 'GRADE', 1086, 298, 12, '#bfe8ff', 'center', 900);
text(ctx, 'SCORE ' + score.toLocaleString('en-US'), 1086, 352, 19, '#ffffff', 'center', 900);
const s = g.stats;
const rows = [
['Diver', ch.name + ' — ' + ch.role], ['Seed', g.seedText],
['Reached', 'ACT ' + ['I', 'II', 'III'][g.act] + ' · floor ' + g.floor + ' of 24'],
['Fights won / elites / bosses', s.fightsWon + ' / ' + s.elitesSlain + ' / ' + s.bossesSlain],
['Turns taken', s.turns], ['Cards played', s.cardsPlayed],
['Damage dealt / biggest hit', s.damageDealt + ' / ' + s.biggestHit],
['Damage taken', s.damageTaken], ['Gold earned', s.goldEarned],
['Final deck', g.deck.length + ' cards'], ['Relics carried', g.relics.length],
['Potions drunk', s.potionsUsed],
];
rows.forEach((row, i) => {
const x = 360 + (i % 2) * 330;
const y = 232 + Math.floor(i / 2) * 42;
text(ctx, row[0].toUpperCase(), x, y, 10.5, '#8fd0e8', 'left', 900);
text(ctx, String(row[1]), x, y + 19, 15.5, '#ffffff', 'left', 850);
});
button(S, ctx, 470, 478, 240, 52, '↻ NEW DIVE (ENTER)', 'newrun', {
size: 16, fill: 'rgba(20,90,60,0.97)', stroke: '#7fe08a', hotFill: '#237a50',
});
button(S, ctx, 730, 478, 200, 52, '▤ FINAL DECK (D)', 'deck', { size: 15 });
panel(ctx, 60, 556, 1160, 232, 'rgba(5,18,34,0.88)');
text(ctx, 'THE DECK THAT ' + (won ? 'LIT THE SUN' : 'WENT DOWN WITH THE SHIP') + ' — ' + g.deck.length + ' CARDS · ' + g.relics.length + ' RELICS', 84, 584, 14, '#ffd166', 'left', 900);
const counts = {};
for (const c of g.deck) {
const key = c.id + (c.up ? '+' : '');
counts[key] = (counts[key] || 0) + 1;
}
Object.entries(counts).slice(0, 18).forEach(([key, n], i) => {
const id = key.replace(/\+$/, '');
const d = CARDS[id];
const x = 84 + (i % 6) * 188;
const y = 606 + Math.floor(i / 6) * 54;
rr(ctx, x, y, 178, 46, 9);
ctx.fillStyle = 'rgba(13,40,66,0.95)';
ctx.fill();
ctx.strokeStyle = RARITY_COLOR[d.rarity];
ctx.stroke();
text(ctx, d.icon, x + 19, y + 24, 18, d.hue, 'center', 900);
text(ctx, d.name + (key.endsWith('+') ? '+' : ''), x + 37, y + 16, 12, '#ffffff', 'left', 800);
text(ctx, '×' + n + ' · ' + TYPE_LABEL[d.type], x + 37, y + 33, 11, '#8fd0e8', 'left', 700);
});
}

function drawDeckOverlay(S, ctx, g) {
ctx.fillStyle = 'rgba(2,8,18,0.82)';
ctx.fillRect(0, 0, W, H);
panel(ctx, 70, 46, 1140, 708, 'rgba(6,22,42,0.97)', '#ffd166');
const mode = S.deckMode;
text(ctx, mode === 'upgrade' ? '★ CHOOSE A CARD TO UPGRADE' : mode === 'remove' ? '✂ CHOOSE A CARD TO REMOVE' : '▤ THE LEDGER-DECK',
W / 2, 84, 26, '#ffffff', 'center', 900, 'Georgia, serif');
const byType = { attack: 0, skill: 0, power: 0, curse: 0 };
for (const c of g.deck) byType[CARDS[c.id].type]++;
text(ctx, g.deck.length + ' CARDS · ' + byType.attack + ' ATTACKS · ' + byType.skill + ' SKILLS · ' + byType.power + ' POWERS · ' + byType.curse + ' CURSES · ' + g.deck.filter((c) => c.up).length + ' UPGRADED',
W / 2, 114, 13.5, '#8fd0e8', 'center', 900);
const sorted = g.deck.map((card, idx) => ({ card, idx })).sort((a, b) => {
const da = CARDS[a.card.id], db = CARDS[b.card.id];
return da.cost - db.cost || da.name.localeCompare(db.name);
});
const perRow = 7;
const cardW = 146, cardH = 206;
const startIdx = S.deckScroll * perRow;
sorted.slice(startIdx, startIdx + perRow * 2).forEach((entry, i) => {
const x = 108 + (i % perRow) * 156;
const y = 136 + Math.floor(i / perRow) * 222;
const selectable = mode === 'upgrade' ? !entry.card.up && CARDS[entry.card.id].rarity !== 'curse' : mode === 'remove';
drawCard(S, ctx, x, y, cardW, cardH, entry.card, {
action: mode && selectable ? 'deckpick:' + entry.idx : null,
affordable: !mode || selectable,
dim: !!mode,
lift: mode && selectable && hover(S, x, y, cardW, cardH) ? 8 : 0,
});
});
if (sorted.length > perRow * 2) {
button(S, ctx, 424, 592, 150, 40, '▲ PREV', 'deckprev', { size: 14, disabled: S.deckScroll === 0 });
text(ctx, 'PAGE ' + (S.deckScroll + 1) + ' / ' + Math.ceil(sorted.length / (perRow * 2)), W / 2, 613, 13, '#bfe8ff', 'center', 900);
button(S, ctx, 706, 592, 150, 40, '▼ NEXT', 'decknext', {
size: 14, disabled: (S.deckScroll + 1) * perRow * 2 >= sorted.length,
});
}
button(S, ctx, 540, 688, 200, 46, mode ? 'CANCEL (ESC)' : 'CLOSE (ESC)', 'closedeck', { size: 15 });
}

function drawHelpOverlay(S, ctx) {
ctx.fillStyle = 'rgba(2,8,18,0.82)';
ctx.fillRect(0, 0, W, H);
panel(ctx, 240, 60, 800, 680, 'rgba(6,22,42,0.97)', '#37c8d9');
text(ctx, 'HOW TO DIVE', W / 2, 104, 30, '#ffffff', 'center', 900, 'Georgia, serif');
const lines = [
['THE GOAL', 'Climb 3 acts of the flooded observatory. Beat each act boss; kill the Unlit Sun to win. If your HP hits 0, the run ends — the next dive starts fresh with a new deck.'],
['COMBAT', 'Each turn: Energy refills, you draw 5 cards, Block from last turn fades. Play cards, then END TURN — foes act exactly as their INTENT pill promised. Attack intents show damage (×N = multi-hit).'],
['STATUS', 'Weak: deal 25% less attack damage. Vulnerable: take 50% more. Venom: poison that ticks before foes act, then fades by 1. Strength: +damage per hit. Thorns: attackers hurt themselves. Regen: heal each turn.'],
['THE CHART', 'Pick glowing rooms: fights grow your deck, elites guarantee a relic, rest heals or upgrades, shops sell and remove cards, events are gambles, treasure is free wealth.'],
['KEYS', '1–9 play/select a card · ←/→ choose target · Enter confirm / end turn · D deck · H help · M mute · Esc close / cancel. Mouse does everything too: cards, foes, potions, nodes, buttons.'],
['SEEDS', 'Every dive is seeded. The same seed and diver replay the same charts, foes and rewards — share a seed to challenge another diver.'],
];
let y = 142;
for (const [title, body] of lines) {
text(ctx, title, 286, y, 14, '#ffd166', 'left', 900);
const n = wrap(ctx, body, 286, y + 22, 708, 20, 13.5, '#d9f0ff', 'left', 600);
y += 34 + n * 20 + 14;
}
button(S, ctx, 540, 676, 200, 46, 'CLOSE (ESC)', 'closehelp', { size: 15 });
}

function drawFx(S, ctx) {
for (const p of S.particles) {
ctx.save();
ctx.globalAlpha = Math.max(0, p.life);
ctx.fillStyle = p.color;
ctx.beginPath();
ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
ctx.fill();
ctx.restore();
}
for (const f of S.floaters) {
ctx.save();
ctx.globalAlpha = Math.min(1, f.life * 1.6);
ctx.font = '900 ' + f.size + 'px system-ui, sans-serif';
ctx.textAlign = 'center';
ctx.lineWidth = 4;
ctx.strokeStyle = 'rgba(2,10,20,0.85)';
ctx.strokeText(f.text, f.x, f.y);
ctx.fillStyle = f.color;
ctx.fillText(f.text, f.x, f.y);
ctx.restore();
}
if (S.banner) {
ctx.save();
ctx.globalAlpha = Math.min(1, S.banner.life);
panel(ctx, 390, 300, 500, 92, 'rgba(6,22,42,0.94)', '#ffd166');
text(ctx, S.banner.title, W / 2, 332, 27, '#ffd166', 'center', 900, 'Georgia, serif');
text(ctx, S.banner.sub || '', W / 2, 362, 14, '#d9f0ff', 'center', 750);
ctx.restore();
}
if (S.tooltip) {
ctx.font = '700 13px system-ui, sans-serif';
const w = Math.min(420, ctx.measureText(S.tooltip).width + 26);
const x = Math.min(W - w - 12, Math.max(12, S.mouse.x + 16));
const y = Math.min(H - 64, S.mouse.y + 20);
panel(ctx, x, y, w, 44, 'rgba(4,16,30,0.97)', '#ffd166');
wrap(ctx, S.tooltip, x + 13, y + 16, w - 26, 16, 12.5, '#ffffff', 'left', 700);
}
}

export function drawScene(S, ctx) {
S.buttons = [];
S.tooltip = null;
const g = S.g;
if (!g || S.screen === 'title') drawTitle(S, ctx);
else if (g.screen === 'map') drawMapScreen(S, ctx, g);
else if (g.screen === 'combat') drawCombat(S, ctx, g);
else if (g.screen === 'reward') drawReward(S, ctx, g);
else if (g.screen === 'shop') drawShop(S, ctx, g);
else if (g.screen === 'rest') drawRest(S, ctx, g);
else if (g.screen === 'event') drawEvent(S, ctx, g);
else if (g.screen === 'victory' || g.screen === 'defeat') drawEnd(S, ctx, g);
else drawMapScreen(S, ctx, g);
if (S.overlay === 'deck' && g) drawDeckOverlay(S, ctx, g);
if (S.overlay === 'help') drawHelpOverlay(S, ctx);
drawFx(S, ctx);
}
