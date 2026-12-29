/**
 * Vitest unit tests for tools/pitch.ts (detect_vocal_pitch, correct_vocal_pitch).
 * The sidecar is mocked; the bridge is a small fake holding one track's items, where a split
 * appends the right half at the end of the list (the worst case for item indexes).
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('../bridge.js', () => ({ sendCommand: vi.fn() }));
vi.mock('../sidecar.js', () => ({ getSidecarClient: vi.fn() }));
vi.mock('node:fs/promises', () => ({ unlink: vi.fn() }));

import { sendCommand } from '../bridge.js';
import { getSidecarClient } from '../sidecar.js';
import { unlink } from 'node:fs/promises';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { registerPitchTools, pitchPoints, applyTargets, type PitchNote } from './pitch.js';

const sendCommandMock = sendCommand as unknown as ReturnType<typeof vi.fn>;
const unlinkMock = unlink as unknown as ReturnType<typeof vi.fn>;
const getSidecarClientMock = getSidecarClient as unknown as ReturnType<typeof vi.fn>;

type ToolResult = { content: { type: string; text: string }[]; isError?: boolean };
type ToolCallback = (params: Record<string, unknown>) => Promise<ToolResult>;

function tool(name: string): ToolCallback {
  const tools: Record<string, ToolCallback> = {};
  registerPitchTools({
    tool: (n: string, _d: string, _s: unknown, cb: ToolCallback) => { tools[n] = cb; },
  } as unknown as McpServer);
  return tools[name];
}

const json = (r: ToolResult) => JSON.parse(r.content[0].text);

/** Notes in render time (the render starts at the call's startTime), as the sidecar reports them */
const NOTES = [
  { start: 1, end: 2, medianMidi: 59.7, name: 'C4', targetMidi: 60, offsetCents: 30, shiftCents: 30, confidence: 0.9 },
  { start: 3, end: 4, medianMidi: 64, name: 'E4', targetMidi: 64, offsetCents: 0, shiftCents: 0, skipped: 'in_tune', confidence: 0.9 },
  { start: 5, end: 6, medianMidi: 66.6, name: 'F#4', targetMidi: 67, offsetCents: -40, shiftCents: -40, confidence: 0.8 },
];

function sidecar() {
  const client = {
    isAvailable: vi.fn().mockReturnValue(true),
    detectPitch: vi.fn().mockImplementation(async (opts: { withContour?: boolean }) => ({
      engine: 'yin', key: 'C', scale: 'major', notes: structuredClone(NOTES),
      ...(opts.withContour ? { contour: [[1, 59.7], [1.03, 59.7]] } : {}),
    })),
  };
  getSidecarClientMock.mockReturnValue(client);
  return client;
}

interface Item { position: number; length: number; pitch: number; envelope: { time: number; semitones: number }[]; mode?: string }
let items: Item[] = [];
let laneWrites: { params: Record<string, unknown>; notes: Record<string, number>[] }[] = [];
let laneTargets: { start: number; stop: number; pitch: number }[] = [];
let laneApply: { data?: unknown; error?: string } = { error: 'NO_STORED_LANE' };
let laneApplies: Record<string, unknown>[] = [];

