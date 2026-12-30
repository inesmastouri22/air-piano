import { parseScore } from '../notes.js';
import jingle from './jingle-bells.js';

// In order of difficulty
export const SONGS = [jingle]
  .map(song => ({ ...song, parts: parseScore(song.score) }));
