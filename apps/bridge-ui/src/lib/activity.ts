import { commandKind, measurementOf, outcomeOf, parseParams, type CommandEntry, type Measurement } from './commands.js';
import { editViewOf, listDiff, type ChangeRow, type FxSlot, type Route } from '../features/edit-views/edit-views.js';
import { fmt } from '../features/measurements/format.js';

/**
 * The Activity view's grouping: an agent's calls cut into chunks, each with what it changed (net, first before to
 * last after, per target) and any measure → change → measure-again loop. Pure: it reads only what the log already
 * carries (`r` through `editViewOf()` and `measurementOf()`, and the track index in the params).
 */

/** More quiet than this between two calls of one agent ends a chunk */
export const GAP_MS = 20_000;

/** One line of a chunk: what happened to one thing, before and after. An empty `before` means there was nothing. */
export interface NetLine {
  /** A track name, or "Project" */
  target: string;
  /** What changed: Level, Pan, Plugins, Routing, Automation… */
  what: string;
  before: string;
  after: string;
  /** Direction and size of a number that moved, e.g. "0.8 dB" */
  dir?: 'up' | 'down';
  delta?: string;
  /** Plugins added or removed, by name, for lines about a plugin chain */
  added?: string[];
  removed?: string[];
  /** The level before and after in dB, for a fader line (drawn as a slider) */
  fromDb?: number;
  toDb?: number;
  /** Sequence number of the last call that touched it */
  n?: number;
}

/** A reading, a change, and the same reading again, on one track */
export interface Loop {
  track: number;
  command: string;
  label: string;
  unit: string;
  from: number;
  to: number;
  /** Sequence numbers: the first reading, the first change after it, the last reading */
  steps: { measured: number; changed: number; again: number };
  text: string;
}

export interface Chunk {
  /** Sequence number of its first call */
  id: number;
  session?: string;
  start: number;
  end: number;
  /** Oldest first */
  entries: CommandEntry[];
  /** Changes that went through */
  changes: number;
  reads: number;
  refused: number;
  errors: number;
  lines: NetLine[];
  loops: Loop[];
  title: string;
  /** Its agent is connected and sent a call less than GAP_MS ago */
  live: boolean;
}

const trackKey = (e: CommandEntry): string => {
  const p = parseParams(e.p);
  const v = p && typeof p === 'object' ? (p as Record<string, unknown>).trackIndex : undefined;
  return typeof v === 'number' || typeof v === 'string' ? String(v) : '*';
};

const isChange = (e: CommandEntry) => e.ok && commandKind(e.c) === 'write';

/** Cut the log into chunks, newest first. `connected` says whether an agent is still there (default: yes). */
export function buildChunks(log: CommandEntry[], now: number, connected: (session: string | undefined) => boolean = () => true): Chunk[] {
  const bySession = new Map<string, CommandEntry[]>();
  for (const e of log) {
    // A call from the page itself (restoring a snapshot) is the person's, not the agent's
    if (e.src) continue;
    const list = bySession.get(e.s ?? '');
    if (list) list.push(e);
    else bySession.set(e.s ?? '', [e]);
  }
  const chunks: Chunk[] = [];
  for (const [sid, all] of bySession) {
    const entries = [...all].sort((a, b) => a.n - b.n);
    let cur: CommandEntry[] = [];
    let written = new Set<string>();
    const flush = () => {
      if (cur.length) chunks.push(makeChunk(cur, sid || undefined));
      cur = [];
      written = new Set();
    };
    for (const e of entries) {
      if (cur.length) {
        const gap = e.t - cur[cur.length - 1].t > GAP_MS;
        const k = isChange(e) ? trackKey(e) : '*';
        if (gap || (k !== '*' && written.size > 0 && !written.has(k))) flush();
      }
      cur.push(e);
      if (isChange(e) && trackKey(e) !== '*') written.add(trackKey(e));
    }
    flush();
  }
  chunks.sort((a, b) => b.start - a.start || b.id - a.id);
  // Only the newest chunk of an agent can be live
  const seen = new Set<string>();
  for (const c of chunks) {
    const sid = c.session ?? '';
    if (!seen.has(sid)) c.live = connected(c.session) && now - c.end < GAP_MS;
    seen.add(sid);
  }
  return chunks;
}

