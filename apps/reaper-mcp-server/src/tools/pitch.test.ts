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
import { registerPitchTools } from './pitch.js';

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
    detectPitch: vi.fn().mockImplementation(async () => ({ engine: 'yin', key: 'C', scale: 'major', notes: structuredClone(NOTES) })),
  };
  getSidecarClientMock.mockReturnValue(client);
  return client;
}

interface Item { position: number; length: number; pitch: number; fadeIn: number; fadeOut: number }
let items: Item[] = [];
/** How far REAPER lets the left piece of a split run on past the cut (seconds; its default crossfade) */
const SPLIT_OVERLAP = 0.05;

function bridge() {
  sendCommandMock.mockImplementation(async (type: string, params: Record<string, unknown>) => {
    const ok = (data: unknown) => ({ id: 'r', success: true, timestamp: 0, data });
    if (type === 'render_track_to_wav') return ok({ trackIndex: params['trackIndex'], trackName: 'Vox', wavPath: '/tmp/vox.wav', durationSeconds: 8, sampleRate: 44100, channelCount: 1 });
    if (type === '_log_result') return ok({});
    if (type === 'list_media_items') {
      return ok({ items: items.map((i, itemIndex) => ({ itemIndex, position: i.position, length: i.length, isMidi: false, muted: false })) });
    }
    if (type === 'get_media_item_properties') return ok({ pitch: items[params['itemIndex'] as number].pitch });
    if (type === 'split_media_item') {
      const item = items[params['itemIndex'] as number];
      const at = params['position'] as number;
      items.push({ ...item, position: at, length: item.position + item.length - at, pitch: item.pitch });
      // REAPER's auto-crossfade: the left piece runs on past the cut and overlaps the right one
      item.length = Math.min(at - item.position + SPLIT_OVERLAP, item.length);
      return ok({});
    }
    if (type === 'set_media_item_properties') {
      const item = items[params['itemIndex'] as number];
      if (params['pitch'] !== undefined) item.pitch = params['pitch'] as number;
      if (params['fadeInLength'] !== undefined) item.fadeIn = params['fadeInLength'] as number;
      if (params['fadeOutLength'] !== undefined) item.fadeOut = params['fadeOutLength'] as number;
      if (params['length'] !== undefined) item.length = params['length'] as number;
      return ok({});
    }
    throw new Error(`unexpected command ${type}`);
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  unlinkMock.mockResolvedValue(undefined);
  items = [{ position: 10, length: 8, pitch: 0, fadeIn: 0, fadeOut: 0 }];
  bridge();
});

describe('detect_vocal_pitch', () => {
  it('reports the notes in project time when the range starts later in the song', async () => {
    sidecar();
    const data = json(await tool('detect_vocal_pitch')({ trackIndex: 2, startTime: 10, endTime: 18 }));
    expect(data.notes.map((n: { start: number }) => n.start)).toEqual([11, 13, 15]);
    expect(data).toMatchObject({ key: 'C', total: 3 });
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

describe('correct_vocal_pitch', () => {
  it('shifts only the notes that are off, each as a piece of its own, in semitones, even when REAPER overlaps the pieces at a split', async () => {
    sidecar();
    const data = json(await tool('correct_vocal_pitch')({ trackIndex: 2, startTime: 10, endTime: 18 }));

    expect(data).toMatchObject({ corrected: 2, failed: [] });
    const shifted = items.filter((i) => i.pitch !== 0).sort((a, b) => a.position - b.position);
    expect(shifted.map((i) => [i.position, i.position + i.length, i.pitch])).toEqual([[11, 12, 0.3], [15, 16, -0.4]]);
    expect(shifted.every((i) => i.fadeIn > 0 && i.fadeOut > 0)).toBe(true);
    // The audio is still covered end to end: no gap and no overlap between the pieces
    const sorted = [...items].sort((a, b) => a.position - b.position);
    expect(sorted[0].position).toBe(10);
    sorted.slice(1).forEach((item, k) => expect(item.position).toBeCloseTo(sorted[k].position + sorted[k].length, 6));
    expect(sorted.at(-1)!.position + sorted.at(-1)!.length).toBeCloseTo(18, 6);
  });

  it('changes nothing on a dry run', async () => {
    sidecar();
    const data = json(await tool('correct_vocal_pitch')({ trackIndex: 2, startTime: 10, endTime: 18, dryRun: true }));
    expect(data).toMatchObject({ dryRun: true, toCorrect: 2 });
    expect(items).toHaveLength(1);
    expect(sendCommandMock.mock.calls.some(([type]) => type === 'split_media_item')).toBe(false);
  });

  it('refuses an item that already has a pitch, so a second run never doubles the shift', async () => {
    sidecar();
    items[0].pitch = 0.3;
    const result = await tool('correct_vocal_pitch')({ trackIndex: 2, startTime: 10, endTime: 18 });
    expect(result.isError).toBe(true);
    expect(result.content[0].text).toMatch(/already has its pitch set/);
    expect(items).toHaveLength(1);
  });

  it('reports a note that sits across two items instead of failing the whole call', async () => {
    sidecar();
    items = [{ position: 10, length: 1.5, pitch: 0, fadeIn: 0, fadeOut: 0 }, { position: 11.5, length: 6.5, pitch: 0, fadeIn: 0, fadeOut: 0 }];
    const data = json(await tool('correct_vocal_pitch')({ trackIndex: 2, startTime: 10, endTime: 18 }));
    expect(data.corrected).toBe(1);
    expect(data.failed).toHaveLength(1);
    expect(data.failed[0]).toMatchObject({ start: 11 });
  });
});
