import test from 'node:test';
import assert from 'node:assert/strict';
import { SONGS } from '../js/songs/index.js';

test('every song has a unique id', () => assert.equal(new Set(SONGS.map(s => s.id)).size, SONGS.length));
for (const song of SONGS) test(`${song.title} has valid notes`, () => {
  assert.ok(song.parts.length >= 2);
  for (const n of song.parts.flat()) { assert.ok(n.midi >= 60 && n.midi <= 84, `note ${n.midi}`); assert.ok(n.beats > 0); }
});