function makeChunk(entries: CommandEntry[], session: string | undefined): Chunk {
  const lines = netLines(entries);
  const chunk: Chunk = {
    id: entries[0].n,
    session,
    start: entries[0].t,
    end: entries[entries.length - 1].t,
    entries,
    changes: entries.filter(isChange).length,
    reads: entries.filter((e) => commandKind(e.c) === 'read').length,
    refused: entries.filter((e) => outcomeOf(e) === 'refused').length,
    errors: entries.filter((e) => outcomeOf(e) === 'error').length,
    lines,
    loops: findLoops(entries),
    title: '',
    live: false,
  };
  chunk.title = titleOf(chunk);
  return chunk;
}

// ── Net change ────────────────────────────────────────────────────────────────

const WHAT: Record<string, string> = { volume: 'Level', pan: 'Pan', mute: 'Mute', solo: 'Solo', phase: 'Polarity', recordArm: 'Record arm' };
const label = (p: string) => WHAT[p] ?? p.charAt(0).toUpperCase() + p.slice(1);

const panWords = (v: number) => (Math.abs(v) < 0.005 ? 'centre' : `${Math.round(Math.abs(v) * 100)}% ${v < 0 ? 'left' : 'right'}`);
function show(r: ChangeRow, v: number | undefined, text: string | undefined): string {
  if (text) return text;
  if (v === undefined) return '';
  if (r.s === 'db') return `${fmt(v)} dB`;
  if (r.s === 'pan') return panWords(v);
  if (r.s === 'bool') return v ? 'on' : 'off';
  return `${Math.round(v * 100)}%`;
}

const shortFx = (name: string) => name.replace(/^[A-Z0-9]+i?:\s*/, '').replace(/\s*\([^()]*\)$/, '') || name;

interface Acc {
  line: NetLine;
  /** The number it started and ended at, for lines about one value */
  from?: number;
  to?: number;
  unit?: string;
}

