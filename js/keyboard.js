import { isBlack } from './notes.js';

// The smallest keyboard that holds these notes, starting and ending on a white key.
export function fitRange(midis, minWhites) {
  let lo = Math.min(...midis), hi = Math.max(...midis), up = true;
  while (isBlack(lo)) lo--;
  while (isBlack(hi)) hi++;
  while (whites(lo, hi).length < minWhites) {
    if (up) do hi++; while (isBlack(hi));
    else do lo--; while (isBlack(lo));
    up = !up;
  }
  return { lo, hi };
}

const whites = (lo, hi) => {
  const list = [];
  for (let m = lo; m <= hi; m++) if (!isBlack(m)) list.push(m);
  return list;
};

// With the camera on, the keys sit higher, so hands stay in the picture.
export function layout({ lo, hi }, width, height, camera) {
  const keys = whites(lo, hi), pad = camera ? width * .06 : 0;
  return { lo, hi, width, whites: keys, pad, keyWidth: (width - 2 * pad) / keys.length,
    top: height * (camera ? .58 : .6), height: height * (camera ? .27 : .4) };
}

export function keyRect(board, midi) {
  const { whites, pad, keyWidth, top, height } = board;
  if (!isBlack(midi)) return { x: pad + whites.indexOf(midi) * keyWidth, y: top, w: keyWidth, h: height };
  const w = keyWidth * .56;
  return { x: pad + (whites.indexOf(midi - 1) + 1) * keyWidth - w / 2, y: top, w, h: height * .6 };
}
export const keyCenter = (board, midi) => { const r = keyRect(board, midi); return r.x + r.w / 2; };

// Mouse and touch: the exact key under the pointer.
export function keyAt(board, x, y) {
  if (x < board.pad || x > board.width - board.pad || y < board.top || y > board.top + board.height) return null;
  for (let m = board.lo; m <= board.hi; m++) if (isBlack(m)) {
    const r = keyRect(board, m);
    if (x >= r.x && x <= r.x + r.w && y <= r.y + r.h) return m;
  }
  return board.whites[Math.min(board.whites.length - 1, Math.floor((x - board.pad) / board.keyWidth))];
}

// Camera: a finger has no exact position, so take the nearest key centre.
// `blacks` lists the black keys in use. The others are skipped, which gives white keys their full width.
// `current` is the key already aimed at. It keeps a small advantage, so the aim does not flicker.
export function aimKey(board, x, { blacks = null, current = null } = {}) {
  if (x < board.pad - board.keyWidth / 2 || x > board.width - board.pad + board.keyWidth / 2) return null;
  let best = null, bestDistance = Infinity;
  for (let m = board.lo; m <= board.hi; m++) {
    if (isBlack(m) && blacks && !blacks.has(m)) continue;
    let d = Math.abs(x - keyCenter(board, m));
    if (m === current) d -= board.keyWidth * .12;
    if (d < bestDistance) { best = m; bestDistance = d; }
  }
  return best;
}