function bridge() {
  sendCommandMock.mockImplementation(async (type: string, params: Record<string, unknown>) => {
    const ok = (data: unknown) => ({ id: 'r', success: true, timestamp: 0, data });
    if (type === 'render_track_to_wav') return ok({ trackIndex: params['trackIndex'], trackName: 'Vox', wavPath: '/tmp/vox.wav', durationSeconds: 8, sampleRate: 44100, channelCount: 1 });
    if (type === '_log_result') return ok({});
    if (type === '_pitch_lane_write') {
      laneWrites.push({ params, notes: JSON.parse(params['notes'] as string) });
      return ok({ laneTrackIndex: 3, created: true, notes: laneWrites[laneWrites.length - 1].notes.length });
    }
    if (type === '_pitch_lane_read') return ok({ notes: laneTargets });
    if (type === '_pitch_lane_apply') {
      laneApplies.push(params);
      if (laneApply.error) return { id: 'r', success: false, timestamp: 0, error: laneApply.error };
      return ok(laneApply.data);
    }
    if (type === '_get_take_pitch') {
      return ok({ items: items.map((i, itemIndex) => ({ itemIndex, position: i.position, length: i.length, playRate: 1, pitch: i.pitch, envelopePoints: i.envelope.length })) });
    }
    if (type === '_set_take_pitch') {
      const item = items[params['itemIndex'] as number];
      const points = JSON.parse(params['points'] as string) as { time: number; semitones: number }[];
      if (params['replace'] !== false) item.envelope = [];
      item.envelope.push(...points);
      if (params['pitchMode']) item.mode = params['pitchMode'] as string;
      return ok({ insertedPoints: points.length, created: true, pitchMode: { mode: item.mode } });
    }
    throw new Error(`unexpected command ${type}`);
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  unlinkMock.mockResolvedValue(undefined);
  items = [{ position: 10, length: 8, pitch: 0, envelope: [] }];
  laneWrites = [];
  laneTargets = [];
  laneApply = { error: 'NO_STORED_LANE' };
  laneApplies = [];
  bridge();
});

describe('detect_vocal_pitch', () => {
  it('reports the notes in project time when the range starts later in the song', async () => {
    sidecar();
    const data = json(await tool('detect_vocal_pitch')({ trackIndex: 2, startTime: 10, endTime: 18 }));
    expect(data.notes.map((n: { start: number }) => n.start)).toEqual([11, 13, 15]);
    expect(data).toMatchObject({ key: 'C', total: 3 });
  });

  it('passes on what the bridge warned about the track\'s render', async () => {
    sidecar();
    const warning = 'This track uses fixed lanes and its render is digital silence.';
    const plain = sendCommandMock.getMockImplementation()!;
    sendCommandMock.mockImplementation(async (type: string, params: Record<string, unknown>) => {
      const res = await plain(type, params);
      return type === 'render_track_to_wav' ? { ...res, data: { ...(res.data as object), warnings: [warning] } } : res;
    });
    expect(json(await tool('detect_vocal_pitch')({ trackIndex: 2, startTime: 10, endTime: 18 })).warnings).toEqual([warning]);
    bridge();
    expect(json(await tool('detect_vocal_pitch')({ trackIndex: 2, startTime: 10, endTime: 18 }))).not.toHaveProperty('warnings');
  });

  it('asks for exactly one source and says so when the sidecar is missing', async () => {
    sidecar();
    expect((await tool('detect_vocal_pitch')({})).isError).toBe(true);
    getSidecarClientMock.mockReturnValue({ isAvailable: () => false });
    const missing = await tool('detect_vocal_pitch')({ trackIndex: 2 });
    expect(missing.isError).toBe(true);
    expect(missing.content[0].text).toMatch(/sidecar/i);
  });
});

const at = (item: Item, time: number) => {
  // The envelope's value at a project time: linear between points, held outside them
  const pts = item.envelope;
  if (time <= pts[0].time) return pts[0].semitones;
  for (let k = 1; k < pts.length; k++) {
    if (time <= pts[k].time) {
      const f = (time - pts[k - 1].time) / (pts[k].time - pts[k - 1].time);
      return pts[k - 1].semitones + f * (pts[k].semitones - pts[k - 1].semitones);
    }
  }
  return pts.at(-1)!.semitones;
};

describe('correct_vocal_pitch', () => {
  it('writes one envelope on the one item: each off note held at its shift, back to 0 between them', async () => {
    sidecar();
    const data = json(await tool('correct_vocal_pitch')({ trackIndex: 2, startTime: 10, endTime: 18 }));

    expect(data).toMatchObject({ corrected: 2, failed: [] });
    expect(items).toHaveLength(1);
    const item = items[0];
    expect(at(item, 11.5)).toBeCloseTo(0.3, 3); // inside the first note (11–12 s)
    expect(at(item, 13.5)).toBeCloseTo(0, 3); // the in-tune note and the gaps stay put
    expect(at(item, 15.5)).toBeCloseTo(-0.4, 3);
    expect(at(item, 17.5)).toBeCloseTo(0, 3);
    expect(item.envelope.every((p, k) => k === 0 || p.time > item.envelope[k - 1].time)).toBe(true);
  });

  it('sets the shift engine on the item, or leaves it alone with keep', async () => {
    sidecar();
    await tool('correct_vocal_pitch')({ trackIndex: 2, startTime: 10, endTime: 18 });
    expect(items[0].mode).toBe('soloist');
    items = [{ position: 10, length: 8, pitch: 0, envelope: [] }];
    await tool('correct_vocal_pitch')({ trackIndex: 2, startTime: 10, endTime: 18, pitchMode: 'keep' });
    expect(items[0].mode).toBeUndefined();
  });

  it('changes nothing on a dry run', async () => {
    sidecar();
    const data = json(await tool('correct_vocal_pitch')({ trackIndex: 2, startTime: 10, endTime: 18, dryRun: true }));
    expect(data).toMatchObject({ dryRun: true, toCorrect: 2 });
    expect(items[0].envelope).toEqual([]);
    expect(sendCommandMock.mock.calls.some(([type]) => type === '_set_take_pitch')).toBe(false);
  });

  it('refuses an item that already has a Pitch envelope, so a second run never measures corrected audio', async () => {
    sidecar();
    items[0].envelope = [{ time: 11, semitones: 0.3 }];
    const result = await tool('correct_vocal_pitch')({ trackIndex: 2, startTime: 10, endTime: 18 });
    expect(result.isError).toBe(true);
    expect(result.content[0].text).toMatch(/already has a take Pitch envelope/);
    expect(items[0].envelope).toHaveLength(1);
  });

  it('with replace, clears the old envelope before it detects and writes a fresh one', async () => {
    const client = sidecar();
    items[0].envelope = [{ time: 11, semitones: 5 }];
    client.detectPitch.mockImplementation(async () => {
      expect(items[0].envelope).toEqual([]); // detection ran on the cleared item
      return { engine: 'yin', key: 'C', scale: 'major', notes: structuredClone(NOTES) };
    });
    const data = json(await tool('correct_vocal_pitch')({ trackIndex: 2, startTime: 10, endTime: 18, replace: true }));
    expect(data.corrected).toBe(2);
    expect(at(items[0], 11.5)).toBeCloseTo(0.3, 3);
  });

  const READ_ONLY = "Read-only mode is on in the MCP Bridge window: '_set_take_pitch' would change the project. Ask the user to turn read-only off.";
  const refuseWrites = (after = 0) => {
    const plain = sendCommandMock.getMockImplementation()!;
    let writes = 0;
    sendCommandMock.mockImplementation(async (type: string, params: Record<string, unknown>) => {
      if (type === '_set_take_pitch' && writes++ >= after) return { id: 'r', success: false, timestamp: 0, error: READ_ONLY };
      return plain(type, params);
    });
  };

  it('returns an error, not a result, when read-only or pause refuses the write', async () => {
    sidecar();
    refuseWrites();
    const result = await tool('correct_vocal_pitch')({ trackIndex: 2, startTime: 10, endTime: 18 });
    expect(result.isError).toBe(true);
    expect(result.content[0].text).toMatch(/read-only mode/i);
    expect(result.content[0].text).not.toMatch(/already cleared/);
    expect(items[0].envelope).toEqual([]);
  });

  it('says the old envelope is gone when the write is refused after replace cleared it', async () => {
    sidecar();
    items[0].envelope = [{ time: 11, semitones: 5 }];
    refuseWrites(1);
    const result = await tool('correct_vocal_pitch')({ trackIndex: 2, startTime: 10, endTime: 18, replace: true });
    expect(result.isError).toBe(true);
    expect(result.content[0].text).toMatch(/read-only mode/i);
    expect(result.content[0].text).toMatch(/old Pitch envelope was already cleared; undo in REAPER restores it/);
  });

  const failRender = () => {
    const plain = sendCommandMock.getMockImplementation()!;
    sendCommandMock.mockImplementation(async (type: string, params: Record<string, unknown>) =>
      type === 'render_track_to_wav' ? { id: 'r', success: false, timestamp: 0, error: 'render failed' } : plain(type, params));
  };

  it.each([
    ['the render fails', () => { sidecar(); failRender(); }, {}],
    ['detection throws', () => { sidecar().detectPitch.mockRejectedValue(new Error('sidecar died')); }, {}],
    ['the lane holds no targets', () => { sidecar(); }, { fromTargets: 3 }],
  ])('says the old envelope is gone when %s after replace cleared it', async (_when, arrange, extra) => {
    arrange();
    items[0].envelope = [{ time: 11, semitones: 5 }];
    const result = await tool('correct_vocal_pitch')({ trackIndex: 2, startTime: 10, endTime: 18, replace: true, ...extra });
    expect(result.isError).toBe(true);
    expect(items[0].envelope).toEqual([]);
    expect(result.content[0].text).toMatch(/already cleared; undo in REAPER restores it/);
  });

  it('names the cleared envelope only for the refused item when another was already written', async () => {
    sidecar();
    items = [
      { position: 10, length: 3, pitch: 0, envelope: [{ time: 1, semitones: 5 }] },
      { position: 13, length: 5, pitch: 0, envelope: [{ time: 1, semitones: 5 }] },
    ];
    refuseWrites(3); // two clears and the first item's write go through
    const data = json(await tool('correct_vocal_pitch')({ trackIndex: 2, startTime: 10, endTime: 18, replace: true }));
    expect(data.corrected).toBe(1);
    expect(data.failed).toHaveLength(1);
    expect(data.failed[0]).toMatchObject({ start: 15 });
    expect(data.failed[0].reason).toMatch(/read-only mode.*already cleared/i);
  });

  it('does not call the envelope of a refused item cleared when only another item had one', async () => {
    sidecar();
    items = [
      { position: 10, length: 3, pitch: 0, envelope: [{ time: 1, semitones: 5 }] },
      { position: 13, length: 5, pitch: 0, envelope: [] },
    ];
    refuseWrites(2); // the first item's clear and its write go through
    const data = json(await tool('correct_vocal_pitch')({ trackIndex: 2, startTime: 10, endTime: 18, replace: true }));
    expect(data.corrected).toBe(1);
    expect(data.failed[0]).toMatchObject({ start: 15, reason: READ_ONLY });
    expect(data).not.toHaveProperty('clearedItems');
  });

  it('says an old envelope is gone when the clear of the next item is refused, and how far undo goes', async () => {
    sidecar();
    items = [
      { position: 10, length: 3, pitch: 0, envelope: [{ time: 1, semitones: 5 }] },
      { position: 13, length: 5, pitch: 0, envelope: [{ time: 1, semitones: 5 }] },
    ];
    refuseWrites(1);
    const result = await tool('correct_vocal_pitch')({ trackIndex: 2, startTime: 10, endTime: 18, replace: true });
    expect(result.isError).toBe(true);
    expect(items.map((i) => i.envelope.length)).toEqual([0, 1]);
    expect(result.content[0].text).toMatch(/read-only mode.*already cleared.*one step per change, newest first/i);
  });

  it('names the items replace left without an envelope when no note needs correcting', async () => {
    sidecar().detectPitch.mockResolvedValue({ engine: 'yin', key: 'C', scale: 'major', notes: [structuredClone(NOTES[1])] });
    items[0].envelope = [{ time: 11, semitones: 5 }];
    const data = json(await tool('correct_vocal_pitch')({ trackIndex: 2, startTime: 10, endTime: 18, replace: true }));
    expect(data).toMatchObject({ toCorrect: 0, clearedItems: [0] });
    expect(data.note).toMatch(/already cleared; undo in REAPER restores it/);
  });

  it('names only the items replace left without an envelope when a note crosses two items', async () => {
    sidecar();
    items = [
      { position: 10, length: 1.5, pitch: 0, envelope: [{ time: 1, semitones: 5 }] },
      { position: 11.5, length: 6.5, pitch: 0, envelope: [{ time: 1, semitones: 5 }] },
    ];
    const data = json(await tool('correct_vocal_pitch')({ trackIndex: 2, startTime: 10, endTime: 18, replace: true }));
    expect(data).toMatchObject({ corrected: 1, clearedItems: [0] });
    expect(data.note).toMatch(/already cleared/);
  });

  it('reports a note that sits across two items instead of failing the whole call', async () => {
    sidecar();
    items = [{ position: 10, length: 1.5, pitch: 0, envelope: [] }, { position: 11.5, length: 6.5, pitch: 0, envelope: [] }];
    const data = json(await tool('correct_vocal_pitch')({ trackIndex: 2, startTime: 10, endTime: 18 }));
    expect(data.corrected).toBe(1);
    expect(data.failed).toHaveLength(1);
    expect(data.failed[0]).toMatchObject({ start: 11 });
  });

  it('a smaller strength and a longer ramp are what make it less robotic: the detected shift is passed through as is', async () => {
    const client = sidecar();
    await tool('correct_vocal_pitch')({ trackIndex: 2, startTime: 10, endTime: 18, strength: 0.5, rampMs: 80 });
    expect(client.detectPitch).toHaveBeenCalledWith(expect.objectContaining({ strength: 0.5 }));
    const first = items[0].envelope.find((p) => p.semitones !== 0)!;
    const before = items[0].envelope[items[0].envelope.indexOf(first) - 1];
    expect(first.time - before.time).toBeCloseTo(0.08, 3);
  });
});

describe.each(['correct_vocal_pitch', 'create_pitch_lane'])('%s with replace', (name) => {
  it.each([
    ['the sidecar is not installed', false, { startTime: 10, endTime: 18 }, /sidecar/i],
    ['the range is empty', true, { startTime: 18, endTime: 18 }, /endTime must be greater/],
    ['the range is too long', true, { startTime: 10, endTime: 100_000 }, /Range too long/],
  ])('keeps the old envelope when %s', async (_when, installed, range, reason) => {
    sidecar().isAvailable.mockReturnValue(installed);
    items[0].envelope = [{ time: 11, semitones: 5 }];
    const result = await tool(name)({ trackIndex: 2, ...range, replace: true });
    expect(result.isError).toBe(true);
    expect(result.content[0].text).toMatch(reason);
    expect(result.content[0].text).not.toMatch(/already cleared/);
    expect(items[0].envelope).toEqual([{ time: 11, semitones: 5 }]);
  });
});

describe('pitchPoints', () => {
  const note = (start: number, end: number, shiftCents: number): PitchNote => ({
    start, end, medianMidi: 60, name: 'C4', targetMidi: 60, offsetCents: -shiftCents, shiftCents, confidence: 0.9,
  });
  const value = (points: { time: number; semitones: number }[], time: number) => {
    if (time <= points[0].time) return points[0].semitones;
    for (let k = 1; k < points.length; k++) {
      if (time <= points[k].time) {
        const f = (time - points[k - 1].time) / (points[k].time - points[k - 1].time);
        return points[k - 1].semitones + f * (points[k].semitones - points[k - 1].semitones);
      }
    }
    return points.at(-1)!.semitones;
  };

  it('holds an in-tune note at 0 between two corrected ones, so neither shift bleeds into it', () => {
    const pts = pitchPoints([note(1, 2, 80), note(2, 3, 0), note(3, 4, -60)], 0, 5, 20);
    expect(value(pts, 1.5)).toBeCloseTo(0.8, 3);
    expect(value(pts, 2.5)).toBeCloseTo(0, 3);
    expect(value(pts, 2.05)).toBeCloseTo(0, 2);
    expect(value(pts, 3.5)).toBeCloseTo(-0.6, 3);
  });

  it('glides across the boundary of two contiguous notes: halfway at the boundary, done within the ramp', () => {
    const pts = pitchPoints([note(1, 2, 100), note(2, 3, -100)], 0, 5, 40);
    expect(value(pts, 2)).toBeCloseTo(0, 2);
    expect(value(pts, 1.97)).toBeGreaterThan(0.7);
    expect(value(pts, 2.03)).toBeLessThan(-0.7);
    expect(value(pts, 1.5)).toBeCloseTo(1, 3);
    expect(value(pts, 2.5)).toBeCloseTo(-1, 3);
  });

  it('keeps a short note mostly at its own shift: the glide never takes more than 40% of it per side', () => {
    const pts = pitchPoints([note(1, 1.08, 100), note(1.08, 1.16, -100)], 0, 5, 200);
    expect(value(pts, 1.04)).toBeCloseTo(1, 1); // the middle of an 80 ms note under a 200 ms ramp setting
    expect(value(pts, 1.12)).toBeCloseTo(-1, 1);
  });

  it('steps instead of gliding with a ramp of 0, and stays strictly increasing inside the item', () => {
    const pts = pitchPoints([note(1, 2, 100), note(2, 3, -100)], 0, 5, 0);
    expect(value(pts, 1.99)).toBeCloseTo(1, 3);
    expect(value(pts, 2.01)).toBeCloseTo(-1, 3);
    expect(pts.every((p, k) => p.time >= 0 && p.time <= 5 && (k === 0 || p.time > pts[k - 1].time))).toBe(true);
  });
});

describe('create_pitch_lane', () => {
  it('draws every detected note, in project time, with what was sung and the note it was aimed at', async () => {
    sidecar();
    laneApply = { data: { corrected: 2, items: [], notes: [] } };
    const data = json(await tool('create_pitch_lane')({ trackIndex: 2, startTime: 10, endTime: 18 }));

    expect(data).toMatchObject({ laneTrackIndex: 3, created: true, notes: 3 });
    expect(laneWrites[0].params['trackIndex']).toBe(2);
    expect(laneWrites[0].notes[0]).toMatchObject({ start: 11, stop: 12, sung: 59.7, target: 60, offsetCents: 30 });
  });

  it('applies the lane at once and keeps it in step with edits, unless told only to draw', async () => {
    sidecar();
    laneApply = { data: { corrected: 2, items: [], notes: [] } };
    const data = json(await tool('create_pitch_lane')({ trackIndex: 2, startTime: 10, endTime: 18 }));
    expect(data).toMatchObject({ autoApply: true, applied: { corrected: 2 } });
    expect(laneWrites[0].params['auto']).toBe(true);
    expect(laneApplies).toHaveLength(1);

    laneWrites = [];
    laneApplies = [];
    const drawn = json(await tool('create_pitch_lane')({ trackIndex: 2, startTime: 10, endTime: 18, autoApply: false }));
    expect(drawn).toMatchObject({ autoApply: false });
    expect(laneWrites[0].params['auto']).toBe(false);
    expect(laneApplies).toHaveLength(0);
  });

  it('remembers the voiced pitch frames in project time, so a slide no note holds can still be followed', async () => {
    sidecar();
    laneApply = { data: { corrected: 2, items: [], notes: [] } };
    const data = json(await tool('create_pitch_lane')({ trackIndex: 2, startTime: 10, endTime: 18 }));
    expect(laneWrites[0].params['contour']).toBe('11,59.7;11.03,59.7');
    expect(data).not.toHaveProperty('contour'); // never dumped into the agent's answer
  });

  it('leaves an in-tune note as sung until its target is moved', async () => {
    sidecar();
    laneApply = { data: { corrected: 2, items: [], notes: [] } };
    await tool('create_pitch_lane')({ trackIndex: 2, startTime: 10, endTime: 18 });
    expect(laneWrites[0].notes.map((n) => n['skip'])).toEqual([0, 1, 0]);
  });

  it('refuses an item that already has a Pitch envelope, so the lane is never drawn from corrected audio', async () => {
    sidecar();
    items[0].envelope = [{ time: 0, semitones: 0.5 }];
    const r = await tool('create_pitch_lane')({ trackIndex: 2, startTime: 10, endTime: 18 });
    expect(r.isError).toBe(true);
    expect(laneWrites).toHaveLength(0);
  });

  it('names the items replace left without an envelope when it only draws, not when the lane was applied', async () => {
    sidecar();
    laneApply = { data: { corrected: 2, items: [{ itemIndex: 0, notes: 3, points: 12 }], notes: [] } };
    items[0].envelope = [{ time: 11, semitones: 5 }];
    const drawn = json(await tool('create_pitch_lane')({ trackIndex: 2, startTime: 10, endTime: 18, replace: true, autoApply: false }));
    expect(drawn).toMatchObject({ clearedItems: [0] });
    expect(drawn.note).toMatch(/already cleared; undo in REAPER restores it/);

    items[0].envelope = [{ time: 11, semitones: 5 }];
    const applied = json(await tool('create_pitch_lane')({ trackIndex: 2, startTime: 10, endTime: 18, replace: true }));
    expect(applied).not.toHaveProperty('clearedItems');
  });

  it('names the item replace left without an envelope when the applied lane wrote no points to it', async () => {
    sidecar();
    laneApply = { data: { corrected: 2, items: [{ itemIndex: 0, notes: 0, points: 0 }, { itemIndex: 1, notes: 2, points: 12 }], notes: [] } };
    items = [
      { position: 10, length: 1.5, pitch: 0, envelope: [{ time: 1, semitones: 5 }] },
      { position: 11.5, length: 6.5, pitch: 0, envelope: [{ time: 1, semitones: 5 }] },
    ];
    const data = json(await tool('create_pitch_lane')({ trackIndex: 2, startTime: 10, endTime: 18, replace: true }));
    expect(data).toMatchObject({ autoApply: true, clearedItems: [0] });
    expect(data.note).toMatch(/already cleared; undo in REAPER restores it/);
  });

  it('says so when there is nothing to draw', async () => {
    getSidecarClientMock.mockReturnValue({ isAvailable: () => true, detectPitch: async () => ({ engine: 'yin', key: 'C', scale: 'major', notes: [] }) });
    const r = await tool('create_pitch_lane')({ trackIndex: 2, startTime: 10, endTime: 18 });
    expect(r.isError).toBe(true);
    expect(r.content[0].text).not.toMatch(/already cleared/);

    items[0].envelope = [{ time: 11, semitones: 5 }];
    const replaced = await tool('create_pitch_lane')({ trackIndex: 2, startTime: 10, endTime: 18, replace: true });
    expect(replaced.isError).toBe(true);
    expect(replaced.content[0].text).toMatch(/already cleared; undo in REAPER restores it/);
  });
});

describe('correct_vocal_pitch fromTargets', () => {
  it('applies a lane that remembers its notes as it stands, without detecting again', async () => {
    const client = sidecar();
    laneApply = { data: { corrected: 3, items: [{ itemIndex: 0, notes: 3, points: 12 }], notes: [] } };
    const data = json(await tool('correct_vocal_pitch')({ trackIndex: 2, startTime: 10, endTime: 18, fromTargets: 3, dryRun: true }));

    expect(data).toMatchObject({ corrected: 3 });
    expect(client.detectPitch).not.toHaveBeenCalled();
    expect(laneApplies[0]).toMatchObject({ laneTrackIndex: 3, dryRun: true });
  });

  it('shifts each note to the target drawn on the lane, not to the key', async () => {
    sidecar();
    // the person moved the first note up a whole tone from the key's C, deleted the second and kept the third
    laneTargets = [{ start: 11, stop: 12, pitch: 62 }, { start: 15, stop: 16, pitch: 67 }];
    const data = json(await tool('correct_vocal_pitch')({ trackIndex: 2, startTime: 10, endTime: 18, fromTargets: 3 }));

    expect(data).toMatchObject({ corrected: 2 });
    expect(at(items[0], 11.5)).toBeCloseTo(2.3, 3); // 59.7 -> 62
    expect(at(items[0], 13.5)).toBeCloseTo(0, 3); // no target there: left as sung
    expect(at(items[0], 15.5)).toBeCloseTo(0.4, 3); // 66.6 -> 67
  });

  it('refuses when the lane holds no target notes in the range, and changes nothing', async () => {
    sidecar();
    const r = await tool('correct_vocal_pitch')({ trackIndex: 2, startTime: 10, endTime: 18, fromTargets: 3 });
    expect(r.isError).toBe(true);
    expect(items[0].envelope).toHaveLength(0);
  });
});

describe('applyTargets', () => {
  const note = (start: number, end: number, medianMidi: number): PitchNote => ({
    start, end, medianMidi, name: 'x', targetMidi: Math.round(medianMidi), offsetCents: 0, shiftCents: 0, confidence: 1,
  });

  it('scales the pull by strength and ignores a target that barely touches the note', () => {
    const [a, b] = applyTargets([note(0, 1, 60.4), note(2, 3, 60)], [{ start: 0, stop: 1, pitch: 60 }, { start: 2.9, stop: 4, pitch: 64 }], 0.5);
    expect(a.shiftCents).toBeCloseTo(-20, 1);
    expect(b.shiftCents).toBe(0);
  });
});