function netLines(entries: CommandEntry[]): NetLine[] {
  let curN = 0;
  const acc = new Map<string, Acc>();
  const order: string[] = [];
  const put = (key: string, make: () => Acc): Acc => {
    let a = acc.get(key);
    if (!a) {
      a = make();
      acc.set(key, a);
      order.push(key);
    }
    a.line.n = curN;
    return a;
  };
  // Track names by index, from the calls that name them: an automation edit knows only the index
  const names = new Map<string, string>();
  for (const e of entries) {
    const k = trackKey(e);
    const v = k === '*' ? null : editViewOf(e);
    if (v?.kind === 'changes' && v.rows[0]) names.set(k, v.rows[0].t);
  }
  let other = 0;
  for (const e of entries) {
    if (!isChange(e)) continue;
    curN = e.n;
    const v = editViewOf(e);
    if (!v) {
      other++;
      continue;
    }
    if (v.kind === 'changes') {
      for (const r of v.rows) {
        const a = put(`${r.t}|${r.p}`, () => ({
          line: { target: r.t, what: label(r.p), before: show(r, r.a, r.at), after: '' },
          from: r.a,
          unit: r.s === 'db' ? 'dB' : undefined,
        }));
        a.line.after = show(r, r.b, r.bt);
        a.to = r.b;
      }
    } else if (v.kind === 'fxChain') {
      for (const chain of v.chains) {
        const a = put(`${chain.t}|plugins`, () => ({ line: { target: chain.t, what: 'Plugins', before: '', after: '', added: [], removed: [] } }));
        const d = listDiff<FxSlot>(chain.fx, chain.was, (s) => s[2], (x, y) => x[0] === y[0]);
        for (const [i, c] of d.change) {
          if (c !== 'new') continue;
          const slot = chain.fx[i];
          const name = shortFx(slot[0]);
          const gone = (a.line.removed ?? []).indexOf(name);
          if (gone >= 0) (a.line.removed ?? []).splice(gone, 1);
          else a.line.added?.push(name);
        }
        for (const [, slot] of d.removed) {
          const name = shortFx(slot[0]);
          const was = (a.line.added ?? []).indexOf(name);
          if (was >= 0) (a.line.added ?? []).splice(was, 1);
          else a.line.removed?.push(name);
        }
      }
    } else if (v.kind === 'routing') {
      const a = put(`${v.t}|routing`, () => ({ line: { target: v.t, what: 'Routing', before: '', after: '', added: [], removed: [] } }));
      const id = (r: Route) => `${r[0]}:${r[1]}`;
      const d = listDiff<Route>(v.routes, v.was, id, (x, y) => x[2] === y[2] && x[3] === y[3] && x[4] === y[4]);
      const word = (r: Route) => `${r[0] === 's' ? 'send to' : r[0] === 'r' ? 'receive from' : 'output to'} “${r[1]}”`;
      for (const [i, c] of d.change) if (c === 'new') a.line.added?.push(word(v.routes[i]));
      for (const [, r] of d.removed) a.line.removed?.push(word(r));
    } else if (v.kind === 'mixer' && v.was) {
      const ids = v.ids ?? [];
      const wasIds = v.was.ids;
      v.tracks.forEach((row, i) => {
        const j = ids[i] !== undefined ? wasIds.indexOf(ids[i]) : -1;
        if (j < 0) {
          put(`Project|track+${ids[i] ?? row[0]}`, () => ({ line: { target: 'Project', what: 'Tracks', before: '', after: `Added “${row[0]}”` } }));
          return;
        }
        const was = v.was?.tracks[j];
        if (!was) return;
        if (was[3] !== row[3]) {
          const a = put(`${row[0]}|volume`, () => ({ line: { target: row[0], what: 'Level', before: `${fmt(was[3])} dB`, after: '' }, from: was[3], unit: 'dB' }));
          a.line.after = `${fmt(row[3])} dB`;
          a.to = row[3];
        }
        if (was[4] !== row[4]) {
          const a = put(`${row[0]}|pan`, () => ({ line: { target: row[0], what: 'Pan', before: panWords(was[4]), after: '' } }));
          a.line.after = panWords(row[4]);
        }
      });
      wasIds.forEach((id, j) => {
        if (!ids.includes(id)) put(`Project|track-${id}`, () => ({ line: { target: 'Project', what: 'Tracks', before: '', after: `Removed “${v.was?.tracks[j]?.[0] ?? 'a track'}”` } }));
      });
    } else if (v.kind === 'envelope') {
      const k = trackKey(e);
      const target = k === '*' ? 'Project' : k === '-1' ? 'Master' : (names.get(k) ?? `Track ${Number(k) + 1}`);
      put(`${target}|auto|${v.env}`, () => ({ line: { target, what: 'Automation', before: '', after: `“${v.env}” edited` } }));
    } else {
      other++;
    }
  }
  const lines: NetLine[] = [];
  for (const key of order) {
    const a = acc.get(key) as Acc;
    const l = a.line;
    if (l.what === 'Plugins' || l.what === 'Routing') {
      if (!l.added?.length && !l.removed?.length) continue;
      const parts = [l.added?.length ? `Added ${l.added.join(', ')}` : '', l.removed?.length ? `Removed ${l.removed.join(', ')}` : ''].filter(Boolean);
      l.after = parts.join(' · ');
    } else if (a.from !== undefined && a.to !== undefined) {
      // A value that ended where it began is not a change
      if (a.from === a.to) continue;
      // A size is only said where the unit is known: a plugin parameter's 0..1 value has none worth showing
      if (a.unit) {
        l.dir = a.to > a.from ? 'up' : 'down';
        l.delta = `${Math.abs(a.to - a.from).toFixed(1)} ${a.unit}`;
        if (a.unit === 'dB') {
          l.fromDb = a.from;
          l.toDb = a.to;
        }
      }
    } else if (l.before === l.after) {
      continue;
    }
    lines.push(l);
  }
  if (other > 0) lines.push({ target: 'Project', what: 'Also', before: '', after: `${other} other ${other === 1 ? 'edit' : 'edits'}` });
  return lines;
}

