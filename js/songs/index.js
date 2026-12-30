import { parseScore } from '../notes.js';
import jingle from './jingle-bells.js';
import ode from './ode-to-joy.js';
import twinkle from './twinkle.js';

// In order of difficulty
export const SONGS = [jingle, ode, twinkle]
  .map(song => ({ ...song, parts: parseScore(song.score) }));
