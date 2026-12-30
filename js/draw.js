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