/** Said from what the calls did, never from what the agent meant */
function titleOf(c: Chunk): string {
  if (c.changes === 0) return c.refused + c.errors > 0 && c.reads === 0 ? 'Tried to make changes' : 'Looked around';
  const named = c.lines.filter((l) => l.target !== 'Project' && l.what !== 'Also');
  const targets = [...new Set(named.map((l) => l.target))];
  if (targets.length === 0) return `Made ${c.changes} ${c.changes === 1 ? 'change' : 'changes'}`;
  if (targets.length > 1) return `Changed ${targets.length} tracks`;
  const parts = named.map((l) => {
    if (l.what === 'Plugins') {
      const add = l.added?.length ?? 0;
      const rem = l.removed?.length ?? 0;
      return [add ? `${add} ${add === 1 ? 'plugin' : 'plugins'} added` : '', rem ? `${rem} ${rem === 1 ? 'plugin' : 'plugins'} removed` : ''].filter(Boolean).join(', ');
    }
    if (l.dir && l.delta) return `${l.what.toLowerCase()} ${l.dir === 'up' ? 'up' : 'down'} ${l.delta}`;
    return `${l.what.toLowerCase()} changed`;
  });
  return `“${targets[0]}”: ${parts.filter(Boolean).slice(0, 3).join(', ')}`;
}

// ── Measure, change, measure again ────────────────────────────────────────────

/** The one number a measurement is compared by, with its name and unit */
export function headline(m: Measurement): { label: string; unit: string; deltaUnit: string; value: number } | null {
  const num = (v: unknown): v is number => typeof v === 'number';
  switch (m.kind) {
    case 'lufs': {
      const v = num(m.integrated) ? m.integrated : m.shortTerm;
      return num(v) ? { label: num(m.integrated) ? 'Integrated loudness' : 'Short-term loudness', unit: 'LUFS', deltaUnit: 'LU', value: v } : null;
    }
    case 'meters': {
      const v = Math.max(...[m.peakL, m.peakR].filter(num));
      return Number.isFinite(v) ? { label: 'Peak', unit: 'dB', deltaUnit: 'dB', value: v } : null;
    }
    case 'correlation':
      return num(m.correlation) ? { label: 'Correlation', unit: '', deltaUnit: '', value: m.correlation } : null;
    case 'crest':
      return num(m.crestFactor) ? { label: 'Crest factor', unit: 'dB', deltaUnit: 'dB', value: m.crestFactor } : null;
    case 'spectrum':
      return num(m.rmsDb) ? { label: 'Level', unit: 'dB', deltaUnit: 'dB', value: m.rmsDb } : null;
    default:
      return null;
  }
}

function findLoops(entries: CommandEntry[]): Loop[] {
  const loops: Loop[] = [];
  const groups = new Map<string, CommandEntry[]>();
  for (const e of entries) {
    if (!e.ok || !measurementOf(e)) continue;
    const t = trackKey(e);
    if (t === '*') continue;
    const list = groups.get(`${e.c}|${t}`);
    if (list) list.push(e);
    else groups.set(`${e.c}|${t}`, [e]);
  }
  for (const [key, ms] of groups) {
    const track = key.slice(key.lastIndexOf('|') + 1);
    const first = ms[0];
    const change = entries.find((e) => e.n > first.n && isChange(e) && trackKey(e) === track);
    if (!change) continue;
    const again = [...ms].reverse().find((e) => e.n > change.n);
    if (!again) continue;
    const a = headline(measurementOf(first) as Measurement);
    const b = headline(measurementOf(again) as Measurement);
    if (!a || !b) continue;
    const d = b.value - a.value;
    const u = a.unit ? ` ${a.unit}` : '';
    const moved = Math.abs(d) < 0.05 ? 'no change' : `${d > 0 ? '▲' : '▼'} ${Math.abs(d).toFixed(1)}${a.deltaUnit ? ` ${a.deltaUnit}` : ''}`;
    loops.push({
      track: Number(track),
      command: first.c,
      label: a.label,
      unit: a.unit,
      from: a.value,
      to: b.value,
      steps: { measured: first.n, changed: change.n, again: again.n },
      text: `${a.label} ${fmt(a.value)} → ${fmt(b.value)}${u} ${moved}`.replace(/ +/g, ' ').trim(),
    });
  }
  return loops.sort((x, y) => x.steps.measured - y.steps.measured);
}

/** The loop a call belongs to (as a reading, the change after it, or the reading again), with its chunk */
export function loopOf(chunks: Chunk[], n: number): { chunk: Chunk; loop: Loop } | null {
  for (const chunk of chunks) {
    if (!chunk.entries.some((e) => e.n === n)) continue;
    const loop = chunk.loops.find((l) => l.steps.measured === n || l.steps.changed === n || l.steps.again === n);
    return loop ? { chunk, loop } : null;
  }
  return null;
}
