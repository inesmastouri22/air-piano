import { parseScore } from '../notes.js';
import jingle from './jingle-bells.js';
import ode from './ode-to-joy.js';
import twinkle from './twinkle.js';
import birthday from './happy-birthday.js';
import canon from './canon-in-d.js';
import swan from './swan-lake.js';
import green from './greensleeves.js';
import elise from './fur-elise.js';
import moon from './moonlight-sonata.js';
import king from './mountain-king.js';

// In order of difficulty
export const SONGS = [jingle, ode, twinkle, birthday, canon, swan, green, elise, moon, king]
  .map(song => ({ ...song, parts: parseScore(song.score) }));
