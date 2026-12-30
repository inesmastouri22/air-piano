import test from 'node:test';
import assert from 'node:assert/strict';
import { toMidi, isBlack, label, parseScore } from '../js/notes.js';

test('note names become MIDI numbers', () => { assert.equal(toMidi('C4'), 60); assert.equal(toMidi('A4'), 69); assert.equal(toMidi('D#5'), 75); });
test('black keys are the sharps', () => { assert.ok(isBlack(61)); assert.ok(!isBlack(64)); });
test('labels in both styles', () => { assert.equal(label(63, 'abc'), 'D♯'); assert.equal(label(67, 'do'), 'Sol'); });
test('a score splits into parts', () => assert.deepEqual(parseScore('C4 D4:.5 | E4:2'), [[{ midi: 60, beats: 1 }, { midi: 62, beats: .5 }], [{ midi: 64, beats: 2 }]]));
