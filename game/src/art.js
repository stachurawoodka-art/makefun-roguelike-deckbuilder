// STARLIT ABYSS art — everything is drawn with canvas paths at runtime.
// No image files: the flooded observatory, the divers and every foe
// are procedural shapes lit by lantern-glow gradients.

export const W = 1280;
export const H = 800;

export function pseudo(i, salt) {
let x = Math.sin(i * 127.1 + (salt || 0) * 311.7) * 43758.5453;
return x - Math.floor(x);
}

export function rr(ctx, x, y, w, h, r) {
const rad = Math.min(r, w / 2, h / 2);
ctx.beginPath();
ctx.moveTo(x + rad, y);
ctx.lineTo(x + w - rad, y);
ctx.arcTo(x + w, y, x + w, y + rad, rad);
ctx.lineTo(x + w, y + h - rad);
ctx.arcTo(x + w, y + h, x + w - rad, y + h, rad);
ctx.lineTo(x + rad, y + h);
ctx.arcTo(x, y + h, x, y + h - rad, rad);
ctx.lineTo(x, y + rad);
ctx.arcTo(x, y, x + rad, y, rad);
ctx.closePath();
}

export function panel(ctx, x, y, w, h, fill, stroke) {
rr(ctx, x, y, w, h, 14);
ctx.fillStyle = fill || 'rgba(8,22,40,0.88)';
ctx.fill();
ctx.strokeStyle = stroke || 'rgba(120,200,230,0.35)';
ctx.lineWidth = 1.5;
ctx.stroke();
rr(ctx, x + 4, y + 4, w - 8, h - 8, 11);
ctx.strokeStyle = 'rgba(255,255,255,0.06)';
ctx.lineWidth = 1;
ctx.stroke();
}

export function text(ctx, str, x, y, size, color, align, weight, font) {
ctx.font = (weight || 700) + ' ' + size + 'px ' + (font || 'system-ui, "Segoe UI", sans-serif');
ctx.fillStyle = color || '#eaf6ff';
ctx.textAlign = align || 'left';
ctx.textBaseline = 'middle';
ctx.fillText(str, x, y);
}

export function wrap(ctx, str, x, y, maxWidth, lineHeight, size, color, align, weight) {
ctx.font = (weight || 600) + ' ' + size + 'px system-ui, "Segoe UI", sans-serif';
const words = String(str).split(' ');
const lines = [];
let line = '';
for (const word of words) {
const test = line ? line + ' ' + word : word;
if (ctx.measureText(test).width > maxWidth && line) {
lines.push(line);
line = word;
} else line = test;
}
if (line) lines.push(line);
lines.forEach((l, i) => text(ctx, l, x, y + i * lineHeight, size, color, align || 'left', weight || 600));
return lines.length;
}

export function bar(ctx, x, y, w, h, frac, color, back) {
rr(ctx, x, y, w, h, h / 2);
ctx.fillStyle = back || 'rgba(0,0,0,0.55)';
ctx.fill();
const fw = Math.max(0, Math.min(1, frac)) * w;
if (fw > 2) {
rr(ctx, x, y, fw, h, h / 2);
ctx.fillStyle = color;
ctx.fill();
rr(ctx, x, y, fw, h / 2, h / 4);
ctx.fillStyle = 'rgba(255,255,255,0.28)';
ctx.fill();
}
rr(ctx, x, y, w, h, h / 2);
ctx.strokeStyle = 'rgba(255,255,255,0.25)';
ctx.lineWidth = 1;
ctx.stroke();
}

export function glowDot(ctx, x, y, r, color, alpha) {
const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
grad.addColorStop(0, color);
grad.addColorStop(1, 'rgba(0,0,0,0)');
ctx.save();
ctx.globalAlpha = alpha === undefined ? 0.5 : alpha;
ctx.fillStyle = grad;
ctx.beginPath();
ctx.arc(x, y, r, 0, Math.PI * 2);
ctx.fill();
ctx.restore();
}

const ACT_BG = [
{ top: '#0a2e4a', mid: '#0d4a63', deep: '#06182c', glow: '#37c8d9', silt: '#123c33' },
{ top: '#1c1440', mid: '#2c1e5e', deep: '#0d0824', glow: '#b49aff', silt: '#241a3d' },
{ top: '#3d1420', mid: '#5e2230', deep: '#1c0810', glow: '#ff8a4c', silt: '#3d1d16' },
];

