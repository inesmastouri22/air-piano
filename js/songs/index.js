import { parseScore } from '../notes.js';
import jingle from './jingle-bells.js';
import ode from './ode-to-joy.js';

// In order of difficulty
export const SONGS = [jingle, ode]
  .map(song => ({ ...song, parts: parseScore(song.score) }));
