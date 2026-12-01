/**
 * Vocal pitch tools: find the sung notes in a track or file, and put each one in key.
 *
 * detect_vocal_pitch  — notes with the pitch they were sung at, the scale note they belong to and
 *                       the shift (cents) between them. Read-only.
 * correct_vocal_pitch — detect, then write one shift per note into the vocal item's own take Pitch
 *                       envelope (semitones, held through the note, a short ramp between notes).
 *                       One item, no splits: the curve can be edited by hand, bypassed or cleared,
 *                       and one shift per note keeps the vibrato and slides inside it.
 *
 * The envelope flavour of correct_vocal_pitch and create_pitch_lane are behind the `vocal-pitch-correction`
 * flag (off by default). Every call reads the flag, so a change applies to the next call and its span carries
 * the variant; what the server advertises follows on `sync()` (`startFlagWatch` in server.ts). Off,
 * correct_vocal_pitch is the tool as released (split the item, set each piece's pitch).
 *
 * Detection runs in the Python sidecar (SwiftF0 when installed, else YIN). Writing goes through the
 * bridge's split_media_item and set_media_item_properties, so no handler of its own is needed.
 */

import { z } from 'zod/v4';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { RenderTrackToWavResult } from '@reaper-mcp/protocol';
import { sendCommand } from '../bridge.js';
import { discardRender, renderTrack } from '../render.js';
import { evaluateServerFlag, serverFlagValueSync } from '../flags.js';
import { getSidecarClient } from '../sidecar.js';
import { logToolResult } from '../tool-log.js';
import { MAX_OFFLINE_SECONDS } from './offline.js';
import { SIDECAR_NOT_INSTALLED_MSG } from '../sidecar-hint.js';

const DEFAULT_TRACK_SECONDS = 60;
/** Ramp between one note's shift and the next (milliseconds). */
const DEFAULT_RAMP_MS = 20;
/** Points of one envelope must increase in time; coincident ones are nudged apart by this (seconds). */
const MIN_STEP = 0.001;
/** The shift engine set on the item: élastique Soloist is built for one voice at a time. */
const DEFAULT_PITCH_MODE = 'soloist';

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
  playRate: number;
  pitch: number;
  envelopePoints: number;
  pitchMode?: { mode: string; subMode?: string };
}

export interface PitchPoint {
  time: number;
  semitones: number;
  shape: number;
}

/**
 * The envelope points for the notes inside one item. Every note takes part, in-tune ones too (shift 0), so a
 * shift never bleeds into a neighbour that needs none. The item is a run of segments (notes, and the stretches
 * between and around them at shift 0); each is held at its value and the glide to the next is centred on the
 * boundary, at most `rampMs` long and never more than 40% of the shorter segment, so a short note is not mostly
 * transition. Times are project seconds, strictly increasing and inside the item.
 */
export function pitchPoints(notes: PitchNote[], itemStart: number, itemEnd: number, rampMs = DEFAULT_RAMP_MS): PitchPoint[] {
  const ramp = Math.max(0, rampMs) / 1000;
  type Segment = { start: number; end: number; value: number };
  const segments: Segment[] = [];
  let cursor = itemStart;
  const push = (start: number, end: number, value: number) => {
    if (end - start > 1e-6) segments.push({ start, end, value });
  };
  for (const note of [...notes].sort((a, b) => a.start - b.start)) {
    const start = Math.max(cursor, note.start);
    const end = Math.min(itemEnd, note.end);
    if (end <= start) continue;
    push(cursor, start, 0);
    push(start, end, note.shiftCents / 100);
    cursor = end;
  }
  push(cursor, itemEnd, 0);

  // Half the glide at each boundary: how far it reaches into the segment on either side
  const reach = segments.map((seg, i) => {
    const dur = seg.end - seg.start;
    const toward = (other?: Segment) => (other ? Math.min(ramp / 2, 0.4 * dur, 0.4 * (other.end - other.start)) : 0);
    return { before: toward(segments[i - 1]), after: toward(segments[i + 1]) };
  });
  const points: PitchPoint[] = [];
  const add = (time: number, semitones: number) => {
    const last = points.at(-1);
    const t = Math.min(itemEnd, Math.max(itemStart, last ? Math.max(time, last.time + MIN_STEP) : time));
    if (last && t <= last.time) return;
    points.push({ time: round(t, 4), semitones: round(semitones, 3), shape: 0 });
  };
  segments.forEach((seg, i) => {
    add(seg.start + reach[i].before, seg.value);
    add(seg.end - reach[i].after, seg.value);
  });
  return points;
}

