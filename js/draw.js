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
