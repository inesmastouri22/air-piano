// A small piano sound made with the Web Audio API: five partials that fade at different speeds.
let context, output;
const PARTIALS = [[1, .6, 2.6], [2.001, .26, 1.7], [3.004, .13, 1.1], [4.01, .07, .7], [5.02, .035, .45]];

// Browsers allow sound only after a click or a key press.
export function unlock() {
  if (!context) {
    context = new (window.AudioContext || window.webkitAudioContext)();
    output = context.createDynamicsCompressor();
    output.connect(context.destination);
  }
  if (context.state !== 'running') context.resume();
}

export function playTone(midi, volume = .5) {
  if (!context) return;
  const now = context.currentTime, freq = 440 * 2 ** ((midi - 69) / 12);
  const filter = context.createBiquadFilter(), gain = context.createGain();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(Math.min(9000, freq * 9), now);
  filter.frequency.exponentialRampToValueAtTime(freq * 2.2, now + 1.2);
  gain.gain.value = volume;
  filter.connect(gain).connect(output);
  for (const [ratio, level, fade] of PARTIALS) {
    const osc = context.createOscillator(), env = context.createGain();
    osc.frequency.value = freq * ratio;
    env.gain.setValueAtTime(0, now);
    env.gain.linearRampToValueAtTime(level, now + .005);
    env.gain.exponentialRampToValueAtTime(.0005, now + fade);
    osc.connect(env).connect(filter);
    osc.start(now);
    osc.stop(now + fade + .05);
  }
}
