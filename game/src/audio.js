// STARLIT ABYSS audio — every sound is synthesized with WebAudio.
// No samples, no network: deep-water pads, glassy card chimes,
// harpoon thunks and a slow three-note observatory motif.

let ctx = null;
let master = null;
let muted = false;
let padTimer = null;
let padStep = 0;

const PAD_CHORDS = [
[110.0, 164.8, 220.0, 329.6],
[87.3, 130.8, 174.6, 261.6],
[98.0, 146.8, 196.0, 293.7],
[82.4, 123.5, 164.8, 246.9],
];

export function audioReady() {
return !!ctx;
}

export function isMuted() {
return muted;
}

export function toggleMute() {
muted = !muted;
if (master) master.gain.value = muted ? 0 : 0.5;
return muted;
}

export function initAudio() {
if (ctx) {
if (ctx.state === 'suspended') ctx.resume();
return;
}
const AC = window.AudioContext || window.webkitAudioContext;
if (!AC) return;
ctx = new AC();
master = ctx.createGain();
master.gain.value = muted ? 0 : 0.5;
const echo = ctx.createDelay(1.2);
echo.delayTime.value = 0.34;
const echoGain = ctx.createGain();
echoGain.gain.value = 0.22;
master.connect(ctx.destination);
master.connect(echo);
echo.connect(echoGain);
echoGain.connect(master);
startPad();
}

function tone(freq, dur, type, vol, slideTo, delay) {
if (!ctx || muted) return;
const t0 = ctx.currentTime + (delay || 0);
const osc = ctx.createOscillator();
const gain = ctx.createGain();
osc.type = type || 'sine';
osc.frequency.setValueAtTime(freq, t0);
if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
gain.gain.setValueAtTime(0, t0);
gain.gain.linearRampToValueAtTime(vol || 0.15, t0 + 0.015);
gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
osc.connect(gain);
gain.connect(master);
osc.start(t0);
osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, vol, filterFreq, delay) {
if (!ctx || muted) return;
const t0 = ctx.currentTime + (delay || 0);
const len = Math.floor(ctx.sampleRate * dur);
const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
const data = buffer.getChannelData(0);
for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
const src = ctx.createBufferSource();
src.buffer = buffer;
const filter = ctx.createBiquadFilter();
filter.type = 'bandpass';
filter.frequency.value = filterFreq || 900;
filter.Q.value = 0.8;
const gain = ctx.createGain();
gain.gain.value = vol || 0.12;
src.connect(filter);
filter.connect(gain);
gain.connect(master);
src.start(t0);
}

function startPad() {
if (padTimer) return;
const playChord = () => {
if (!ctx) return;
const chord = PAD_CHORDS[padStep % PAD_CHORDS.length];
padStep++;
for (const freq of chord) tone(freq, 6.5, 'sine', 0.028, freq * 1.003, 0);
// A distant observatory bell, once per chord change.
tone(chord[3] * 2, 2.4, 'triangle', 0.02, null, 1.2);
};
playChord();
padTimer = setInterval(playChord, 6000);
}

export function sfx(name) {
if (!ctx || muted) return;
if (name === 'card') {
noiseBurst(0.12, 0.1, 2400);
tone(660, 0.16, 'triangle', 0.08, 990);
} else if (name === 'hit') {
noiseBurst(0.16, 0.18, 500);
tone(160, 0.22, 'square', 0.07, 70);
} else if (name === 'hurt') {
tone(220, 0.3, 'sawtooth', 0.08, 110);
noiseBurst(0.2, 0.1, 350);
} else if (name === 'block') {
tone(520, 0.18, 'triangle', 0.1, 380);
tone(1040, 0.12, 'sine', 0.05, 780, 0.03);
} else if (name === 'heal') {
tone(523, 0.4, 'sine', 0.09, null, 0);
tone(659, 0.4, 'sine', 0.09, null, 0.12);
tone(784, 0.6, 'sine', 0.09, null, 0.24);
} else if (name === 'gold') {
tone(1318, 0.14, 'triangle', 0.08, null, 0);
tone(1760, 0.2, 'triangle', 0.08, null, 0.07);
} else if (name === 'poison') {
tone(340, 0.35, 'sine', 0.09, 180);
noiseBurst(0.25, 0.06, 1600);
} else if (name === 'buff') {
tone(440, 0.3, 'triangle', 0.08, 880);
} else if (name === 'click') {
tone(880, 0.07, 'triangle', 0.05, 660);
} else if (name === 'turn') {
tone(392, 0.25, 'triangle', 0.07, null, 0);
tone(587, 0.3, 'triangle', 0.07, null, 0.1);
} else if (name === 'victory') {
const notes = [523, 659, 784, 1046, 784, 1046];
notes.forEach((n, i) => tone(n, 0.55, 'triangle', 0.1, null, i * 0.16));
} else if (name === 'defeat') {
const notes = [392, 330, 262, 196];
notes.forEach((n, i) => tone(n, 0.8, 'sine', 0.1, n * 0.97, i * 0.3));
} else if (name === 'relic') {
tone(784, 0.4, 'triangle', 0.09, null, 0);
tone(1174, 0.55, 'triangle', 0.09, null, 0.14);
tone(1568, 0.7, 'sine', 0.06, null, 0.28);
}
}
