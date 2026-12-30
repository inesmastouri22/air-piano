// Finger gestures. Distances are measured in palm lengths, so they work near to and far from the camera.
// Times are in seconds.

// A tap is a quick move down. The key is the one the finger was over BEFORE the move,
// because fingertips drift sideways on the way down.
export class TapDetector {
  constructor(depth = .22) { this.depth = depth; this.ready = true; }
  update(x, y, palm, time) {
    const before = this.last;
    this.last = { x, y, time };
    if (!before) { this.rest = this.last; return null; }
    if (!this.ready) {
      this.low = Math.max(this.low, y);
      if (this.low - y > palm * this.depth * .45) { this.ready = true; this.rest = this.last; }
      return null;
    }
    const speed = (y - before.y) / Math.max(.001, time - before.time) / palm;
    if (speed < .8 || time - this.rest.time > .4) { this.rest = this.last; return null; }
    const down = y - this.rest.y, side = Math.abs(x - this.rest.x);
    if (down < palm * this.depth || side > down) return null;
    this.ready = false;
    this.low = y;
    return { x: this.rest.x };
  }
}

// A pinch closes when thumb and index touch, and must open again before the next one.
export class PinchDetector {
  constructor() { this.open = false; }
  update(x, gap, palm) {
    const g = gap / palm;
    if (g > .36) this.open = true;
    else if (g < .22 && this.open) { this.open = false; return { x }; }
    return null;
  }
}

// Keeps the same identity for a hand between frames, matched by where its wrist was.
export class HandTracks {
  constructor(maxJump, keep = .3) { this.maxJump = maxJump; this.keep = keep; this.tracks = []; }
  match(wrists, time) {
    this.tracks = this.tracks.filter(t => time - t.time < this.keep);
    const free = new Set(this.tracks);
    return wrists.map(w => {
      let best = null, distance = this.maxJump;
      for (const t of free) { const d = Math.hypot(t.x - w.x, t.y - w.y); if (d < distance) { best = t; distance = d; } }
      if (best) free.delete(best);
      else this.tracks.push(best = { data: {} });
      Object.assign(best, { x: w.x, y: w.y, time });
      return best.data;
    });
  }
}