export interface TargetNote {
  start: number;
  stop: number;
  pitch: number;
}

/**
 * Re-aim detected notes at the notes a person drew: each note goes to the target that overlaps it most
 * (shift = target - sung, in cents, scaled by strength). A note no target touches is left as sung.
 */
export function applyTargets(notes: PitchNote[], targets: TargetNote[], strength: number): PitchNote[] {
  return notes.map((n) => {
    let best: TargetNote | undefined;
    let bestOverlap = 0;
    for (const t of targets) {
      const overlap = Math.min(n.end, t.stop) - Math.max(n.start, t.start);
      if (overlap > bestOverlap) {
        best = t;
        bestOverlap = overlap;
      }
    }
    if (!best || bestOverlap < 0.5 * (n.end - n.start)) return { ...n, shiftCents: 0, skipped: 'in_tune' as const };
    const diff = (best.pitch - n.medianMidi) * 100;
    const shift = Math.abs(diff) < 1 ? 0 : Math.round(diff * strength * 10) / 10;
    return { ...n, targetMidi: best.pitch, offsetCents: -diff, shiftCents: shift, skipped: shift === 0 ? ('in_tune' as const) : undefined };
  });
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
  /** Voiced pitch frames [project seconds, fractional MIDI]; only when asked for. */
  contour: [number, number][];
  summary: Record<string, unknown>;
}

const round = (x: number, digits = 4) => Math.round(x * 10 ** digits) / 10 ** digits;

async function detect(args: DetectArgs, withContour = false): Promise<Detection | string> {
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
    ...(withContour ? { withContour: true } : {}),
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
  const contour = ((result['contour'] as [number, number][] | undefined) ?? []).map(
    ([t, m]) => [round(t + offset, 3), m] as [number, number],
  );
  const { notes: _notes, contour: _contour, ...summary } = result;
  return { start, end, notes, contour, summary };
}

type ItemsReply = { items: ItemInfo[] };

/** The audio items of a track that touch the range, with what is already on them. */
async function itemsInRange(trackIndex: number, startTime: number, endTime: number): Promise<ItemInfo[] | string> {
  const res = await sendCommand('_get_take_pitch' as Parameters<typeof sendCommand>[0], { trackIndex, startTime, endTime });
  if (!res.success) return res.error ?? '_get_take_pitch failed';
  return (res.data as ItemsReply).items ?? [];
}

/**
 * The audio items in range, ready to be measured: refuses (returns the message) when there is none, or when one has a
 * Pitch envelope and `replace` is off; with `replace` the old envelope is cleared first, so detection hears the audio as recorded.
 */
async function itemsToMeasure(
  trackIndex: number, start: number, end: number, replace: boolean | undefined,
): Promise<ItemInfo[] | string> {
  const items = await itemsInRange(trackIndex, start, end);
  if (typeof items === 'string') return items;
  if (items.length === 0) return `No audio item on track ${trackIndex} between ${start} and ${end} s`;
  const withEnvelope = items.filter((i) => i.envelopePoints > 0);
  if (withEnvelope.length > 0 && !replace) {
    const which = withEnvelope.map((i) => `item ${i.itemIndex} (${i.envelopePoints} points)`).join(', ');
    return `${which} already has a take Pitch envelope, and detecting through it would measure the corrected audio. Pass replace: true to clear it first, or clear it in REAPER`;
  }
  for (const item of withEnvelope) {
    const cleared = await sendCommand('_set_take_pitch' as Parameters<typeof sendCommand>[0], {
      trackIndex, itemIndex: item.itemIndex, replace: true, points: '[]',
    });
    if (!cleared.success) return cleared.error ?? 'could not clear the Pitch envelope';
  }
  return items;
}

const correctSchema = {
  replace: z.boolean().optional().default(false)
    .describe('Clear a Pitch envelope the item already has before detecting, so the correction is measured on the audio as recorded (default: refuse)'),
  pitchMode: z.string().min(1).optional().default(DEFAULT_PITCH_MODE)
    .describe('Shift engine to set on the item, by name as REAPER lists it: soloist (default, élastique Soloist, one voice), pro, efficient, rubber, soundtouch … or "keep" to leave the item\'s mode alone'),
  fromTargets: z.coerce.number().int().min(0).optional()
    .describe('Track index of a pitch lane made by create_pitch_lane: shift each note to the target note drawn there (key, scale and maxShiftCents are then ignored)'),
  pitchSubMode: z.string().min(1).optional().describe('Sub mode of that engine (e.g. monophonic, speech for Soloist); default the engine\'s first'),
  rampMs: z.coerce.number().min(0).max(200).optional().default(DEFAULT_RAMP_MS)
    .describe(`Glide between one note's shift and the next (default ${DEFAULT_RAMP_MS} ms; longer sounds looser, 0 steps)`),
};

