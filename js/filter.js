// One Euro filter (Casiez, Roussel and Vogel, 2012): steady when the finger rests, quick when it moves.
export class OneEuro {
  constructor(minCutoff = 1.4, beta = .015) { this.minCutoff = minCutoff; this.beta = beta; this.speed = 0; }
  next(value, time) {
    if (this.time === undefined) { this.time = time; return this.value = value; }
    const dt = Math.max(.001, time - this.time);
    this.time = time;
    this.speed += smoothing(1, dt) * ((value - this.value) / dt - this.speed);
    return this.value += smoothing(this.minCutoff + this.beta * Math.abs(this.speed), dt) * (value - this.value);
  }
}
const smoothing = (cutoff, dt) => 1 / (1 + 1 / (2 * Math.PI * cutoff * dt));
