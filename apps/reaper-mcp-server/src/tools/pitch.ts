/**
 * Vocal pitch tools: find the sung notes in a track or file, and put each one in key.
 *
 * detect_vocal_pitch  — notes with the pitch they were sung at, the scale note they belong to and
 *                       the shift (cents) between them. Read-only.
 * correct_vocal_pitch — detect, then split the vocal item at each note that needs it and set that
 *                       piece's pitch with REAPER's own pitch engine. One shift per note keeps the
 *                       vibrato and slides inside it; nothing is rendered or replaced.
 *
 * Detection runs in the Python sidecar (SwiftF0 when installed, else YIN). Writing goes through the
 * bridge's split_media_item and set_media_item_properties, so no handler of its own is needed.
 */

import { z } from 'zod/v4';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { RenderTrackToWavResult } from '@reaper-mcp/protocol';
import { sendCommand } from '../bridge.js';
import { discardRender, renderTrack } from '../render.js';
import { getSidecarClient } from '../sidecar.js';
import { logToolResult } from '../tool-log.js';
import { MAX_OFFLINE_SECONDS } from './offline.js';
import { SIDECAR_NOT_INSTALLED_MSG } from '../sidecar-hint.js';

const DEFAULT_TRACK_SECONDS = 60;
/** Fade at both ends of a corrected piece, so the cut never clicks (seconds). */
const EDGE_FADE = 0.004;
/** Positions closer than this are the same place (seconds). */
const EPS = 0.001;

type ToolResult = { content: { type: 'text'; text: string }[]; isError?: boolean };
const text = (data: unknown): ToolResult => ({ content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] });
const error = (message: string): ToolResult => ({ content: [{ type: 'text', text: message }], isError: true });

export interface PitchNote {
  start: number;
  end: number;
  medianMidi: number;
  name: string;
  targetMidi: number;
  offsetCents: number;
  shiftCents: number;
  confidence: number;
  skipped?: 'in_tune' | 'too_far';
}

interface ItemInfo {
  itemIndex: number;
  position: number;
  length: number;
  isMidi?: boolean;
  muted?: boolean;
}

const SCALES = ['major', 'minor', 'harmonic_minor', 'major_pentatonic', 'minor_pentatonic', 'chromatic'] as const;

const detectSchema = {
  trackIndex: z.coerce.number().int().min(0).optional()
    .describe('Track with the vocal, read from its own items before track FX and fader. Give this or path'),
  path: z.string().min(1).optional()
    .describe('Absolute path of an audio file to analyze instead of a track (read as-is)'),
  filePosition: z.coerce.number().min(0).optional()
    .describe('With path: project time (seconds) where the file starts, so times come back in project time'),
  startTime: z.coerce.number().min(0).optional().describe('Start of the range in project seconds (default 0)'),
  endTime: z.coerce.number().min(0).optional()
    .describe(`End of the range in project seconds (default start + ${DEFAULT_TRACK_SECONDS} s)`),
  key: z.string().min(1).optional().default('auto')
    .describe('Tonic of the key: C, F#, Bb … or auto (found from the notes; check keyConfidence before trusting it)'),
  scale: z.enum(SCALES).optional().default('major').describe('Scale (ignored when key is auto: major or minor is found)'),
  strength: z.coerce.number().min(0).max(1).optional().default(1)
    .describe('How far onto the note each shift goes: 1 = all the way, 0.5 = half way (default 1)'),
  maxShiftCents: z.coerce.number().min(10).max(600).optional().default(200)
    .describe('A note further than this from its target is left alone, as sung on purpose (default 200)'),
  engine: z.enum(['auto', 'swiftf0', 'yin']).optional().default('auto')
    .describe('Pitch tracker: auto (SwiftF0 when installed, else YIN), swiftf0 or yin'),
  minNoteMs: z.coerce.number().min(30).max(1000).optional().default(80).describe('Shortest note to treat as a note (default 80 ms)'),
};

type DetectArgs = {
  trackIndex?: number;
  path?: string;
  filePosition?: number;
  startTime?: number;
  endTime?: number;
  key?: string;
  scale?: string;
  strength?: number;
  maxShiftCents?: number;
  engine?: 'auto' | 'swiftf0' | 'yin';
  minNoteMs?: number;
};

interface Detection {
  start: number;
  end: number;
  notes: PitchNote[];
  summary: Record<string, unknown>;
}

