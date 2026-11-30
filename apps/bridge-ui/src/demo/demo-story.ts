/** One call of the scripted session: seconds before the end of the seeded history, then what the agent sent and the bridge kept */
export interface StoryCall {
  ago: number;
  c: string;
  p: Record<string, unknown>;
  ms?: number;
  r?: Record<string, unknown>;
  ok?: false;
  e?: string;
}

const chain = (track: string, fx: string[], was: string[]) => ({
  chains: [{ t: track, fx: fx.map((f, i) => [f, '', `${track}-${i}-${f}`, '']), was: was.map((f, i) => [f, '', `${track}-${i}-${f}`, '']) }],
});
const level = (track: string, a: number, b: number) => ({ rows: [{ t: track, p: 'volume', s: 'db', a, b }] });
const lufs = (integrated: number, peak: number) => ({ integrated, shortTerm: integrated + 0.6, momentary: integrated + 1.4, truePeakL: peak, truePeakR: peak - 0.3, duration: 3 });

/**
 * The demo agent's afternoon on "Midnight Drive", oldest first: it looks around, tames the lead vocal and re-measures,
 * pulls the bass back (one call refused), then checks headroom on the master. Gaps between the parts are over the
 * Activity view's 20 s, so each part is its own chunk; the real tool results are what the drawer would show.
 */
export const STORY: StoryCall[] = [
  // Looking around
  { ago: 760, c: 'get_project_info', p: {}, ms: 2 },
  { ago: 757, c: 'list_tracks', p: {}, ms: 3 },
  { ago: 752, c: 'read_track_lufs', p: { trackIndex: -1 }, ms: 18, r: lufs(-10.8, -0.4) },
  // The lead vocal is harsh: hear it, cut it, hear it again
  { ago: 600, c: 'read_track_lufs', p: { trackIndex: 1 }, ms: 18, r: lufs(-14.2, -3.1) },
  { ago: 592, c: 'add_fx', p: { trackIndex: 1, fxName: 'VST3: Pro-Q 3' }, ms: 22, r: chain('Lead Vox', ['VST3: Pro-Q 3'], []) },
  { ago: 586, c: 'add_fx', p: { trackIndex: 1, fxName: 'ReaComp' }, ms: 19, r: chain('Lead Vox', ['VST3: Pro-Q 3', 'ReaComp'], ['VST3: Pro-Q 3']) },
  { ago: 580, c: 'set_track_property', p: { trackIndex: 1, property: 'volume', value: -4.2 }, ms: 1, r: level('Lead Vox', -5, -4.2) },
  { ago: 572, c: 'read_track_lufs', p: { trackIndex: 1 }, ms: 18, r: lufs(-13.9, -3.4) },
  // Guitars and bass step back for the vocal
  { ago: 420, c: 'set_track_property', p: { trackIndex: 2, property: 'volume', value: -9.8 }, ms: 1, r: level('Bass', -9, -9.8) },
  { ago: 414, c: 'set_track_property', p: { trackIndex: 2, property: 'mute', value: 1 }, ms: 1, ok: false, e: 'Refused: read-only mode is on in the MCP Bridge window. Ask the user to turn it off.' },
  { ago: 408, c: 'add_fx', p: { trackIndex: 2, fxName: 'ReaComp' }, ms: 20, r: chain('Bass', ['ReaComp'], []) },
  // Headroom on the master
  { ago: 50, c: 'read_track_lufs', p: { trackIndex: -1 }, ms: 18, r: lufs(-10.8, -0.4) },
  { ago: 42, c: 'set_track_property', p: { trackIndex: -1, property: 'volume', value: -0.7 }, ms: 1, r: level('Master', 0, -0.7) },
  { ago: 32, c: 'read_track_lufs', p: { trackIndex: -1 }, ms: 18, r: lufs(-11.5, -1.1) },
  { ago: 24, c: 'snapshot_save', p: { name: 'after-vocal-and-headroom' }, ms: 60 },
];
