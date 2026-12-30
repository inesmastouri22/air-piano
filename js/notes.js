// Note names and MIDI numbers. C4 is 60.
export const PITCHES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const SOLFEGE = ['Do', 'Do♯', 'Ré', 'Ré♯', 'Mi', 'Fa', 'Fa♯', 'Sol', 'Sol♯', 'La', 'La♯', 'Si'];

export const toMidi = name => PITCHES.indexOf(name.slice(0, -1)) + 12 * (Number(name.slice(-1)) + 1);
export const isBlack = midi => PITCHES[midi % 12].length > 1;
export const octave = midi => Math.floor(midi / 12) - 1;
export const label = (midi, style) => style === 'do' ? SOLFEGE[midi % 12] : PITCHES[midi % 12].replace('#', '♯');

// "E4 D4:.5 | C4:2" becomes parts of { midi, beats }. A note without a number lasts one beat.
export const parseScore = text => text.split('|').map(part => part.trim().split(/\s+/).map(token => {
  const [name, beats] = token.split(':');
  return { midi: toMidi(name), beats: Number(beats || 1) };
}));