const round = (x: number, digits = 4) => Math.round(x * 10 ** digits) / 10 ** digits;

async function detect(args: DetectArgs): Promise<Detection | string> {
  const sidecar = getSidecarClient();
  if (!sidecar.isAvailable()) return SIDECAR_NOT_INSTALLED_MSG;
  const { trackIndex, path } = args;
  if ((trackIndex == null) === (path == null)) return 'Give exactly one of trackIndex or path';
  const options = {
    key: args.key ?? 'auto',
    scale: args.scale ?? 'major',
    strength: args.strength ?? 1,
    maxShiftCents: args.maxShiftCents ?? 200,
    engine: args.engine ?? 'auto',
    minNoteMs: args.minNoteMs ?? 80,
  };
  const position = args.filePosition ?? 0;
  const start = args.startTime ?? position;
  const end = args.endTime ?? start + DEFAULT_TRACK_SECONDS;
  if (end <= start) return 'endTime must be greater than startTime';
  if (end - start > MAX_OFFLINE_SECONDS) return `Range too long: max ${MAX_OFFLINE_SECONDS} s per call`;

  let result: Record<string, unknown>;
  let offset: number;
  if (path != null) {
    if (start < position) return `startTime ${start} is before the file starts (filePosition ${position})`;
    result = await sidecar.detectPitch({ path, startTime: start - position, endTime: end - position, ...options });
    // The sidecar's times are seconds into the file, already shifted by its startTime
    offset = position;
  } else {
    let wav: RenderTrackToWavResult;
    try {
      wav = await renderTrack(trackIndex as number, start, end, { dry: true });
    } catch (err) {
      return err instanceof Error ? err.message : String(err);
    }
    try {
      result = await sidecar.detectPitch({ path: wav.wavPath, ...options });
    } finally {
      await discardRender(wav);
    }
    // The render starts at `start`
    offset = start;
  }
  const notes = ((result['notes'] as PitchNote[] | undefined) ?? []).map((n) => ({
    ...n,
    start: round(n.start + offset),
    end: round(n.end + offset),
  }));
  const { notes: _notes, ...summary } = result;
  return { start, end, notes, summary };
}

async function listItems(trackIndex: number): Promise<ItemInfo[] | string> {
  const res = await sendCommand('list_media_items', { trackIndex });
  if (!res.success) return res.error ?? 'list_media_items failed';
  return ((res.data as { items?: ItemInfo[] }).items ?? []).filter((i) => !i.isMidi);
}

/**
 * Split an item at `position`, then cut the left piece back to exactly that position. REAPER lets the left
 * piece of a split run on past the cut (its default crossfade is 50 ms), so left alone the pieces overlap:
 * the piece to shift would carry a tail of the next note, and the one before it would sound under its start.
 */
async function splitAt(trackIndex: number, item: ItemInfo, position: number): Promise<string | undefined> {
  const split = await sendCommand('split_media_item', { trackIndex, itemIndex: item.itemIndex, position });
  if (!split.success) return split.error ?? 'split failed';
  // The left piece keeps the item's index
  const trim = await sendCommand('set_media_item_properties', {
    trackIndex,
    itemIndex: item.itemIndex,
    length: round(position - item.position, 6),
  });
  return trim.success ? undefined : (trim.error ?? 'could not trim the piece at the cut');
}

/** Split the item holding [start, end] so the note is a piece of its own; returns that piece's index. */
async function isolate(trackIndex: number, start: number, end: number): Promise<number | string> {
  let items = await listItems(trackIndex);
  if (typeof items === 'string') return items;
  const holds = (i: ItemInfo) => i.position <= start + EPS && i.position + i.length >= end - EPS;
  const item = items.find(holds);
  if (!item) return 'the note is not inside one item';
  if (end < item.position + item.length - EPS) {
    const failed = await splitAt(trackIndex, item, end);
    if (failed) return failed;
  }
  if (start > item.position + EPS) {
    const failed = await splitAt(trackIndex, item, start);
    if (failed) return failed;
  }
  items = await listItems(trackIndex);
  if (typeof items === 'string') return items;
  const piece = items.find((i) => Math.abs(i.position - start) < EPS && i.position + i.length <= end + EPS);
  return piece ? piece.itemIndex : 'could not find the piece after splitting';
}

const { path: _path, filePosition: _filePosition, ...trackSchema } = {
  ...detectSchema,
  trackIndex: z.coerce.number().int().min(0).describe('Track with the vocal'),
};

