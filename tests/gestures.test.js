import test from 'node:test';
import assert from 'node:assert/strict';
import { TapDetector, PinchDetector, HandTracks } from '../js/gestures.js';
const run = path => { const d = new TapDetector(), hits = []; path.forEach(([x, y], i) => { const h = d.update(x, y, 100, i / 30); if (h) hits.push(Math.round(h.x)); }); return hits; };
const rest = n => Array(n).fill([200, 100]);

test('a quick tap plays once, on the key aimed at before the tap', () => assert.deepEqual(run([...rest(5), [204, 115], [212, 140], [215, 150], [215, 150], [205, 120], ...rest(5)]), [200]));
test('two taps play twice', () => { const tap = [[200, 120], [200, 145], [200, 120], [200, 100], [200, 100]]; assert.equal(run([...rest(3), ...tap, ...tap]).length, 2); });
test('slow movement plays nothing', () => assert.equal(run(Array.from({ length: 90 }, (_, i) => [200, 100 + i])).length, 0));
test('moving sideways plays nothing', () => assert.equal(run(Array.from({ length: 15 }, (_, i) => [200 + i * 30, 100 + i * 8])).length, 0));
test('a pinch must open before it plays again', () => { const p = new PinchDetector(); assert.deepEqual([50, 10, 10, 50, 10].map(g => !!p.update(1, g, 100)), [false, true, false, false, true]); });
test('hands keep their identity when their order changes', () => {
  const t = new HandTracks(100), [a, b] = t.match([{ x: 0, y: 0 }, { x: 500, y: 0 }], 0), [c, d] = t.match([{ x: 490, y: 0 }, { x: 10, y: 0 }], .03);
  assert.equal(a, d); assert.equal(b, c);
});