export function drawBackground(ctx, act, time, dim) {
const bg = ACT_BG[Math.min(2, act || 0)];
const grad = ctx.createLinearGradient(0, 0, 0, H);
grad.addColorStop(0, bg.top);
grad.addColorStop(0.55, bg.mid);
grad.addColorStop(1, bg.deep);
ctx.fillStyle = grad;
ctx.fillRect(0, 0, W, H);
// Star-plankton: the observatory's drowned constellations.
for (let i = 0; i < 150; i++) {
const x = pseudo(i, 1) * W;
const y = pseudo(i, 2) * H * 0.85;
const tw = 0.35 + 0.65 * Math.abs(Math.sin(time * 0.7 + i * 1.7));
ctx.save();
ctx.globalAlpha = 0.25 + 0.55 * tw * pseudo(i, 3);
ctx.fillStyle = i % 7 === 0 ? '#ffd166' : '#cfeeff';
ctx.beginPath();
ctx.arc(x, y, i % 11 === 0 ? 2.2 : 1.2, 0, Math.PI * 2);
ctx.fill();
ctx.restore();
}
// God-rays through the broken dome.
ctx.save();
ctx.globalAlpha = 0.07;
ctx.fillStyle = bg.glow;
for (let i = 0; i < 5; i++) {
const x = 140 + i * 260 + Math.sin(time * 0.2 + i) * 18;
ctx.beginPath();
ctx.moveTo(x, -20);
ctx.lineTo(x + 90, -20);
ctx.lineTo(x + 230, H);
ctx.lineTo(x + 30, H);
ctx.closePath();
ctx.fill();
}
ctx.restore();
// The great dome silhouette and its ribs.
ctx.save();
ctx.strokeStyle = 'rgba(4,14,28,0.85)';
ctx.lineWidth = 26;
ctx.beginPath();
ctx.arc(640, 560, 560, Math.PI * 1.08, Math.PI * 1.92);
ctx.stroke();
ctx.lineWidth = 7;
ctx.strokeStyle = 'rgba(4,14,28,0.6)';
for (let i = 0; i < 7; i++) {
const a = Math.PI * (1.12 + i * 0.127);
ctx.beginPath();
ctx.moveTo(640 + Math.cos(a) * 300, 560 + Math.sin(a) * 300);
ctx.lineTo(640 + Math.cos(a) * 575, 560 + Math.sin(a) * 575);
ctx.stroke();
}
ctx.restore();
// Broken pillars.
for (const px of [36, 1180]) {
ctx.fillStyle = 'rgba(6,20,38,0.9)';
ctx.fillRect(px, 150, 64, 560);
ctx.fillRect(px - 10, 128, 84, 30);
ctx.fillRect(px - 10, 690, 84, 30);
ctx.strokeStyle = 'rgba(140,210,240,0.18)';
ctx.lineWidth = 2;
for (let i = 0; i < 6; i++) {
ctx.beginPath();
ctx.moveTo(px + 6, 200 + i * 82);
ctx.lineTo(px + 58, 200 + i * 82);
ctx.stroke();
}
}
// Silt floor with scattered ledger pages and shells.
ctx.fillStyle = bg.silt;
ctx.beginPath();
ctx.moveTo(0, 742);
for (let x = 0; x <= W; x += 80) ctx.lineTo(x, 742 + Math.sin(x * 0.012 + act) * 10);
ctx.lineTo(W, H);
ctx.lineTo(0, H);
ctx.closePath();
ctx.fill();
for (let i = 0; i < 42; i++) {
const x = pseudo(i, 8) * W;
const y = 748 + pseudo(i, 9) * 44;
ctx.save();
ctx.translate(x, y);
ctx.rotate(pseudo(i, 10) * 0.9 - 0.45);
ctx.fillStyle = i % 3 === 0 ? 'rgba(240,230,200,0.5)' : 'rgba(180,220,230,0.35)';
ctx.fillRect(-9, -3, 18, 6);
ctx.restore();
}
// Kelp silhouettes swaying.
ctx.save();
ctx.strokeStyle = 'rgba(10,50,44,0.85)';
ctx.lineWidth = 6;
ctx.lineCap = 'round';
for (let i = 0; i < 14; i++) {
const x = 30 + i * 94 + pseudo(i, 12) * 40;
const sway = Math.sin(time * 0.9 + i * 2.1) * 14;
ctx.beginPath();
ctx.moveTo(x, 770);
ctx.quadraticCurveTo(x + sway, 660, x + sway * 1.8, 560 + pseudo(i, 13) * 90);
ctx.stroke();
}
ctx.restore();
// Rising bubbles.
for (let i = 0; i < 34; i++) {
const speed = 14 + pseudo(i, 21) * 26;
const y = H - ((pseudo(i, 22) * H + time * speed) % H);
const x = pseudo(i, 23) * W + Math.sin(time + i) * 6;
ctx.save();
ctx.globalAlpha = 0.28;
ctx.strokeStyle = '#d9f4ff';
ctx.lineWidth = 1.2;
ctx.beginPath();
ctx.arc(x, y, 2 + pseudo(i, 24) * 4, 0, Math.PI * 2);
ctx.stroke();
ctx.restore();
}
if (dim) {
ctx.fillStyle = 'rgba(2,8,18,' + dim + ')';
ctx.fillRect(0, 0, W, H);
}
}

