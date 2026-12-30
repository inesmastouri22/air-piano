import test from 'node:test';
import assert from 'node:assert/strict';
import { Lesson } from '../js/lesson.js';
const notes = [{ midi: 60, beats: 1 }, { midi: 62, beats: 1 }], is = m => x => x === m;

test('learn mode waits for the right key', () => {
  const l = new Lesson(notes, 'learn', 1);
  for (let i = 0; i < 100; i++) l.tick(.1);
  assert.equal(l.time, 0);
  assert.equal(l.press(is(61)), null);
  assert.equal(l.press(is(60)).midi, 60);
  assert.equal(l.press(is(62)).midi, 62);
  assert.equal(l.accuracy, 67);
});
test('play mode scores timing', () => {
  const l = new Lesson(notes, 'play', 1);
  while (l.time < 0) l.tick(.05);
  assert.ok(l.press(is(60)));
  while (!l.tick(.05).done);
  assert.equal(l.accuracy, 50);
});
test('listen mode sounds every note once', () => { const l = new Lesson(notes, 'listen', 1), heard = []; let r; do { r = l.tick(.05); heard.push(...r.sound); } while (!r.done); assert.equal(heard.length, 2); });
