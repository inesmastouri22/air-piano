import { SONGS } from './songs/index.js';
import { isBlack, label, octave } from './notes.js';
import { fitRange, layout, keyRect, keyCenter, keyAt, aimKey } from './keyboard.js';
import { OneEuro } from './filter.js';
import { TapDetector, PinchDetector, HandTracks } from './gestures.js';
import { Lesson } from './lesson.js';
import { settings, save } from './store.js';
import { unlock, playTone } from './audio.js';
import { startCamera, stopCamera } from './tracker.js';
import * as paint from './draw.js';

const $ = id => document.getElementById(id), canvas = $('cv'), c = canvas.getContext('2d'), video = $('vid');
const stillMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const CAMERA_DELAY = .08; // seconds between a real tap and its detection
const GOOD = '#e2b95b', BAD = '#ff5a4f';
let W = 1, H = 1, board, range, lesson, blacks, cameraOn = false, lastEvent = '';
let hands = [], aimed = new Set(), tracks = new HandTracks(200);
const lit = new Map(), sparks = [];
const song = () => SONGS.find(s => s.id === settings.song) || SONGS[1];
const free = () => settings.mode === 'free';

// ---------- lesson
function load() {
  const s = song();
  if (settings.part >= s.parts.length) settings.part = -1;
  const notes = settings.part < 0 ? s.parts.flat() : s.parts[settings.part];
  lesson = new Lesson(notes, settings.mode, s.bpm / 60 * settings.speed / 100);
  // With the camera, show only the keys this part needs. Wider keys are easier to hit.
  const midis = (cameraOn ? notes : s.parts.flat()).map(n => n.midi);
  range = free() ? { lo: 60, hi: cameraOn ? 72 : 77 } : fitRange(midis, cameraOn ? 6 : 8);
  blacks = settings.assist && !free() ? new Set(notes.map(n => n.midi).filter(isBlack)) : null;
  $('go').textContent = 'Start';
  measure(); menu();
}
function start() { unlock(); load(); lesson.running = true; card(); $('go').textContent = 'Stop'; }
function finish() {
  $('go').textContent = 'Again';
  if (settings.mode === 'listen') return card('That is how it goes', 'Now try it yourself, one note at a time.', [['Learn it', () => { choose({ mode: 'learn' }); start(); }, 1]]);
  const s = song(), n = lesson.notes.length, p = lesson.accuracy, buttons = [['Again', start]];
  if (p >= 70) {
    settings.done[s.id + settings.part] = 1; save(); menu();
    if (settings.part >= 0 && settings.part < s.parts.length - 1) buttons.unshift([`Part ${settings.part + 2}`, () => { choose({ part: settings.part + 1 }); start(); }, 1]);
    else if (settings.part >= 0) buttons.unshift(['Whole piece', () => { choose({ part: -1 }); start(); }, 1]);
    else if (settings.mode === 'learn') buttons.unshift(['Play along', () => { choose({ mode: 'play' }); start(); }, 1]);
  }
  card(p + '% accurate', settings.mode === 'play' ? `${lesson.hits} of ${n} notes on time.`
    : lesson.wrong ? `${n} notes learned, ${lesson.wrong} wrong ${lesson.wrong > 1 ? 'keys' : 'key'} on the way.` : `All ${n} notes, no wrong keys.`, buttons);
}

// ---------- pressing a key. x is set only for the camera
function press(midi, x = null) {
  unlock();
  let hit = null, color = GOOD;
  if (lesson.running && (settings.mode === 'learn' || settings.mode === 'play')) {
    const near = m => x !== null && settings.assist && Math.abs(x - keyCenter(board, m)) < board.keyWidth * .75;
    hit = lesson.press(m => m === midi || near(m), x === null ? 0 : CAMERA_DELAY);
    if (hit) { midi = hit.midi; burst(midi); } else color = BAD;
  }
  light(midi, color);
  playTone(midi);
  lastEvent = label(midi, settings.names) + octave(midi);
}
const light = (midi, color, ms = 280) => lit.set(midi, { until: performance.now() + ms, color });
function burst(midi) {
  if (stillMotion) return;
  for (let i = 0; i < 9; i++) sparks.push({ x: keyCenter(board, midi), y: board.top, vx: (Math.random() - .5) * 160, vy: -80 - Math.random() * 160, life: 1 });
}

