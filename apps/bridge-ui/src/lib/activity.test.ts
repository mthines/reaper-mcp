import { describe, expect, it } from 'vitest';
import { buildChunks, loopOf, GAP_MS } from './activity';
import type { CommandEntry } from './commands';

let n = 0;
const at = (sec: number) => 1_000_000 + sec * 1000;
function call(c: string, sec: number, p: Record<string, unknown> = {}, extra: Partial<CommandEntry> = {}): CommandEntry {
  return { n: ++n, t: at(sec), c, ms: 5, ok: true, s: 'a', p: JSON.stringify(p), ...extra };
}
const level = (sec: number, track: number, name: string, a: number, b: number) =>
  call('set_track_property', sec, { trackIndex: track, property: 'volume', value: b }, { r: { rows: [{ t: name, p: 'volume', s: 'db', a, b }] } });
const lufs = (sec: number, track: number, v: number) => call('read_track_lufs', sec, { trackIndex: track }, { r: { integrated: v } });

describe('Activity chunks', () => {
  it('chunks calls that follow each other closely into one and splits on a long gap', () => {
    const log = [lufs(0, 1, -12), level(2, 1, 'Vox', -6, -5), level(4, 1, 'Vox', -5, -4), level(4 + GAP_MS / 1000 + 5, 1, 'Vox', -4, -3)];
    const chunks = buildChunks(log, at(200));
    expect(chunks).toHaveLength(2);
    expect(chunks[1].entries).toHaveLength(3);
    expect(chunks[0].entries).toHaveLength(1);
  });

  it('chunks start a new one when the agent moves on to another track after a change', () => {
    const log = [level(0, 1, 'Vox', -6, -5), level(2, 1, 'Vox', -5, -4), level(4, 2, 'Bass', -9, -8)];
    const chunks = buildChunks(log, at(10));
    expect(chunks).toHaveLength(2);
    expect(chunks[1].lines.map((l) => l.target)).toEqual(['Vox']);
    expect(chunks[0].lines.map((l) => l.target)).toEqual(['Bass']);
  });

  it('chunks never mix two agents, even when their calls interleave', () => {
    const log = [call('read_track_lufs', 0, { trackIndex: 1 }, { s: 'a' }), call('read_track_lufs', 1, { trackIndex: 1 }, { s: 'b' }), call('read_track_lufs', 2, { trackIndex: 1 }, { s: 'a' })];
    const chunks = buildChunks(log, at(5));
    expect(chunks).toHaveLength(2);
    expect(chunks.map((c) => c.entries.length).sort()).toEqual([1, 2]);
  });

  it('chunks that only read are titled as looking around and count no changes', () => {
    const [c] = buildChunks([lufs(0, 1, -12), call('list_tracks', 1)], at(3));
    expect(c.title).toBe('Looked around');
    expect(c.changes).toBe(0);
    expect(c.reads).toBe(2);
  });

  it('chunks count refused calls so they are never hidden inside a net change', () => {
    const refused = call('set_track_property', 3, { trackIndex: 1 }, { ok: false, e: 'refused: read-only mode' });
    const [c] = buildChunks([level(0, 1, 'Vox', -6, -5), refused], at(5));
    expect(c.refused + c.errors).toBe(1);
  });

  it('chunks mark only the newest chunk of a connected agent as live', () => {
    const log = [level(0, 1, 'Vox', -6, -5), level(100, 2, 'Bass', -9, -8)];
    const chunks = buildChunks(log, at(105), () => true);
    expect(chunks.map((c) => c.live)).toEqual([true, false]);
    expect(buildChunks(log, at(105), () => false)[0].live).toBe(false);
    expect(buildChunks(log, at(100 + GAP_MS / 1000 + 10))[0].live).toBe(false);
  });
});

describe('Activity whose calls count', () => {
  it('chunks leave out calls the person made from the page', () => {
    const fromPage = call('snapshot_restore', 1, {}, { s: undefined, src: 'page' });
    const chunks = buildChunks([level(0, 1, 'Vox', -6, -5), fromPage], at(4));
    expect(chunks).toHaveLength(1);
    expect(chunks[0].entries).toHaveLength(1);
  });
});

