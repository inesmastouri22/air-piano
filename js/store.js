// Settings and finished parts, kept in this browser only.
const KEY = 'air-piano-v1';
export const settings = { song: 'ode', part: 0, mode: 'learn', style: 'one', speed: 70, tap: 5, names: 'abc', assist: true, done: {} };
try { Object.assign(settings, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { /* storage is off: use the defaults */ }
export const save = () => { try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch { /* keep playing */ } };