// ---------- fingers
const TIPS = { one: [8], all: [4, 8, 12, 16, 20], pinch: [4, 8] };
const KNUCKLE = { 4: 2, 8: 5, 12: 9, 16: 13, 20: 17 };
const tapDepth = () => .42 - settings.tap * .04; // 1 needs a deep tap, 9 a light one
let frames = 0, fps = 0, fpsSince = 0;
function onHands(found) {
  const time = performance.now() / 1000;
  frames++;
  if (time - fpsSince > 1) { fps = Math.round(frames / (time - fpsSince)); frames = 0; fpsSince = time; }
  const v = paint.cover(video, W, H);
  hands = found.map(points => points.map(p => ({ x: W - (v.x + p.x * v.w), y: v.y + p.y * v.h })));
  aimed = new Set();
  tracks.match(hands.map(p => p[0]), time).forEach((memory, i) => {
    const p = hands[i], palm = Math.max(20, Math.hypot(p[0].x - p[9].x, p[0].y - p[9].y));
    const finger = (id, x, detect) => {
      const f = memory[id] ??= { filter: new OneEuro(), detector: settings.style === 'pinch' ? new PinchDetector() : new TapDetector(tapDepth()) };
      const smooth = f.filter.next(x, time), hit = detect(f.detector, smooth);
      f.key = aimKey(board, smooth, { blacks, current: f.key });
      if (f.key !== null) aimed.add(f.key);
      if (!hit || time - (memory.pressed || 0) < .09) return;
      const key = aimKey(board, hit.x, { blacks });
      if (key !== null) { memory.pressed = time; press(key, hit.x); }
    };
    if (settings.style === 'pinch') finger('pinch', (p[4].x + p[8].x) / 2, (d, x) => d.update(x, Math.hypot(p[4].x - p[8].x, p[4].y - p[8].y), palm));
    // One finger: the whole hand may move. All fingers: only bending counts, so measure from the knuckle.
    else for (const tip of TIPS[settings.style]) finger(tip, p[tip].x, (d, x) => d.update(x, p[tip].y - (settings.style === 'all' ? p[KNUCKLE[tip]].y : 0), palm, time));
  });
}
const forgetHands = () => { hands = []; aimed = new Set(); tracks = new HandTracks(Math.max(120, W * .2)); };

async function toggleCamera() {
  unlock();
  if (cameraOn) return closeCamera();
  $('cam').disabled = true;
  card('Getting ready', 'Allow the camera when asked. The picture stays on this device.');
  try {
    await startCamera(video, { onHands: h => cameraOn && onHands(h), say: text => card('Getting ready', text),
      onError: e => { console.error(e); closeCamera(); card('Hand tracking stopped', 'Turn the camera on to try again.', [['Close', () => card()]]); } });
    cameraOn = true;
    $('log').hidden = false; $('cam').textContent = 'Turn off camera';
    forgetHands(); load(); help();
  } catch (e) {
    console.error(e); closeCamera();
    const touch = ['Play without it', () => card(), 1], again = ['Try again', toggleCamera];
    if (e.name === 'NotAllowedError') card('The camera is not open yet', 'If you just allowed it, press the button once more. Otherwise allow the camera for this page in your browser. Mouse, touch and keyboard always work.', [again, touch]);
    else if (e.name === 'NotFoundError') card('No camera found', 'Connect a webcam and try again, or play by mouse, touch or keyboard.', [touch]);
    else card('Hand tracking did not load', 'Check your connection and try again. Mouse, touch and keyboard still work.', [again, touch]);
  }
  $('cam').disabled = false;
}
function closeCamera() {
  stopCamera(); cameraOn = false; forgetHands();
  $('log').hidden = true; $('cam').textContent = 'Turn on camera'; load();
}
function help() {
  const text = { one: 'Point with an index finger. The key you aim at gets a green outline. Tap down quickly to play it.',
    all: 'Hold your hand over the keys. Bend one finger down quickly to play the key under it.',
    pinch: 'Move over a key until it gets a green outline, then touch thumb and index together.' }[settings.style];
  card('Aim, then tap', text, [[free() ? 'Play' : 'Start', () => free() ? card() : start(), 1]]);
}

// ---------- drawing
function measure() { board = layout(range, W, H, cameraOn); }
new ResizeObserver(() => {
  const d = Math.min(devicePixelRatio || 1, 2), r = canvas.getBoundingClientRect();
  W = r.width; H = r.height; canvas.width = W * d; canvas.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
  measure();
}).observe($('stage'));
let before = performance.now(), logged = 0;
function frame(now) {
  const dt = Math.min(.1, (now - before) / 1000);
  before = now;
  if (lesson.running && !free()) {
    const { sound, done } = lesson.tick(dt);
    for (const n of sound) { playTone(n.midi); light(n.midi, GOOD, Math.max(120, n.beats / lesson.bps * 800)); }
    if (done) finish();
  }
  const next = lesson.next;
  paint.drawBackground(c, W, H, board.top, cameraOn && video.videoWidth ? video : null);
  if (!free()) paint.drawNotes(c, W, board, lesson, settings.names);
  paint.drawKeys(c, board, { lit, aimed, now, names: settings.names, seeThrough: cameraOn,
    wanted: lesson.running && next && !free() && settings.mode !== 'listen' && lesson.time >= next.at - 1.6 ? next.midi : null });
  paint.drawSparks(c, sparks, dt);
  if (cameraOn) paint.drawHands(c, hands, TIPS[settings.style]);
  if (cameraOn && now - logged > 200) { logged = now; log(); }
  requestAnimationFrame(frame);
}
function log() {
  const rows = [['Live tracking', fps + ' fps'], ['Hands', hands.length], ['Aiming at', [...aimed].map(m => label(m, settings.names)).join(' ') || '–'], ['Played', lastEvent || '–']];
  $('log').innerHTML = rows.map(r => `<div><span>${r[0]}</span><span>${r[1]}</span></div>`).join('');
}

