import { parseScore } from '../notes.js';
import jingle from './jingle-bells.js';
import ode from './ode-to-joy.js';
import twinkle from './twinkle.js';
import birthday from './happy-birthday.js';
import canon from './canon-in-d.js';

// In order of difficulty
export const SONGS = [jingle, ode, twinkle, birthday, canon]
  .map(song => ({ ...song, parts: parseScore(song.score) }));