export function drawDiver(ctx, x, y, scale, color, accent, time, hurt) {
const bob = Math.sin(time * 1.6) * 4;
ctx.save();
ctx.translate(x, y + bob);
ctx.scale(scale, scale);
if (hurt) ctx.translate(Math.sin(time * 40) * 2, 0);
glowDot(ctx, 26, -6, 66, accent, 0.35);
// Fins.
ctx.fillStyle = color;
for (const s of [-1, 1]) {
ctx.save();
ctx.translate(s * 12, 78);
ctx.rotate(s * 0.5 + Math.sin(time * 3 + s) * 0.12);
ctx.beginPath();
ctx.moveTo(0, 0);
ctx.lineTo(s * 10, 34);
ctx.lineTo(s * 30, 40);
ctx.lineTo(s * 12, 6);
ctx.closePath();
ctx.fill();
ctx.restore();
}
// Legs and suit.
ctx.fillStyle = '#17324a';
rr(ctx, -17, 34, 14, 48, 7); ctx.fill();
rr(ctx, 4, 34, 14, 48, 7); ctx.fill();
const suit = ctx.createLinearGradient(0, -34, 0, 44);
suit.addColorStop(0, color);
suit.addColorStop(1, '#17324a');
ctx.fillStyle = suit;
rr(ctx, -24, -30, 48, 72, 18); ctx.fill();
ctx.strokeStyle = 'rgba(255,255,255,0.35)';
ctx.lineWidth = 2;
rr(ctx, -24, -30, 48, 72, 18); ctx.stroke();
// Belt, ledger satchel, chest gauge.
ctx.fillStyle = '#0d2236';
ctx.fillRect(-24, 22, 48, 9);
ctx.fillStyle = accent;
ctx.fillRect(-6, 22, 12, 9);
rr(ctx, 14, 30, 24, 20, 4);
ctx.fillStyle = '#6b4a2a'; ctx.fill();
ctx.strokeStyle = accent; ctx.stroke();
ctx.beginPath();
ctx.arc(0, -2, 9, 0, Math.PI * 2);
ctx.fillStyle = '#eaf6ff'; ctx.fill();
ctx.strokeStyle = accent; ctx.lineWidth = 2.5; ctx.stroke();
ctx.beginPath();
ctx.moveTo(0, -2);
ctx.lineTo(Math.cos(time * 0.8) * 6, -2 + Math.sin(time * 0.8) * 6);
ctx.strokeStyle = '#c33'; ctx.lineWidth = 2; ctx.stroke();
// Arms: one holds the lantern forward, one trails.
ctx.strokeStyle = color;
ctx.lineWidth = 13;
ctx.lineCap = 'round';
ctx.beginPath(); ctx.moveTo(18, -16); ctx.quadraticCurveTo(44, -8, 52, 8); ctx.stroke();
ctx.beginPath(); ctx.moveTo(-18, -16); ctx.quadraticCurveTo(-38, 6, -34, 30); ctx.stroke();
// Lantern.
glowDot(ctx, 56, 16, 42, '#ffd166', 0.65);
rr(ctx, 46, 4, 20, 26, 5);
ctx.fillStyle = '#3a2c14'; ctx.fill();
ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2; ctx.stroke();
ctx.beginPath();
ctx.arc(56, 17, 6.5, 0, Math.PI * 2);
ctx.fillStyle = '#ffe9a8'; ctx.fill();
// Brass diving helmet with a glass face.
const helm = ctx.createRadialGradient(-8, -62, 6, 0, -52, 34);
helm.addColorStop(0, '#ffe9a8');
helm.addColorStop(0.55, '#c9a24b');
helm.addColorStop(1, '#7a5c22');
ctx.beginPath();
ctx.arc(0, -52, 31, 0, Math.PI * 2);
ctx.fillStyle = helm; ctx.fill();
ctx.strokeStyle = '#5e4718'; ctx.lineWidth = 3; ctx.stroke();
ctx.beginPath();
ctx.arc(0, -52, 21, 0, Math.PI * 2);
const glass = ctx.createRadialGradient(-6, -60, 3, 0, -52, 22);
glass.addColorStop(0, '#bfefff');
glass.addColorStop(1, '#14506e');
ctx.fillStyle = glass; ctx.fill();
ctx.strokeStyle = '#3a2c14'; ctx.lineWidth = 3; ctx.stroke();
// Face: determined eyes, small grin.
ctx.fillStyle = '#0d2236';
ctx.beginPath(); ctx.arc(-7, -54, 2.6, 0, Math.PI * 2); ctx.fill();
ctx.beginPath(); ctx.arc(7, -54, 2.6, 0, Math.PI * 2); ctx.fill();
ctx.strokeStyle = '#0d2236'; ctx.lineWidth = 2;
ctx.beginPath(); ctx.arc(0, -46, 6, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
ctx.fillStyle = 'rgba(255,150,170,0.65)';
ctx.beginPath(); ctx.arc(-13, -46, 3.4, 0, Math.PI * 2); ctx.fill();
ctx.beginPath(); ctx.arc(13, -46, 3.4, 0, Math.PI * 2); ctx.fill();
// Helmet bolts and air hose.
ctx.fillStyle = '#5e4718';
for (let i = 0; i < 8; i++) {
const a = (i / 8) * Math.PI * 2;
ctx.beginPath();
ctx.arc(Math.cos(a) * 27, -52 + Math.sin(a) * 27, 2.2, 0, Math.PI * 2);
ctx.fill();
}
ctx.strokeStyle = '#8a6b35';
ctx.lineWidth = 5;
ctx.beginPath();
ctx.moveTo(-26, -66);
ctx.quadraticCurveTo(-52, -96, -30, -128);
ctx.stroke();
ctx.restore();
}

function eyes(ctx, x, y, gap, r, color) {
for (const s of [-1, 1]) {
ctx.beginPath();
ctx.arc(x + s * gap, y, r + 2.4, 0, Math.PI * 2);
ctx.fillStyle = '#eaf6ff'; ctx.fill();
ctx.beginPath();
ctx.arc(x + s * gap, y, r, 0, Math.PI * 2);
ctx.fillStyle = color || '#10203a'; ctx.fill();
ctx.beginPath();
ctx.arc(x + s * gap - r * 0.35, y - r * 0.35, r * 0.35, 0, Math.PI * 2);
ctx.fillStyle = '#fff'; ctx.fill();
}
}

export function drawCreature(ctx, kind, x, y, scale, color, time, seedI) {
const bob = Math.sin(time * 1.4 + seedI * 2.3) * 5;
ctx.save();
ctx.translate(x, y + bob);
ctx.scale(scale, scale);
glowDot(ctx, 0, 0, 86, color, 0.28);
ctx.lineCap = 'round';
if (kind === 'jelly') {
for (let i = 0; i < 7; i++) {
const tx = -36 + i * 12;
ctx.strokeStyle = color;
ctx.globalAlpha = 0.75;
ctx.lineWidth = 5;
ctx.beginPath();
ctx.moveTo(tx, 18);
ctx.quadraticCurveTo(tx + Math.sin(time * 3 + i) * 10, 52, tx + Math.sin(time * 3 + i + 1) * 14, 84);
ctx.stroke();
}
ctx.globalAlpha = 1;
const dome = ctx.createRadialGradient(-14, -34, 8, 0, -8, 58);
dome.addColorStop(0, '#ffffff');
dome.addColorStop(0.35, color);
dome.addColorStop(1, 'rgba(60,30,110,0.9)');
ctx.beginPath();
ctx.arc(0, 4, 50, Math.PI, 0);
ctx.quadraticCurveTo(50, 26, 34, 22);
ctx.quadraticCurveTo(17, 34, 0, 22);
ctx.quadraticCurveTo(-17, 34, -34, 22);
ctx.quadraticCurveTo(-50, 26, -50, 4);
ctx.fillStyle = dome; ctx.fill();
ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2; ctx.stroke();
eyes(ctx, 0, -16, 15, 5, '#3a1a6e');
ctx.strokeStyle = '#3a1a6e'; ctx.lineWidth = 2.5;
ctx.beginPath(); ctx.arc(0, 2, 8, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke();
} else if (kind === 'crab' || kind === 'brute') {
ctx.strokeStyle = color; ctx.lineWidth = 8;
for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
ctx.beginPath();
ctx.moveTo(s * 34, 22 + i * 8);
ctx.quadraticCurveTo(s * 68, 34 + i * 12, s * 78, 66 + i * 6);
ctx.stroke();
}
const shell = ctx.createRadialGradient(-16, -26, 10, 0, 0, 66);
shell.addColorStop(0, '#ffffff');
shell.addColorStop(0.3, color);
shell.addColorStop(1, '#40260f');
ctx.beginPath();
ctx.ellipse(0, 4, 58, 42, 0, 0, Math.PI * 2);
ctx.fillStyle = shell; ctx.fill();
ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 3; ctx.stroke();
ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2;
for (let i = -2; i <= 2; i++) {
ctx.beginPath();
ctx.ellipse(i * 18, 0, 12, 34, 0, 0, Math.PI * 2);
ctx.stroke();
}
for (const s of [-1, 1]) {
ctx.save();
ctx.translate(s * 62, -22);
ctx.rotate(s * (0.35 + Math.sin(time * 2.4 + s) * 0.1));
ctx.beginPath();
ctx.ellipse(0, 0, 24, 17, s * 0.5, 0, Math.PI * 2);
ctx.fillStyle = color; ctx.fill();
ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.stroke();
ctx.beginPath();
ctx.moveTo(s * 8, -8);
ctx.lineTo(s * 30, -22);
ctx.lineTo(s * 14, 2);
ctx.closePath();
ctx.fillStyle = color; ctx.fill(); ctx.stroke();
ctx.restore();
ctx.strokeStyle = color; ctx.lineWidth = 5;
ctx.beginPath(); ctx.moveTo(s * 12, -34); ctx.lineTo(s * 16, -54); ctx.stroke();
}
eyes(ctx, 0, -56, 16, 5.5, '#40260f');
ctx.strokeStyle = '#40260f'; ctx.lineWidth = 3;
ctx.beginPath(); ctx.moveTo(-12, 18); ctx.lineTo(0, 10); ctx.lineTo(12, 18); ctx.stroke();
} else if (kind === 'eel') {
ctx.strokeStyle = color; ctx.lineWidth = 26;
ctx.beginPath();
ctx.moveTo(-78, 44);
ctx.quadraticCurveTo(-30, -30 + Math.sin(time * 2.6) * 10, 22, 6);
ctx.quadraticCurveTo(52, 26, 66, -6);
ctx.stroke();
ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 6;
ctx.beginPath();
ctx.moveTo(-70, 36);
ctx.quadraticCurveTo(-26, -34 + Math.sin(time * 2.6) * 10, 24, -2);
ctx.stroke();
ctx.beginPath();
ctx.ellipse(70, -12, 26, 19, -0.3, 0, Math.PI * 2);
ctx.fillStyle = color; ctx.fill();
ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2.5; ctx.stroke();
eyes(ctx, 74, -18, 9, 4, '#5e4718');
ctx.fillStyle = '#fff';
for (let i = 0; i < 4; i++) {
ctx.beginPath();
ctx.moveTo(78 + i * 6, 2);
ctx.lineTo(81 + i * 6, 12);
ctx.lineTo(84 + i * 6, 2);
ctx.closePath(); ctx.fill();
}
glowDot(ctx, 30, -44, 34, '#ffd166', 0.8);
ctx.strokeStyle = color; ctx.lineWidth = 4;
ctx.beginPath(); ctx.moveTo(56, -28); ctx.quadraticCurveTo(38, -48, 30, -44); ctx.stroke();
ctx.beginPath(); ctx.arc(30, -44, 7, 0, Math.PI * 2);
ctx.fillStyle = '#ffe9a8'; ctx.fill();
} else if (kind === 'kraken') {
for (let i = 0; i < 8; i++) {
const tx = -56 + i * 16;
ctx.strokeStyle = color; ctx.lineWidth = 11;
ctx.beginPath();
ctx.moveTo(tx, 30);
ctx.quadraticCurveTo(tx + Math.sin(time * 2.2 + i * 1.3) * 22, 66, tx + Math.sin(time * 2.2 + i) * 30, 92);
ctx.stroke();
ctx.fillStyle = 'rgba(255,255,255,0.55)';
ctx.beginPath(); ctx.arc(tx + Math.sin(time * 2.2 + i) * 18, 70, 3.4, 0, Math.PI * 2); ctx.fill();
}
const head = ctx.createRadialGradient(-16, -46, 10, 0, -14, 66);
head.addColorStop(0, '#ffffff');
head.addColorStop(0.35, color);
head.addColorStop(1, '#123a3a');
ctx.beginPath();
ctx.ellipse(0, -14, 52, 58, 0, 0, Math.PI * 2);
ctx.fillStyle = head; ctx.fill();
ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 3; ctx.stroke();
// Brass gears riveted to the mantle.
for (const [gx, gy, gr] of [[-30, -52, 13], [30, -44, 10], [0, -72, 9]]) {
ctx.save();
ctx.translate(gx, gy);
ctx.rotate(time * 0.7 + gx);
ctx.fillStyle = '#c9a24b';
for (let i = 0; i < 8; i++) {
ctx.rotate(Math.PI / 4);
ctx.fillRect(-2.5, -gr - 4, 5, 7);
}
ctx.beginPath(); ctx.arc(0, 0, gr, 0, Math.PI * 2); ctx.fill();
ctx.beginPath(); ctx.arc(0, 0, gr * 0.4, 0, Math.PI * 2);
ctx.fillStyle = '#5e4718'; ctx.fill();
ctx.restore();
}
eyes(ctx, 0, -22, 18, 6, '#123a3a');
ctx.strokeStyle = '#123a3a'; ctx.lineWidth = 3;
ctx.beginPath(); ctx.arc(0, 4, 11, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
} else if (kind === 'sun') {
ctx.save();
ctx.rotate(time * 0.12);
for (let i = 0; i < 16; i++) {
ctx.rotate(Math.PI / 8);
ctx.beginPath();
ctx.moveTo(0, -58);
ctx.lineTo(11, -96 - (i % 2) * 18);
ctx.lineTo(-11, -96 - (i % 2) * 18);
ctx.closePath();
ctx.fillStyle = i % 2 ? '#c9542a' : color;
ctx.fill();
}
ctx.restore();
const disc = ctx.createRadialGradient(-18, -22, 10, 0, 0, 66);
disc.addColorStop(0, '#fff3c9');
disc.addColorStop(0.55, color);
disc.addColorStop(1, '#6e2410');
ctx.beginPath(); ctx.arc(0, 0, 60, 0, Math.PI * 2);
ctx.fillStyle = disc; ctx.fill();
ctx.strokeStyle = '#6e2410'; ctx.lineWidth = 3; ctx.stroke();
// Eclipse eye.
ctx.beginPath(); ctx.arc(0, -10, 24, 0, Math.PI * 2);
ctx.fillStyle = '#1c0810'; ctx.fill();
ctx.beginPath(); ctx.arc(0, -10, 10 + Math.sin(time * 2) * 2, 0, Math.PI * 2);
ctx.fillStyle = '#ffd166'; ctx.fill();
ctx.strokeStyle = '#6e2410'; ctx.lineWidth = 4;
ctx.beginPath(); ctx.arc(0, 30, 20, 1.1 * Math.PI, 1.9 * Math.PI); ctx.stroke();
for (let i = 0; i < 5; i++) {
ctx.beginPath();
ctx.moveTo(-16 + i * 8, 20);
ctx.lineTo(-12 + i * 8, 34);
ctx.lineTo(-8 + i * 8, 20);
ctx.closePath();
ctx.fillStyle = '#fff3c9'; ctx.fill();
}
} else {
// Robed figures: archivist, wraith, siren, astronomer, imp, hound.
const robe = ctx.createLinearGradient(0, -70, 0, 90);
robe.addColorStop(0, color);
robe.addColorStop(1, 'rgba(8,16,34,0.95)');
ctx.beginPath();
ctx.moveTo(0, -58);
ctx.quadraticCurveTo(44, -40, 40, 30);
ctx.quadraticCurveTo(46, 78, 30, 88);
ctx.quadraticCurveTo(15, 76, 0, 90);
ctx.quadraticCurveTo(-15, 76, -30, 88);
ctx.quadraticCurveTo(-46, 78, -40, 30);
ctx.quadraticCurveTo(-44, -40, 0, -58);
ctx.fillStyle = robe; ctx.fill();
ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2; ctx.stroke();
ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 3;
for (let i = -2; i <= 2; i++) {
ctx.beginPath();
ctx.moveTo(i * 13, -30);
ctx.quadraticCurveTo(i * 17, 30, i * 14, 82);
ctx.stroke();
}
if (kind === 'hound') {
ctx.beginPath(); ctx.ellipse(0, -52, 34, 26, 0, 0, Math.PI * 2);
ctx.fillStyle = color; ctx.fill(); ctx.stroke();
for (const s of [-1, 1]) {
ctx.beginPath();
ctx.moveTo(s * 24, -68);
ctx.lineTo(s * 40, -96);
ctx.lineTo(s * 10, -78);
ctx.closePath();
ctx.fillStyle = color; ctx.fill(); ctx.stroke();
}
ctx.beginPath(); ctx.ellipse(0, -38, 17, 12, 0, 0, Math.PI * 2);
ctx.fillStyle = '#fff'; ctx.fill();
ctx.fillStyle = '#40260f';
for (let i = 0; i < 5; i++) {
ctx.beginPath();
ctx.moveTo(-14 + i * 7, -44);
ctx.lineTo(-10.5 + i * 7, -32);
ctx.lineTo(-7 + i * 7, -44);
ctx.closePath(); ctx.fill();
}
eyes(ctx, 0, -60, 15, 5, '#40260f');
} else if (kind === 'imp') {
ctx.beginPath(); ctx.arc(0, -48, 30, 0, Math.PI * 2);
ctx.fillStyle = color; ctx.fill(); ctx.stroke();
for (const s of [-1, 1]) {
ctx.beginPath();
ctx.moveTo(s * 20, -66);
ctx.quadraticCurveTo(s * 48, -92, s * 56, -62);
ctx.quadraticCurveTo(s * 36, -62, s * 26, -50);
ctx.closePath();
ctx.fillStyle = color; ctx.fill(); ctx.stroke();
}
eyes(ctx, 0, -52, 12, 6, '#0d1440');
ctx.strokeStyle = '#0d1440'; ctx.lineWidth = 3;
ctx.beginPath(); ctx.arc(0, -34, 12, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
ctx.fillStyle = '#fff';
ctx.beginPath(); ctx.moveTo(-8, -30); ctx.lineTo(-4, -20); ctx.lineTo(0, -30); ctx.closePath(); ctx.fill();
ctx.beginPath(); ctx.moveTo(2, -30); ctx.lineTo(6, -20); ctx.lineTo(10, -30); ctx.closePath(); ctx.fill();
} else {
ctx.beginPath(); ctx.arc(0, -50, 28, 0, Math.PI * 2);
const face = ctx.createRadialGradient(-8, -60, 6, 0, -50, 32);
face.addColorStop(0, '#ffffff');
face.addColorStop(1, color);
ctx.fillStyle = face; ctx.fill();
ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 2; ctx.stroke();
if (kind === 'astronomer') {
ctx.beginPath();
ctx.moveTo(-30, -66); ctx.lineTo(0, -122); ctx.lineTo(30, -66);
ctx.closePath();
ctx.fillStyle = '#1c2c52'; ctx.fill();
ctx.strokeStyle = '#ffd166'; ctx.stroke();
ctx.beginPath(); ctx.ellipse(0, -66, 42, 9, 0, 0, Math.PI * 2);
ctx.fillStyle = '#1c2c52'; ctx.fill(); ctx.stroke();
text(ctx, '★', 0, -92, 20, '#ffd166', 'center', 900);
text(ctx, '☾', -14, -78, 13, '#ffd166', 'center', 900);
text(ctx, '✦', 15, -80, 13, '#ffd166', 'center', 900);
}
if (kind === 'siren') {
ctx.strokeStyle = color; ctx.lineWidth = 9;
for (let i = 0; i < 6; i++) {
const hx = -30 + i * 12;
ctx.beginPath();
ctx.moveTo(hx, -70);
ctx.quadraticCurveTo(hx + Math.sin(time * 2.4 + i) * 14, -30, hx + Math.sin(time * 2.4 + i + 1) * 18, 16);
ctx.stroke();
}
ctx.fillStyle = '#ffd166';
for (let i = 0; i < 5; i++) {
ctx.beginPath();
ctx.arc(-20 + i * 10, -76 + Math.abs(i - 2) * 3, 3, 0, Math.PI * 2);
ctx.fill();
}
}
if (kind === 'wraith') {
ctx.save();
ctx.globalAlpha = 0.85;
ctx.beginPath(); ctx.arc(0, -50, 34, Math.PI, 0);
ctx.quadraticCurveTo(34, -18, 22, -26);
ctx.quadraticCurveTo(10, -14, 0, -26);
ctx.quadraticCurveTo(-10, -14, -22, -26);
ctx.quadraticCurveTo(-34, -18, -34, -50);
ctx.fillStyle = 'rgba(230,246,255,0.9)'; ctx.fill();
ctx.restore();
}
eyes(ctx, 0, -52, 11, 4.5, '#14243e');
ctx.strokeStyle = '#14243e'; ctx.lineWidth = 2.5;
ctx.beginPath(); ctx.arc(0, -38, 7, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
ctx.fillStyle = 'rgba(255,150,170,0.55)';
ctx.beginPath(); ctx.arc(-17, -42, 4.5, 0, Math.PI * 2); ctx.fill();
ctx.beginPath(); ctx.arc(17, -42, 4.5, 0, Math.PI * 2); ctx.fill();
}
// Arms and props.
ctx.strokeStyle = color; ctx.lineWidth = 11;
ctx.beginPath(); ctx.moveTo(30, -18); ctx.quadraticCurveTo(56, 0, 60, 26); ctx.stroke();
ctx.beginPath(); ctx.moveTo(-30, -18); ctx.quadraticCurveTo(-56, 0, -60, 26); ctx.stroke();
if (kind === 'archivist' || kind === 'astronomer') {
rr(ctx, 34, 14, 44, 34, 4);
ctx.fillStyle = '#6b4a2a'; ctx.fill();
ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2; ctx.stroke();
rr(ctx, 39, 19, 34, 24, 3);
ctx.fillStyle = '#f2e8c9'; ctx.fill();
ctx.strokeStyle = '#8a7a55'; ctx.lineWidth = 1.5;
for (let i = 0; i < 4; i++) {
ctx.beginPath(); ctx.moveTo(43, 25 + i * 5); ctx.lineTo(69, 25 + i * 5); ctx.stroke();
}
text(ctx, '✦', 56, 31, 13, '#c9542a', 'center', 900);
}
if (kind === 'siren' || kind === 'wraith') {
text(ctx, '♪', 62, 8 + Math.sin(time * 3) * 4, 30, color, 'center', 900);
text(ctx, '♫', -64, -6 + Math.cos(time * 2.6) * 4, 24, color, 'center', 900);
}
}
ctx.restore();
}