const { path: _path, filePosition: _filePosition, ...trackSchema } = {
  ...detectSchema,
  trackIndex: z.coerce.number().int().min(0).describe('Track with the vocal'),
};

// ---------------------------------------------------------------------------
// Flag off (`vocal-pitch-correction`): correct_vocal_pitch as released in v0.102 to v0.109 —
// split the item at each note that is off and set that piece's pitch. Delete this block with the flag.
// ---------------------------------------------------------------------------

/** Fade at both ends of a corrected piece, so the cut never clicks (seconds). */
const EDGE_FADE = 0.004;
/** Positions closer than this are the same place (seconds). */
const EPS = 0.001;

/** An audio item as list_media_items reports it. */
interface SplitItem {
  itemIndex: number;
  position: number;
  length: number;
  isMidi?: boolean;
  muted?: boolean;
}

async function listAudioItems(trackIndex: number): Promise<SplitItem[] | string> {
  const res = await sendCommand('list_media_items', { trackIndex });
  if (!res.success) return res.error ?? 'list_media_items failed';
  return ((res.data as { items?: SplitItem[] }).items ?? []).filter((i) => !i.isMidi);
}

/** Split the item holding [start, end] so the note is a piece of its own; returns that piece's index. */
async function isolate(trackIndex: number, start: number, end: number): Promise<number | string> {
  let items = await listAudioItems(trackIndex);
  if (typeof items === 'string') return items;
  const holds = (i: SplitItem) => i.position <= start + EPS && i.position + i.length >= end - EPS;
  let item = items.find(holds);
  if (!item) return 'the note is not inside one item';
  if (end < item.position + item.length - EPS) {
    const res = await sendCommand('split_media_item', { trackIndex, itemIndex: item.itemIndex, position: end });
    if (!res.success) return res.error ?? 'split failed';
  }
  if (start > item.position + EPS) {
    const res = await sendCommand('split_media_item', { trackIndex, itemIndex: item.itemIndex, position: start });
    if (!res.success) return res.error ?? 'split failed';
  }
  items = await listAudioItems(trackIndex);
  if (typeof items === 'string') return items;
  item = items.find((i) => Math.abs(i.position - start) < EPS && i.position + i.length <= end + EPS);
  return item ? item.itemIndex : 'could not find the piece after splitting';
}

const SPLIT_DESCRIPTION =
  'Tune a vocal to a key: detect the sung notes of a track (same options as detect_vocal_pitch), then split its audio item at ' +
  'each note that is off and set that piece\'s pitch (REAPER\'s own pitch engine, semitones to the cent) so it lands on the ' +
  'nearest scale note. One shift per note, so vibrato and slides inside a note stay as sung. Pieces get a few ms of fade at the ' +
  'cut. Refuses when an item in the range already has a pitch set (so a second run never doubles the shift). Each edit is its ' +
  'own undo point; use dryRun to see the plan first and run detect_vocal_pitch afterwards to check the result by ear and by ' +
  'number. Requires the Python sidecar.';

const splitSchema = {
  ...trackSchema,
  dryRun: z.boolean().optional().default(false).describe('Report the planned shifts without touching the project'),
};
type SplitArgs = z.infer<z.ZodObject<typeof splitSchema>>;

async function correctBySplitting(args: SplitArgs): Promise<ToolResult> {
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
    const items = await listAudioItems(args.trackIndex);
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
}

const ENVELOPE_DESCRIPTION =
  'Tune a vocal to a key: detect the sung notes of a track (same options as detect_vocal_pitch), then write one shift per note ' +
  'into the item\'s own take Pitch envelope (semitones to the cent, held through the note, a short glide into the next) and set ' +
  'the item\'s shift engine (élastique Soloist by default). One item, no splits: the envelope can be edited, bypassed or cleared ' +
  'in REAPER, and one shift per note keeps the vibrato and slides inside a note as sung. `strength` pulls only part of the way ' +
  '(less robotic), `rampMs` is the glide between notes (0 = hard steps). Refuses an item that already has a Pitch envelope unless ' +
  '`replace` (the detection must hear the audio as recorded); use dryRun to see the plan first and detect_vocal_pitch afterwards ' +
  'to check the result by number. Requires the Python sidecar.';

