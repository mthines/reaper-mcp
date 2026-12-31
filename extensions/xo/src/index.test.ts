import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from 'vitest';
import { mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import extension from './index.js';
import { fakeApi, makeLibrary, makeState, padKeys, type FakeFx } from './__fixtures__/xo.js';

const ROWS = [
  { id: 'kick-old', name: 'Old Kick.wav', category: 'Kick', lengthMs: 400.4, x: 0.5, y: 0.5 },
  { id: 'kick-near', name: 'Tight 808.wav', category: 'Kick', lengthMs: 250, x: 0.52, y: 0.5, brightness: 0.2 },
  { id: 'kick-far', name: 'Boom 808.wav', category: 'Kick', lengthMs: 900, x: 0.9, y: 0.9, brightness: 0.1, product: 'XOCP0003' },
  { id: 'snare-old', name: 'Old Snare.wav', category: 'Snare', lengthMs: 300, x: 0.1, y: 0.1 },
  { id: 'mine', name: 'palm.wav', category: 'Kick', lengthMs: 500, x: 0.6, y: 0.6, folder: 'Kaijú guitar' },
  { id: 'gone', name: 'Moved 808.wav', category: 'Kick', lengthMs: 100, x: 0.5, y: 0.51, folder: 'old', missing: true },
  { id: 'too-long', name: 'Loop 808.wav', category: 'Kick', lengthMs: 100, x: 0.5, y: 0.51, unsupported: 'Length' },
];

let dir: string;
let paths: Record<string, string>;
let library: string;

beforeAll(() => {
  dir = mkdtempSync(join(tmpdir(), 'xo-'));
  const made = makeLibrary(dir, ROWS);
  paths = made.paths;
  library = made.db;
  vi.stubEnv('REAPER_MCP_XO_DB', library);
});
afterAll(() => {
  vi.unstubAllEnvs();
  rmSync(dir, { recursive: true, force: true });
});

/** XO with the old kick on pad 1 and the old snare on pad 3, both trimmed. */
const before = () => ({
  ...padKeys(1, paths['kick-old'], 'kick-old', 'XOCP0001', 0.5, 0.5),
  ...padKeys(3, paths['snare-old'], 'snare-old', 'XOCP0001', 0.1, 0.1),
});

describe('xo extension', () => {
  let fx: FakeFx[];
  let reaper: ReturnType<typeof fakeApi>;

  beforeEach(async () => {
    fx = [
      { name: 'VST3: Pro-Q 3 (FabFilter)', state: new Uint8Array(32) },
      { name: 'VST3i: XO (XLN Audio) (18 out)', state: makeState(before()) },
    ];
    reaper = fakeApi(fx);
    await reaper.load(extension);
  });

  it('reads all eight pads with their role and the sample on each', async () => {
    const res = await reaper.call<{ fxIndex: number; pads: Record<string, unknown>[] }>('read_pads', { trackIndex: 0 });
    expect(res.fxIndex).toBe(1);
    expect(res.pads).toHaveLength(8);
    expect(res.pads[0]).toMatchObject({ pad: 1, role: 'Kick 1', id: 'kick-old', name: 'Old Kick.wav', category: 'Kick', lengthMs: 400 });
    expect(res.pads[2]).toMatchObject({ pad: 3, role: 'Snare', name: 'Old Snare.wav' });
  });

  const names = async (args: Record<string, unknown>) =>
    (await reaper.call<{ samples: { name: string }[] }>('search_samples', args)).samples.map((s) => s.name);

  it('lists from search the copy a set writes when two files share their content, and names the copy a pad holds', async () => {
    const copies = join(dir, 'copies');
    mkdirSync(copies);
    const twin = makeLibrary(copies, [
      { id: 'twin', name: 'z-Deep.wav', category: 'Kick', lengthMs: 100, x: 0.1, y: 0.1, folder: 'one' },
      { id: 'twin', name: 'Bang.wav', category: 'Kick', lengthMs: 100, x: 0.1, y: 0.1, folder: 'two' },
    ]);
    const deep = join(copies, 'one-z-Deep.wav');
    fx[1].state = makeState(padKeys(1, deep, 'twin', '', 0.1, 0.1));
    vi.stubEnv('REAPER_MCP_XO_DB', twin.db);
    try {
      const res = await reaper.call<{ pads: Record<string, unknown>[] }>('read_pads', { trackIndex: 0 });
      expect(res.pads[0]).toMatchObject({ id: 'twin', name: 'one-z-Deep.wav', source: deep });
      // Bang sorts first by name and is the only match for its word; a set writes the first copy by path.
      for (const query of [undefined, 'Bang']) {
        expect(await reaper.call('search_samples', { query })).toMatchObject({ matching: 1, samples: [{ name: 'z-Deep.wav', source: deep }] });
      }
      expect(await reaper.call('set_samples', { trackIndex: 0, dryRun: true, pads: [{ pad: 2, sample: 'twin' }] })).toMatchObject({ changes: [{ after: 'z-Deep.wav' }] });
    } finally {
      vi.stubEnv('REAPER_MCP_XO_DB', library);
    }
  });

  it('searches by category, words and length, leaving out missing and unsupported files', async () => {
    expect(await names({ category: 'kick', query: '808' })).toEqual(['Boom 808.wav', 'Tight 808.wav']);
    expect(await names({ category: 'kick', query: '808', maxLengthMs: 250 })).toEqual(['Tight 808.wav']);
    expect(await names({ query: 'guitar PALM' })).toEqual(['palm.wav']);
    expect(await names({ category: 'kick', sort: 'darkest', limit: 2 })).toEqual(['Boom 808.wav', 'Tight 808.wav']);
  });

  it('counts only the samples it can return as matching', async () => {
    // Two 808 kicks can be loaded; the moved and the unsupported one cannot.
    expect(await reaper.call('search_samples', { query: '808', limit: 1 })).toMatchObject({ matching: 2 });
  });

  it('ranks by closeness on the sound map and does not return the sample itself', async () => {
    expect(await names({ category: 'kick', similarTo: 'kick-old' })).toEqual(['Tight 808.wav', 'palm.wav', 'Boom 808.wav']);
  });

  it('puts a sample on the named pad and keeps every other byte of the state', async () => {
    const res = await reaper.call('set_samples', { trackIndex: 0, pads: [{ pad: 1, sample: 'mine' }] });
    expect(res).toEqual({ written: true, changes: [{ pad: 1, role: 'Kick 1', before: 'Old Kick.wav', after: 'palm.wav' }] });
    const expected = makeState({ ...before(), ...padKeys(1, paths['mine'], 'mine', '', 0.6, 0.6, '0') });
    expect(Buffer.from(fx[1].state).equals(Buffer.from(expected))).toBe(true);
  });

  it('fills a pad that had no sample, and several pads in one write', async () => {
    await reaper.call('set_samples', { trackIndex: 0, pads: [{ pad: 3, sample: 'kick-far' }, { pad: 8, sample: 'kick-near' }] });
    const res = await reaper.call<{ pads: { name: string }[] }>('read_pads', { trackIndex: 0 });
    expect([res.pads[0].name, res.pads[2].name, res.pads[7].name]).toEqual(['Old Kick.wav', 'Boom 808.wav', 'Tight 808.wav']);
    expect(reaper.writes()).toBe(1);
  });

  it('writes nothing on a dry run', async () => {
    const res = await reaper.call('set_samples', { trackIndex: 0, dryRun: true, pads: [{ pad: 1, sample: 'kick-near' }] });
    expect(res).toMatchObject({ written: false, changes: [{ before: 'Old Kick.wav', after: 'Tight 808.wav' }] });
    expect(reaper.writes()).toBe(0);
  });

  it('writes nothing when any sample is unknown or its file is gone', async () => {
    const res = await reaper.call('set_samples', { trackIndex: 0, pads: [{ pad: 1, sample: 'kick-near' }, { pad: 3, sample: 'gone' }] });
    expect(res.error).toContain('gone');
    expect(reaper.writes()).toBe(0);
  });

  it.each([
    ['a state layout it does not know', new Uint8Array(32), 'not a state layout'],
    ['a key without a value', makeState({ lone: 'x\0extra' }), 'key without a value'],
  ])('refuses %s', async (_, state, error) => {
    fx[1].state = state;
    const res = await reaper.call('set_samples', { trackIndex: 0, pads: [{ pad: 1, sample: 'mine' }] });
    expect(res.error).toContain(error);
    expect(reaper.writes()).toBe(0);
  });

  it.each([
    ['no XO', 0, 'If XO was renamed, pass fxIndex'],
    ['two XOs', 2, 'pass fxIndex'],
  ])('asks which FX to edit when the track has %s', async (_, count, error) => {
    const xo = fx[1];
    fx.splice(1, 1, ...Array.from({ length: count }, () => ({ ...xo })));
    const res = await reaper.call('set_samples', { trackIndex: 0, pads: [{ pad: 1, sample: 'mine' }] });
    expect(res.error).toContain(error);
    expect(reaper.writes()).toBe(0);
  });

  it('refuses a pad outside 1-8 and an FX that is not XO', async () => {
    await expect(reaper.call('set_samples', { trackIndex: 0, pads: [{ pad: 9, sample: 'mine' }] })).rejects.toThrow();
    const res = await reaper.call('set_samples', { trackIndex: 0, fxIndex: 0, pads: [{ pad: 1, sample: 'mine' }] });
    expect(res.error).toContain('not XO');
    expect(reaper.writes()).toBe(0);
  });
});
