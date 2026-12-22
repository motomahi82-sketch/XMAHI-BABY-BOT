import fs from 'node:fs';
const file = 'data/state.json';
fs.mkdirSync('data', { recursive: true });
let state = { connected: false, startedAt: Date.now(), warnings: {} };
try { if (fs.existsSync(file)) state = { ...state, ...JSON.parse(fs.readFileSync(file, 'utf8')) }; } catch {}
export function getState() { return state; }
export function patchState(patch) {
  state = { ...state, ...patch };
  fs.writeFileSync(file, JSON.stringify(state, null, 2));
  return state;
}