const envelopeSchema = {
  ...trackSchema,
  ...correctSchema,
  dryRun: z.boolean().optional().default(false).describe('Report the planned shifts without touching the project'),
};
type EnvelopeArgs = z.infer<z.ZodObject<typeof envelopeSchema>>;

async function correctByEnvelope(args: EnvelopeArgs): Promise<ToolResult> {
  const startedAt = Date.now();
  const log = (e?: string) => logToolResult('correct_vocal_pitch', args, startedAt, null, e);
  const fail = (message: string) => {
    log(message);
    return error(message);
  };
  try {
    const start = args.startTime ?? 0;
    const end = args.endTime ?? start + DEFAULT_TRACK_SECONDS;
    // A lane made by create_pitch_lane remembers what was sung: apply it as it stands, with no detection
    if (args.fromTargets != null) {
      const applied = await sendCommand('_pitch_lane_apply' as Parameters<typeof sendCommand>[0], {
        laneTrackIndex: args.fromTargets,
        dryRun: args.dryRun,
        strength: args.strength !== undefined && args.strength !== 1 ? args.strength : undefined,
        rampMs: args.rampMs !== undefined && args.rampMs !== DEFAULT_RAMP_MS ? args.rampMs : undefined,
        pitchMode: args.pitchMode !== undefined && args.pitchMode !== DEFAULT_PITCH_MODE ? args.pitchMode : undefined,
        pitchSubMode: args.pitchSubMode,
      });
      if (applied.success) {
        log();
        return text(applied.data);
      }
      if (applied.error !== 'NO_STORED_LANE') return fail(applied.error ?? '_pitch_lane_apply failed');
      // An older lane remembers nothing: fall through to detecting again
    }
    if (args.dryRun) {
      const existing = await itemsInRange(args.trackIndex, start, end);
      if (typeof existing === 'string') return fail(existing);
      if (existing.some((i) => i.envelopePoints > 0)) {
        return fail('A dry run would hear the existing Pitch envelope; clear it first (replace: true on a real run) or detect on a copy');
      }
    }
    const items = await itemsToMeasure(args.trackIndex, start, end, args.replace);
    if (typeof items === 'string') return fail(items);

    const d = await detect(args);
    if (typeof d === 'string') return fail(d);
    if (args.fromTargets != null) {
      const read = await sendCommand('_pitch_lane_read' as Parameters<typeof sendCommand>[0], {
        laneTrackIndex: args.fromTargets, startTime: d.start, endTime: d.end,
      });
      if (!read.success) return fail(read.error ?? '_pitch_lane_read failed');
      const targets = ((read.data as { notes?: TargetNote[] }).notes ?? []);
      if (targets.length === 0) return fail(`No target notes on track ${args.fromTargets} between ${d.start} and ${d.end} s`);
      d.notes = applyTargets(d.notes, targets, args.strength ?? 1);
    }
    const todo = d.notes.filter((n) => n.shiftCents !== 0);
    const plan = { ...d.summary, total: d.notes.length, toCorrect: todo.length };
    if (args.dryRun || todo.length === 0) {
      log();
      return text({ dryRun: Boolean(args.dryRun), ...plan, items: items.map((i) => i.itemIndex), notes: d.notes });
    }

    const failed: { start: number; reason: string }[] = [];
    const written: { itemIndex: number; notes: number; points: number; created: boolean; pitchMode?: unknown }[] = [];
    const applied: PitchNote[] = [];
    const pitchMode = args.pitchMode ?? DEFAULT_PITCH_MODE;
    const rampMs = args.rampMs ?? DEFAULT_RAMP_MS;
    const keepMode = pitchMode.toLowerCase() === 'keep';
    for (const item of items) {
      const itemEnd = item.position + item.length;
      const inside = d.notes.filter((n) => n.start >= item.position - 0.001 && n.end <= itemEnd + 0.001);
      const mine = inside.filter((n) => n.shiftCents !== 0);
      if (mine.length === 0) continue;
      // In-tune notes are passed too, as holds at 0, so a neighbour's shift never bleeds into them
      const points = pitchPoints(inside, item.position, itemEnd, rampMs);
      const res = await sendCommand('_set_take_pitch' as Parameters<typeof sendCommand>[0], {
        trackIndex: args.trackIndex,
        itemIndex: item.itemIndex,
        replace: true,
        points: JSON.stringify(points),
        ...(keepMode ? {} : { pitchMode, pitchSubMode: args.pitchSubMode }),
      });
      if (!res.success) {
        for (const n of mine) failed.push({ start: n.start, reason: res.error ?? '_set_take_pitch failed' });
        continue;
      }
      const data = res.data as { insertedPoints: number; created: boolean; pitchMode?: unknown };
      written.push({ itemIndex: item.itemIndex, notes: mine.length, points: data.insertedPoints, created: data.created, pitchMode: data.pitchMode });
      applied.push(...mine);
    }
    for (const n of todo) {
      if (!applied.includes(n) && !failed.some((f) => f.start === n.start)) failed.push({ start: n.start, reason: 'the note is not inside one item' });
    }
    log(applied.length === 0 ? 'no note could be corrected' : undefined);
    return text({ ...plan, corrected: applied.length, failed, items: written, notes: applied });
  } catch (err) {
    return fail(err instanceof Error ? err.message : String(err));
  }
}

