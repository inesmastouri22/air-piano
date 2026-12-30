import test from 'node:test';
import assert from 'node:assert/strict';
import { fitRange, layout, keyCenter, keyAt, aimKey } from '../js/keyboard.js';
const board = layout({ lo: 60, hi: 72 }, 800, 600, false);

test('a range starts and ends on white keys', () => { const r = fitRange([61, 66], 5); assert.equal(r.lo, 60); assert.ok(r.hi >= 67); });
test('a pointer finds black and white keys', () => {
  assert.equal(keyAt(board, 100, board.top + 10), 61);
  assert.equal(keyAt(board, 100, board.top + board.height - 5), 62);
  assert.equal(keyAt(board, 100, 10), null);
});
test('aiming at a key centre finds that key', () => { for (let m = 60; m <= 72; m++) assert.equal(aimKey(board, keyCenter(board, m)), m); });
test('unused black keys leave white keys their full width', () => {
  assert.equal(aimKey(board, 104), 61);
  assert.equal(aimKey(board, 104, { blacks: new Set() }), 62);
});
test('the aimed key does not flicker at an edge', () => {
  const blacks = new Set();
  assert.equal(aimKey(board, 103, { blacks }), 62);
  assert.equal(aimKey(board, 103, { blacks, current: 60 }), 60);
});
test('far outside the keyboard there is no key', () => assert.equal(aimKey(layout({ lo: 60, hi: 72 }, 800, 600, true), 0), null));