export function registerPitchTools(server: McpServer): void {
  server.tool(
    'detect_vocal_pitch',
    'Find the sung notes in a vocal track (read from its own items, before track FX and fader) or audio file and say how far each ' +
    'sits from the nearest note of a key: per note its time range in project seconds, the pitch it was sung at (a fractional MIDI ' +
    'number, 60 = C4), the scale note it belongs to, offsetCents (positive = sung flat, needs raising) and shiftCents (what ' +
    'correct_vocal_pitch would apply after strength, the dead zone and maxShiftCents). Also the key used, averageOffsetCents ' +
    '(a singer who is flat or sharp on the whole) and voicedShare. Monophonic: one voice at a time. Read-only. Requires the Python sidecar.',
    detectSchema,
    async (args) => {
      const startedAt = Date.now();
      try {
        const d = await detect(args);
        if (typeof d === 'string') {
          logToolResult('detect_vocal_pitch', args, startedAt, null, d);
          return error(d);
        }
        logToolResult('detect_vocal_pitch', args, startedAt, null);
        return text({ startTime: d.start, endTime: d.end, ...d.summary, total: d.notes.length, notes: d.notes });
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        logToolResult('detect_vocal_pitch', args, startedAt, null, message);
        return error(message);
      }
    },
  );

  server.tool(
    'correct_vocal_pitch',
    'Tune a vocal to a key: detect the sung notes of a track (same options as detect_vocal_pitch), then split its audio item at ' +
    'each note that is off and set that piece\'s pitch (REAPER\'s own pitch engine, semitones to the cent) so it lands on the ' +
    'nearest scale note. One shift per note, so vibrato and slides inside a note stay as sung. Pieces get a few ms of fade at the ' +
    'cut. Refuses when an item in the range already has a pitch set (so a second run never doubles the shift). Each edit is its ' +
    'own undo point; use dryRun to see the plan first and run detect_vocal_pitch afterwards to check the result by ear and by ' +
    'number. Requires the Python sidecar.',
    {
      ...trackSchema,
      dryRun: z.boolean().optional().default(false).describe('Report the planned shifts without touching the project'),
    },
    async (args) => {
      const startedAt = Date.now();
      const log = (e?: string) => logToolResult('correct_vocal_pitch', args, startedAt, null, e);
      try {
        const d = await detect(args);
        if (typeof d === 'string') {
          log(d);
          return error(d);
        }
        const todo = d.notes.filter((n) => n.shiftCents !== 0);
        if (args.dryRun || todo.length === 0) {
          log();
          return text({ dryRun: Boolean(args.dryRun), ...d.summary, total: d.notes.length, toCorrect: todo.length, notes: d.notes });
        }
        const items = await listItems(args.trackIndex);
        if (typeof items === 'string') {
          log(items);
          return error(items);
        }
        for (const item of items.filter((i) => i.position < d.end && i.position + i.length > d.start)) {
          const props = await sendCommand('get_media_item_properties', { trackIndex: args.trackIndex, itemIndex: item.itemIndex });
          const pitch = props.success ? Number((props.data as { pitch?: number }).pitch ?? 0) : 0;
          if (Math.abs(pitch) > 1e-6) {
            const message = `An item at ${round(item.position, 2)} s already has its pitch set to ${pitch} semitones; set it back to 0 first so the shift is not doubled`;
            log(message);
            return error(message);
          }
        }
        const applied: PitchNote[] = [];
        const failed: { start: number; reason: string }[] = [];
        // Last note first: splitting later in the item never moves an earlier note
        for (const note of [...todo].sort((a, b) => b.start - a.start)) {
          const index = await isolate(args.trackIndex, note.start, note.end);
          if (typeof index === 'string') {
            failed.push({ start: note.start, reason: index });
            continue;
          }
          const res = await sendCommand('set_media_item_properties', {
            trackIndex: args.trackIndex,
            itemIndex: index,
            pitch: round(note.shiftCents / 100, 3),
            fadeInLength: EDGE_FADE,
            fadeOutLength: EDGE_FADE,
          });
          if (res.success) applied.push(note);
          else failed.push({ start: note.start, reason: res.error ?? 'set_media_item_properties failed' });
        }
        log(failed.length === todo.length ? 'no note could be corrected' : undefined);
        return text({ ...d.summary, total: d.notes.length, corrected: applied.length, failed, notes: applied.reverse() });
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        log(message);
        return error(message);
      }
    },
  );
}