const LANE_DESCRIPTION =
  'Draw a vocal\'s notes as MIDI so the piano roll shows them, and tune the vocal from it: detect the sung notes (same options ' +
  'as detect_vocal_pitch), put one MIDI item on a new track right below the vocal (channel 1 = what was sung, velocity 64 = on ' +
  'the note; channel 0 = the target note, snapped to the key) and remember the sung notes on that track. By default (autoApply) ' +
  'the targets are applied at once to the vocal\'s take Pitch envelope, and again whenever channel 0 notes are edited, moved, ' +
  'muted or deleted: edit in the piano roll and hear it on the next playback. A sung note with no target is left as sung. ' +
  'autoApply: false only draws; correct_vocal_pitch with fromTargets applies later. Refuses an item that already has a Pitch ' +
  'envelope unless `replace`. Pass laneTrackIndex to redraw an existing lane. Requires the Python sidecar.';

const laneSchema = {
  ...trackSchema,
  laneTrackIndex: z.coerce.number().int().min(0).optional().describe('Redraw this existing lane track instead of making a new one'),
  autoApply: z.boolean().optional().default(true)
    .describe('Apply the targets now and re-apply whenever they are edited (default true); false only draws the lane'),
  replace: correctSchema.replace,
  pitchMode: correctSchema.pitchMode,
  pitchSubMode: correctSchema.pitchSubMode,
  rampMs: correctSchema.rampMs,
};
type LaneArgs = z.infer<z.ZodObject<typeof laneSchema>>;

async function createPitchLane(args: LaneArgs): Promise<ToolResult> {
  const startedAt = Date.now();
  const fail = (message: string) => {
    logToolResult('create_pitch_lane', args, startedAt, null, message);
    return error(message);
  };
  try {
    const start = args.startTime ?? 0;
    const end = args.endTime ?? start + DEFAULT_TRACK_SECONDS;
    const items = await itemsToMeasure(args.trackIndex, start, end, args.replace);
    if (typeof items === 'string') return fail(items);
    const d = await detect(args, true);
    if (typeof d === 'string') return fail(d);
    if (d.notes.length === 0) return fail('No sung notes found in that range');
    const autoApply = args.autoApply ?? true;
    const notes = d.notes.map((n) => ({
      start: n.start, stop: n.end, sung: n.medianMidi, target: n.targetMidi, offsetCents: n.offsetCents,
      // An in-tune or too-far note stays as sung until its target is moved
      skip: n.shiftCents === 0 ? 1 : 0,
    }));
    const res = await sendCommand('_pitch_lane_write' as Parameters<typeof sendCommand>[0], {
      trackIndex: args.trackIndex,
      ...(args.laneTrackIndex != null ? { laneTrackIndex: args.laneTrackIndex } : {}),
      notes: JSON.stringify(notes),
      // "time,midi;time,midi": no nested JSON for the bridge to decode
      contour: d.contour.map(([t, m]) => `${t},${m}`).join(';'),
      strength: args.strength ?? 1,
      rampMs: args.rampMs ?? DEFAULT_RAMP_MS,
      pitchMode: args.pitchMode ?? DEFAULT_PITCH_MODE,
      pitchSubMode: args.pitchSubMode,
      auto: autoApply,
    });
    if (!res.success) return fail(res.error ?? '_pitch_lane_write failed');
    const lane = res.data as { laneTrackIndex: number };
    let applied: unknown;
    if (autoApply) {
      const done = await sendCommand('_pitch_lane_apply' as Parameters<typeof sendCommand>[0], { laneTrackIndex: lane.laneTrackIndex });
      if (!done.success) return fail(`The lane is drawn on track ${lane.laneTrackIndex}, but applying it failed: ${done.error}`);
      const { notes: _n, ...rest } = done.data as Record<string, unknown>;
      applied = rest;
    }
    logToolResult('create_pitch_lane', args, startedAt, null);
    return text({ ...d.summary, ...lane, total: d.notes.length, autoApply, ...(applied ? { applied } : {}) });
  } catch (err) {
    return fail(err instanceof Error ? err.message : String(err));
  }
}