// ---------- mouse, touch and keyboard
canvas.addEventListener('pointerdown', e => {
  const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
  const key = keyAt(board, x, y);
  if (key !== null) return press(key);
  if (free()) return;
  const note = lesson.notes.find(n => { const b = paint.noteBox(board, lesson, n); return !n.state && x >= b.x - 4 && x <= b.x + b.w + 4 && y >= b.y - 4 && y <= b.y + b.h + 4; });
  if (note) press(note.midi);
});
const WHITE = "asdfghjkl;'", BLACK = 'wertyuiop';
addEventListener('keydown', e => {
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.key.length > 1 || /SELECT|INPUT/.test(e.target.tagName)) return;
  const k = e.key.toLowerCase();
  let midi = board.whites[WHITE.indexOf(k)];
  if (BLACK.includes(k)) { midi = board.whites[BLACK.indexOf(k)] + 1; if (!(isBlack(midi) && midi < board.hi)) return; }
  if (midi !== undefined) { e.preventDefault(); press(midi); }
});

// ---------- card, menu and settings
function card(title, text, buttons = []) {
  const box = $('card'), row = document.createElement('div'), b = document.createElement('b'), p = document.createElement('p');
  box.hidden = !title;
  if (!title) return;
  b.textContent = title; p.textContent = text; row.className = 'row'; row.hidden = !buttons.length;
  for (const [name, action, main] of buttons) { const k = document.createElement('button'); k.textContent = name; if (main) k.className = 'go'; k.onclick = action; row.append(k); }
  box.replaceChildren(b, p, row);
}
function choose(change) { Object.assign(settings, change); save(); load(); card(); }
function option(text, on, action) { const b = document.createElement('button'); b.textContent = text; b.setAttribute('aria-pressed', on); b.onclick = action; return b; }
function menu() {
  const s = song();
  $('now').textContent = free() ? 'Free play' : `${s.title}, ${settings.part < 0 ? 'whole piece' : `part ${settings.part + 1} of ${s.parts.length}`}`;
  document.querySelectorAll('#modes button').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === settings.mode));
  $('go').hidden = free();
  $('songs').replaceChildren(...SONGS.map(x => {
    const b = option(x.title, x === s, () => choose({ song: x.id, part: 0, mode: free() ? 'learn' : settings.mode })), info = document.createElement('small');
    info.textContent = `${x.by}. ${x.level}`; b.append(info); return b;
  }));
  $('parts').replaceChildren(...[...s.parts.keys(), -1].map(i => option((i < 0 ? 'Whole piece' : `Part ${i + 1}`) + (settings.done[s.id + i] ? ' ✓' : ''), i === settings.part, () => choose({ part: i }))));
  $('speedValue').textContent = settings.speed + '%';
}
document.querySelectorAll('#modes button').forEach(b => b.onclick = () => choose({ mode: b.dataset.mode }));
$('go').onclick = () => { if (lesson.running) { load(); card(); } else start(); };
$('cam').onclick = toggleCamera;
for (const id of ['style', 'names', 'speed', 'tap']) {
  $(id).value = settings[id];
  $(id).oninput = () => {
    settings[id] = id === 'speed' || id === 'tap' ? Number($(id).value) : $(id).value; save();
    if (id === 'speed') { lesson.bps = song().bpm / 60 * settings.speed / 100; $('speedValue').textContent = settings.speed + '%'; }
    if (id === 'style' || id === 'tap') forgetHands();
    if (id === 'style' && cameraOn && !lesson.running) help();
  };
}
$('assist').checked = settings.assist;
$('assist').onchange = () => { settings.assist = $('assist').checked; save(); load(); };

load();
card('Play piano in the air', 'Turn on the camera and tap the keys with your finger. No camera? Click the keys, or use A to L on your keyboard.', [['Turn on camera', toggleCamera, 1], ['Start without it', start]]);
requestAnimationFrame(frame);
window.airPiano = { get state() { return { lesson, board, hands, aimed, cameraOn, fps, W, H }; }, onHands, keyRect }; // for tests
