import test from 'node:test';
import assert from 'node:assert/strict';
import { OneEuro } from '../js/filter.js';

test('a resting finger is steadier after filtering', () => {
  const f = new OneEuro(); let raw = 0, smooth = 0;
  for (let i = 0; i < 120; i++) { const noise = i % 2 ? 4 : -4, v = f.next(100 + noise, i / 30); if (i > 20) { raw += Math.abs(noise); smooth += Math.abs(v - 100); } }
  assert.ok(smooth < raw / 2);
});
test('a moving finger is followed', () => { const f = new OneEuro(); let v; for (let i = 0; i < 30; i++) v = f.next(i * 20, i / 30); assert.ok(Math.abs(v - 580) < 60); });
