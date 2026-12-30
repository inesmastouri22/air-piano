import { isBlack, label } from './notes.js';
import { keyRect } from './keyboard.js';
const COLOR = { lacquer: '#12100f', ivory: '#f6f0e4', felt: '#c4242f', brass: '#e2b95b', missed: '#7a6f67', finger: '#5fe3a1' };
const FONT = '"Instrument Sans", sans-serif';
const BONES = [[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[5,9],[9,10],[10,11],[11,12],[9,13],[13,14],[14,15],[15,16],[13,17],[17,18],[18,19],[19,20],[0,17]];
const BEATS_SHOWN = 4.5;

function box(c, x, y, w, h, radius) { c.beginPath(); c.roundRect(x, y, Math.max(1, w), Math.max(1, h), radius); c.fill(); }

// How the camera picture covers the stage.
export function cover(video, W, H) {
  const s = Math.max(W / video.videoWidth, H / video.videoHeight), w = video.videoWidth * s, h = video.videoHeight * s;
  return { x: (W - w) / 2, y: (H - h) / 2, w, h };
}

export function drawBackground(c, W, H, top, video) {
  if (video) {
    const v = cover(video, W, H);
    c.save(); c.translate(W, 0); c.scale(-1, 1); c.drawImage(video, v.x, v.y, v.w, v.h); c.restore();
    c.fillStyle = '#12100f55'; c.fillRect(0, 0, W, H);
    return;
  }
  const g = c.createLinearGradient(0, 0, 0, top);
  g.addColorStop(0, '#171412'); g.addColorStop(1, '#3a302b');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = '#ffffff0a';
  c.beginPath(); c.moveTo(W * .55, 0); c.lineTo(W * .8, 0); c.lineTo(W * .5, top); c.lineTo(W * .25, top); c.fill();
}

// Where a falling note is on screen. Also used to find a clicked note.
export function noteBox(board, lesson, note) {
  const beat = board.top / BEATS_SHOWN, r = keyRect(board, note.midi), h = note.beats * beat - 5;
  return { x: r.x + r.w * .12, y: board.top - (note.at - lesson.time) * beat - h, w: r.w * .76, h };
}

export function drawNotes(c, W, board, lesson, names) {
  c.save(); c.beginPath(); c.rect(0, 0, W, board.top); c.clip();
  for (const n of lesson.notes) {
    if (n.state === 1) continue;
    const b = noteBox(board, lesson, n), next = n === lesson.next && lesson.running, black = isBlack(n.midi);
    if (b.y + b.h < 0 || b.y > board.top) continue;
    c.fillStyle = n.state === 2 ? COLOR.missed : next ? COLOR.brass : black ? COLOR.felt : COLOR.ivory;
    box(c, b.x, b.y, b.w, b.h, 7);
    if (b.h > 18 && names !== 'off') {
      c.fillStyle = black && !next ? '#fff' : COLOR.lacquer;
      c.font = `600 ${Math.min(15, b.w * .5)}px ${FONT}`; c.textAlign = 'center';
      c.fillText(label(n.midi, names), b.x + b.w / 2, b.y + b.h - 7);
    }
  }
  c.restore();
}

// `lit` is a map of midi to { until, color }. `aimed` holds the keys fingers are over. `wanted` is the key to play next.
export function drawKeys(c, board, { lit, aimed, wanted, names, now, seeThrough }) {
  const key = m => {
    const r = keyRect(board, m), black = isBlack(m), on = lit.get(m)?.until > now, want = m === wanted;
    c.globalAlpha = seeThrough && !on && !want ? (black ? .88 : .72) : 1;
    c.fillStyle = on ? lit.get(m).color : want ? (black ? '#b98f35' : '#f3dca4') : black ? '#171412' : COLOR.ivory;
    box(c, r.x + 1, r.y, r.w - 2, r.h - (on ? 0 : 4), [0, 0, 5, 5]);
    if (!on) { c.fillStyle = black ? '#ffffff1c' : '#0000001c'; if (black) c.fillRect(r.x + 4, r.y, r.w - 8, r.h - 14); else c.fillRect(r.x + 1, r.y + r.h - 12, r.w - 2, 6); }
    c.globalAlpha = 1;
    if (names !== 'off' && (!black || want)) {
      c.fillStyle = black ? '#fff' : '#3a302b';
      c.font = `600 ${Math.max(11, Math.min(18, r.w * .36))}px ${FONT}`; c.textAlign = 'center';
      c.fillText(label(m, names), r.x + r.w / 2, r.y + r.h - 20);
    }
    if (want) { c.fillStyle = COLOR.felt; c.beginPath(); c.arc(r.x + r.w / 2, r.y + r.h * (black ? .42 : .7) - 6, Math.min(9, r.w * .2), 0, 7); c.fill(); }
    if (aimed.has(m)) { c.strokeStyle = COLOR.finger; c.lineWidth = 4; c.beginPath(); c.roundRect(r.x + 3, r.y + 3, r.w - 6, r.h - 9, 5); c.stroke(); }
  };
  board.whites.forEach(key);
  for (let m = board.lo; m <= board.hi; m++) if (isBlack(m)) key(m);
  c.fillStyle = COLOR.felt; c.fillRect(board.pad, board.top - 5, board.width - 2 * board.pad, 6);
}

export function drawHands(c, hands, tips) {
  for (const p of hands) {
    c.strokeStyle = '#ffffffcc'; c.lineWidth = 2; c.beginPath();
    for (const [a, b] of BONES) { c.moveTo(p[a].x, p[a].y); c.lineTo(p[b].x, p[b].y); }
    c.stroke();
    p.forEach((q, i) => { const tip = tips.includes(i); c.fillStyle = tip ? COLOR.finger : '#fff'; c.beginPath(); c.arc(q.x, q.y, tip ? 8 : 3, 0, 7); c.fill(); });
  }
}

export function drawSparks(c, sparks, dt) {
  for (let i = sparks.length; i--;) {
    const s = sparks[i];
    if ((s.life -= dt * 2) <= 0) { sparks.splice(i, 1); continue; }
    s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 320 * dt;
    c.globalAlpha = s.life; c.fillStyle = COLOR.brass; c.fillRect(s.x, s.y, 3, 3);
  }
  c.globalAlpha = 1;
}