const FLAG = 'vocal-pitch-correction';

const FLAG_OFF_HINT = `The vocal-pitch-correction feature flag is off. Turn it on with: reaper-mcp flags set ${FLAG} on`;

/** Options only the envelope flavour of correct_vocal_pitch has (the others are the released tool's). */
function usesEnvelopeOptions(args: EnvelopeArgs): boolean {
  return (
    args.fromTargets != null ||
    args.pitchSubMode != null ||
    args.replace === true ||
    (args.pitchMode !== undefined && args.pitchMode !== DEFAULT_PITCH_MODE) ||
    (args.rampMs !== undefined && args.rampMs !== DEFAULT_RAMP_MS)
  );
}

export interface PitchToolsOptions {
  /** The flag as it stands now, for what the server advertises. Defaults to a synchronous read of `vocal-pitch-correction`. */
  flagNow?: () => boolean;
  /** The flag for one call. Defaults to `evaluateServerFlag`, which also stamps the call's span with the variant that ran. */
  flagForCall?: () => Promise<boolean>;
}

export interface PitchTools {
  /** Bring what the server advertises in line with the flag (the lane tool, the shape of correct_vocal_pitch). Cheap when nothing changed. */
  sync(): void;
  /** The tools that exist only while the flag is on and are not advertised now, so the category tools can leave them out. */
  hidden(): string[];
}

/**
 * detect_vocal_pitch always; correct_vocal_pitch in the flavour the `vocal-pitch-correction` flag picks for each call;
 * create_pitch_lane only while the flag is on. Calls follow the flag at once. What the server advertises (the lane tool,
 * the new options of correct_vocal_pitch) follows it on `sync()`, which sends the client a tools/list_changed.
 */
export function registerPitchTools(server: McpServer, options: PitchToolsOptions = {}): PitchTools {
  const flagNow = options.flagNow ?? (() => serverFlagValueSync(FLAG));
  const flagForCall = options.flagForCall ?? (() => evaluateServerFlag(FLAG));
  const on = flagNow();
  let advertised = on;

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
        return text({ ...d.summary, startTime: d.start, endTime: d.end, total: d.notes.length, notes: d.notes });
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        logToolResult('detect_vocal_pitch', args, startedAt, null, message);
        return error(message);
      }
    },
  );

  const correct = server.tool(
    'correct_vocal_pitch',
    on ? ENVELOPE_DESCRIPTION : SPLIT_DESCRIPTION,
    (on ? envelopeSchema : splitSchema) as typeof envelopeSchema,
    async (args) => {
      if (await flagForCall()) return correctByEnvelope(args);
      if (usesEnvelopeOptions(args)) {
        const message = `${FLAG_OFF_HINT} (these options need it: fromTargets, replace, pitchMode, pitchSubMode, rampMs)`;
        logToolResult('correct_vocal_pitch', args, Date.now(), null, message);
        return error(message);
      }
      return correctBySplitting(args);
    },
  );

  let lane: ReturnType<McpServer['tool']> | undefined;
  const registerLane = () => {
    lane = server.tool('create_pitch_lane', LANE_DESCRIPTION, laneSchema, async (args) => {
      if (await flagForCall()) return createPitchLane(args);
      logToolResult('create_pitch_lane', args, Date.now(), null, FLAG_OFF_HINT);
      return error(FLAG_OFF_HINT);
    });
  };
  if (on) registerLane();

  return {
    sync() {
      const now = flagNow();
      if (now === advertised) return;
      advertised = now;
      correct?.update({
        description: now ? ENVELOPE_DESCRIPTION : SPLIT_DESCRIPTION,
        paramsSchema: (now ? envelopeSchema : splitSchema) as typeof envelopeSchema,
      });
      if (now) registerLane();
      else {
        lane?.remove();
        lane = undefined;
      }
    },
    hidden: () => (advertised ? [] : ['create_pitch_lane']),
  };
}
