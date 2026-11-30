import { EXAMPLE_NOW } from '../../demo/examples.js';
import type { CommandEntry } from '../../lib/commands.js';
import type { Session } from '../../lib/sessions.js';

let n = 100;
const ago = (sec: number) => EXAMPLE_NOW - sec * 1000;
const call = (c: string, sec: number, p: Record<string, unknown>, extra: Partial<CommandEntry> = {}): CommandEntry => ({
  n: ++n, t: ago(sec), c, ms: 6, ok: true, s: 'a1', p: JSON.stringify(p), ...extra,
});
const level = (sec: number, track: number, name: string, a: number, b: number) =>
  call('set_track_property', sec, { trackIndex: track, property: 'volume', value: b }, { r: { rows: [{ t: name, p: 'volume', s: 'db', a, b }] } });
const lufs = (sec: number, track: number, v: number) => call('read_track_lufs', sec, { trackIndex: track }, { r: { integrated: v } });
const chain = (fx: string[], was: string[]) => ({
  chains: [{ t: 'Lead Vox', fx: fx.map((f) => [f, '', `id-${f}`, '']), was: was.map((f) => [f, '', `id-${f}`, '']) }],
});

/** Newest first, as the page holds it: an older chunk with a check, then a later one that ends in a refused call */
export const ACTIVITY_LOG: CommandEntry[] = [
  call('read_track_meters', 300, { trackIndex: 0 }),
  call('list_tracks', 298, {}),
  lufs(296, 1, -10.8),
  level(290, 1, 'Lead Vox', -6, -5.2),
  call('add_fx', 288, { trackIndex: 1, fxName: 'ReaComp' }, { r: chain(['VST3: Pro-Q 3', 'ReaComp'], ['VST3: Pro-Q 3']) }),
  lufs(284, 1, -11.1),
  call('list_tracks', 60, {}),
  level(54, 2, 'Bass', -9, -9.8),
  call('set_track_property', 50, { trackIndex: 2, property: 'volume' }, { ok: false, e: 'refused: read-only mode' }),
].reverse();

export const ACTIVITY_SESSIONS = new Map<string, Session>([
  ['a1', { id: 'a1', dir: '/Users/you/Music/midnight-drive', first: ago(400), last: ago(1), commands: ACTIVITY_LOG.length, errors: 1 }],
]);
export { EXAMPLE_NOW };
