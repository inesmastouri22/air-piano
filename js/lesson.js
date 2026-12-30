// The state of one lesson. Time is counted in beats; note.state is 0 waiting, 1 played, 2 missed.
export class Lesson {
  constructor(notes, mode, beatsPerSecond) {
    let at = 0;
    this.notes = notes.map(n => { const note = { ...n, at, state: 0 }; at += n.beats; return note; });
    this.mode = mode;
    this.bps = beatsPerSecond;
    this.reset();
  }
  reset() {
    this.time = this.mode === 'learn' ? -1.5 : -3;
    this.index = this.hits = this.wrong = 0;
    this.running = false;
    this.notes.forEach(n => n.state = 0);
  }
  get next() { return this.notes[this.index]; }

  // Moves time forward. Returns the notes to sound (listen mode) and whether the lesson has ended.
  tick(seconds) {
    const sound = [], step = seconds * this.bps;
    if (this.mode === 'learn') this.time = this.next ? Math.min(this.time + step * 1.6, this.next.at) : this.time + step;
    else this.time += step;
    if (this.mode === 'listen') while (this.next && this.time >= this.next.at) sound.push(this.notes[this.index++]);
    if (this.mode === 'play') {
      for (const n of this.notes) if (!n.state && this.time > n.at + .42 * this.bps) n.state = 2;
      const i = this.notes.findIndex(n => !n.state);
      this.index = i < 0 ? this.notes.length : i;
    }
    const last = this.notes.at(-1), done = !this.next && this.time >= last.at + Math.min(last.beats, 1.5);
    if (done) this.running = false;
    return { sound, done };
  }

  // `matches(midi)` says if the press counts for that note. `delay` is the camera lag in seconds.
  press(matches, delay = 0) {
    if (this.mode === 'learn') {
      const note = this.next;
      if (!note) return null;
      if (!matches(note.midi)) { this.wrong++; return null; }
      note.state = 1;
      this.index++;
      this.hits++;
      this.time = Math.max(this.time, note.at);
      return note;
    }
    let best = null, window = .3 * this.bps;
    for (const n of this.notes) if (!n.state && matches(n.midi)) {
      const d = Math.abs(n.at - (this.time - delay * this.bps));
      if (d < window) { best = n; window = d; }
    }
    if (best) { best.state = 1; this.hits++; }
    return best;
  }
  get accuracy() {
    const n = this.notes.length;
    return Math.round(100 * (this.mode === 'learn' ? n / (n + this.wrong) : this.hits / n));
  }
}