describe('Activity net change', () => {
  it('net change merges several nudges of one fader into first before to last after', () => {
    const [c] = buildChunks([level(0, 1, 'Vox', -6, -5.5), level(2, 1, 'Vox', -5.5, -5), level(4, 1, 'Vox', -5, -4.2)], at(6));
    expect(c.lines).toHaveLength(1);
    expect(c.lines[0]).toMatchObject({ target: 'Vox', what: 'Level', before: '−6.0 dB', after: '−4.2 dB', dir: 'up', delta: '1.8 dB' });
  });

  it('net change drops a value that ended where it started', () => {
    const [c] = buildChunks([level(0, 1, 'Vox', -6, -3), level(2, 1, 'Vox', -3, -6)], at(4));
    expect(c.lines.filter((l) => l.what === 'Level')).toHaveLength(0);
  });

  it('net change reports plugins added by name and cancels one added then removed', () => {
    const chain = (fx: string[], was: string[]) => ({ chains: [{ t: 'Vox', fx: fx.map((f, i) => [f, '', `id-${f}`, '']), was: was.map((f) => [f, '', `id-${f}`, '']) }] });
    const added = call('add_fx', 0, { trackIndex: 1 }, { r: chain(['VST3: Pro-Q 3'], []) });
    const more = call('add_fx', 2, { trackIndex: 1 }, { r: chain(['VST3: Pro-Q 3', 'ReaComp'], ['VST3: Pro-Q 3']) });
    const [c] = buildChunks([added, more], at(5));
    const line = c.lines.find((l) => l.what === 'Plugins');
    expect(line?.added).toEqual(['Pro-Q 3', 'ReaComp']);
    expect(line?.after).toBe('Added Pro-Q 3, ReaComp');
  });

  it('net change titles a one-track chunk from what happened, never from a goal', () => {
    const [c] = buildChunks([level(0, 1, 'Lead Vox', -5, -4.2)], at(3));
    expect(c.title).toBe('“Lead Vox”: level up 0.8 dB');
  });

  it('net change counts edits it cannot draw instead of dropping them', () => {
    const [c] = buildChunks([call('set_project_settings', 0, {}, { r: { weird: 1 } })], at(2));
    expect(c.lines.at(-1)).toMatchObject({ what: 'Also', after: '1 other edit' });
  });
});

describe('Activity loops', () => {
  it('loops find a reading, a change on the same track and the same reading again', () => {
    const log = [lufs(0, 1, -10.8), level(2, 1, 'Vox', -6, -5), lufs(5, 1, -11.1)];
    const [c] = buildChunks(log, at(8));
    expect(c.loops).toHaveLength(1);
    expect(c.loops[0]).toMatchObject({ track: 1, from: -10.8, to: -11.1 });
    expect(c.loops[0].text).toContain('▼ 0.3 LU');
    expect(c.loops[0].text).not.toMatch(/verified|fixed/i);
  });

  it('loops need the change to be on the measured track', () => {
    const log = [lufs(0, 1, -10.8), level(2, 3, 'Drums', -6, -5), lufs(5, 1, -10.8)];
    expect(buildChunks(log, at(8)).flatMap((c) => c.loops)).toHaveLength(0);
  });

  it('loops need a second reading after the change', () => {
    expect(buildChunks([lufs(0, 1, -10.8), level(2, 1, 'Vox', -6, -5)], at(4))[0].loops).toHaveLength(0);
  });

  it('loops are found for any call that belongs to one, with its chunk', () => {
    const log = [lufs(0, 1, -10.8), level(2, 1, 'Vox', -6, -5), lufs(5, 1, -11.1)];
    const chunks = buildChunks(log, at(8));
    for (const e of log) expect(loopOf(chunks, e.n)?.loop.track).toBe(1);
    expect(loopOf(chunks, 999_999)).toBeNull();
  });
});

describe('Activity net change names', () => {
  it('net change names an automation edit by the track name and the master as Master', () => {
    const env = (sec: number, track: number) => call('insert_envelope_point', sec, { trackIndex: track }, { r: { from: 0, to: 1, pts: [], env: 'Volume' } });
    const [c] = buildChunks([level(0, 3, 'Vox', -6, -5), env(2, 3)], at(5));
    expect(c.title).toBe('“Vox”: level up 1.0 dB, automation changed');
    const [m] = buildChunks([env(0, -1)], at(3));
    expect(m.lines[0].target).toBe('Master');
  });
});
