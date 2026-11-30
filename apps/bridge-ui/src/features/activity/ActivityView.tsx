import { useMemo, type KeyboardEvent } from 'react';
import { buildChunks, type Chunk, type NetLine } from '../../lib/activity.js';
import { commandKind, outcomeOf, type CommandEntry } from '../../lib/commands.js';
import { fmt } from '../measurements/format.js';
import { formatAgo, formatDuration } from '../../lib/format.js';
import { matchesQuery, parseQuery } from '../../lib/search.js';
import { isConnected, sessionHue, sessionName, type Session } from '../../lib/sessions.js';
import styles from './ActivityView.module.css';

export type Compare = 'before' | 'both' | 'after';
export const COMPARE: Array<{ key: Compare; label: string }> = [
  { key: 'before', label: 'Before' },
  { key: 'both', label: 'Both' },
  { key: 'after', label: 'After' },
];
export const isCompare = (v: unknown): v is Compare => COMPARE.some((c) => c.key === v);

const OUTCOME_WORD = { ok: '', error: 'Failed', refused: 'Refused' } as const;
const plural = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString()} ${n === 1 ? one : many}`;
const clock = (t: number) => new Date(t).toLocaleTimeString([], { hour12: false });

/** What one net line says in the chosen state; Before and After are plain words, Both shows the move */
function Line({ line, compare }: { line: NetLine; compare: Compare }) {
  const list = line.added !== undefined || line.removed !== undefined;
  const before = list
    ? line.removed?.length
      ? `Had ${line.removed.join(', ')}`
      : `Without ${line.added?.join(', ') ?? 'these'}`
    : line.before || 'not there';
  return (
    <li className={styles.line}>
      <span className={styles.what}>{line.what}</span>
      <span className={styles.target}>{line.target}</span>
      {compare === 'before' && <span className={styles.was}>{before}</span>}
      {compare === 'after' && <span className={styles.val}>{line.after}</span>}
      {compare === 'both' && (
        <>
          {line.before && !list && (
            <>
              <span className={styles.was}>{line.before}</span>
              <span className={styles.arrow} aria-hidden="true">→</span>
              <span className={styles.sr}>became</span>
            </>
          )}
          <span className={styles.val}>{line.after}</span>
        </>
      )}
      {compare !== 'before' && line.dir && (
        <span className={styles.delta}>
          {line.dir === 'up' ? '▲ up' : '▼ down'} {line.delta}
        </span>
      )}
    </li>
  );
}

const pos = (db: number) => Math.max(0, Math.min(100, ((db + 24) / 30) * 100));

/** One thing the chunk changed, in a glance: its name, a fader that moved, the plugins it gained. Click opens the call. */
function TrackCard({ target, lines, compare, selected, onOpen }: { target: string; lines: NetLine[]; compare: Compare; selected: boolean; onOpen: () => void }) {
  const level = lines.find((l) => l.fromDb !== undefined && l.toDb !== undefined);
  const chips = lines.flatMap((l) => [...(l.added ?? []).map((n) => `+ ${n}`), ...(l.removed ?? []).map((n) => `− ${n}`)]);
  const quiet = lines.filter((l) => l !== level && !l.added && !l.removed).map((l) => (l.what === 'Also' ? l.after : `${l.what}: ${compare === 'before' ? l.before || 'not there' : l.after}`));
  const lo = level ? Math.min(pos(level.fromDb as number), pos(level.toDb as number)) : 0;
  const hi = level ? Math.max(pos(level.fromDb as number), pos(level.toDb as number)) : 0;
  const move = level ? (compare === 'before' ? level.before : compare === 'after' ? level.after : `${level.before} → ${level.after}`) : '';
  return (
    <button type="button" className={styles.card} aria-pressed={selected} onClick={onOpen}>
      <span className={styles.cardTop}>
        <span className={styles.cardName}>{target}</span>
        {level && <span className={styles.cardLevel}>{move}</span>}
      </span>
      {level && (
        <span className={styles.fader} aria-hidden="true">
          <i className={styles.rail} />
          {compare === 'both' && <i className={styles.span} data-dir={level.dir} style={{ left: `${lo}%`, width: `${hi - lo}%` }} />}
          {compare !== 'after' && <i className={styles.dotBefore} style={{ left: `${pos(level.fromDb as number)}%` }} />}
          {compare !== 'before' && <i className={styles.dotAfter} style={{ left: `${pos(level.toDb as number)}%` }} />}
        </span>
      )}
      {chips.length > 0 && (
        <span className={styles.chips}>
          {chips.map((c) => (
            <span key={c} className={styles.chip} data-gone={c.startsWith('−')}>{c}</span>
          ))}
        </span>
      )}
      {quiet.length > 0 && <span className={styles.cardNote}>{quiet.join(' · ')}</span>}
    </button>
  );
}

/** A reading taken before and after the changes, in one tile */
function ResultTile({ loop, compare, selected, onOpen }: { loop: Chunk['loops'][number]; compare: Compare; selected: boolean; onOpen: () => void }) {
  const unit = loop.unit ? ` ${loop.unit}` : '';
  const diff = loop.to - loop.from;
  const du = loop.unit === 'LUFS' ? 'LU' : loop.unit;
  const value = compare === 'before' ? `${fmt(loop.from)}${unit}` : compare === 'after' ? `${fmt(loop.to)}${unit}` : `${fmt(loop.from)} → ${fmt(loop.to)}${unit}`;
  return (
    <button type="button" className={styles.tile} aria-pressed={selected} onClick={onOpen}>
      <span className={styles.tileLabel}>{loop.label}</span>
      <span className={styles.tileValue}>{value}</span>
      {compare !== 'before' && diff !== 0 && (
        <span className={styles.tileNote}>{diff > 0 ? '▲' : '▼'} {Math.abs(diff).toFixed(1)}{du ? ` ${du}` : ''}</span>
      )}
    </button>
  );
}

/** The chunk opened: what it changed as simple cards and the readings it took, each a click from the call's details; the other steps listed under */
function Expanded({
  chunk,
  compare,
  selectedN,
  onSelect,
  titleOf,
}: {
  chunk: Chunk;
  compare: Compare;
  selectedN: number | undefined;
  onSelect: (e: CommandEntry) => void;
  titleOf: (e: CommandEntry) => string;
}) {
  const groups = new Map<string, NetLine[]>();
  // "Other edits" the page cannot draw are a card of their own only when nothing else changed
  const drawn = chunk.lines.some((l) => l.what !== 'Also');
  for (const l of chunk.lines) {
    if (drawn && l.what === 'Also') continue;
    const list = groups.get(l.target);
    if (list) list.push(l);
    else groups.set(l.target, [l]);
  }
  const open = (n: number | undefined) => () => {
    const e = chunk.entries.find((x) => x.n === n);
    if (e) onSelect(e);
  };
  const rest = chunk.entries.filter((e) => !(e.ok && commandKind(e.c) === 'write'));
  return (
    <div className={styles.expanded}>
      {(groups.size > 0 || chunk.loops.length > 0) && (
        <div className={styles.grid} role="group" aria-label="What changed, at a glance">
          {[...groups].map(([target, lines]) => {
            const n = lines.reduce<number | undefined>((m, l) => (l.n !== undefined && (m === undefined || l.n > m) ? l.n : m), undefined);
            return <TrackCard key={target} target={target} lines={lines} compare={compare} selected={n !== undefined && selectedN === n} onOpen={open(n)} />;
          })}
          {chunk.loops.map((l) => (
            <ResultTile key={l.steps.measured} loop={l} compare={compare} selected={selectedN === l.steps.again} onOpen={open(l.steps.again)} />
          ))}
        </div>
      )}
      {rest.length > 0 && (
        <div className={styles.steps} role="group" aria-label="Other steps">
          <div className={styles.restHead}>{plural(rest.length, 'other step')}</div>
          {rest.map((e) => {
            const outcome = outcomeOf(e);
            return (
              <button key={e.n} type="button" className={styles.step} aria-pressed={selectedN === e.n} onClick={() => onSelect(e)}>
                <span className={styles.stepTime}>{clock(e.t)}</span>
                <span className={styles.stepName}>{titleOf(e)}</span>
                {outcome !== 'ok' && <span className={styles.stepState} data-outcome={outcome}>{OUTCOME_WORD[outcome]}</span>}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function ChunkCard({
  chunk,
  open,
  onToggle,
  compare,
  now,
  agent,
  selectedN,
  onSelect,
  titleOf,
}: {
  chunk: Chunk;
  open: boolean;
  onToggle: () => void;
  compare: Compare;
  now: number;
  /** Set when several agents share the log */
  agent: Session | null;
  selectedN: number | undefined;
  onSelect: (e: CommandEntry) => void;
  titleOf: (e: CommandEntry) => string;
}) {
  const quiet = chunk.changes === 0;
  const bad = chunk.refused + chunk.errors;
  const span = chunk.end - chunk.start;
  const steps = chunk.entries.length;
  return (
    <article className={styles.chunk} data-quiet={quiet} data-live={chunk.live} aria-label={chunk.title}>
      <button type="button" className={styles.head} aria-expanded={open} onClick={onToggle}>
        <span className={styles.top}>
          {agent && <i className={`sdot hue-${sessionHue(agent.id)}`} aria-hidden="true" />}
          {agent && <span>{sessionName(agent)}</span>}
          {chunk.live ? <span className={styles.live}>Working…</span> : <span className={styles.when}>{formatAgo(now - chunk.end)}</span>}
          <span className={styles.caret}>{open ? 'Hide steps' : 'Show steps'}</span>
        </span>
        <span className={styles.title}>{chunk.title}</span>
      </button>
      {!open && !quiet && chunk.lines.length > 0 && (
        <ul className={styles.lines} aria-label="What changed">
          {chunk.lines.filter((l) => compare !== 'before' || l.what !== 'Also').map((l, i) => (
            <Line key={`${i}|${l.target}|${l.what}`} line={l} compare={compare} />
          ))}
        </ul>
      )}
      {!open && chunk.loops.map((l) => (
        <div key={l.steps.measured} className={styles.loop}>
          <span className={styles.loopKicker}>Measured → Changed → Measured again</span>
          <span className={styles.loopText}>{l.text}</span>
        </div>
      ))}
      <div className={styles.counts}>
        <span>{plural(steps, 'step')}</span>
        {chunk.changes > 0 && <span>· {plural(chunk.changes, 'change')}</span>}
        {bad > 0 && <span className={styles.bad}>· {chunk.refused > 0 ? `${chunk.refused} refused` : ''}{chunk.refused > 0 && chunk.errors > 0 ? ', ' : ''}{chunk.errors > 0 ? `${chunk.errors} failed` : ''}</span>}
        {span >= 1000 && <span>· {formatDuration(span)}</span>}
      </div>
      {open && <Expanded chunk={chunk} compare={compare} selectedN={selectedN} onSelect={onSelect} titleOf={titleOf} />}
    </article>
  );
}

/**
 * Activity: the agent's calls cut into chunks, newest first, each with what it changed (first before to last after,
 * per thing), any measure → change → measure-again check and, opened, the steps. Calls stays the exact log.
 */
export function ActivityView({
  log,
  query,
  now,
  sessionOf,
  showAgent,
  open,
  onOpen,
  compare,
  onCompare,
  selectedN,
  onSelect,
  titleOf,
}: {
  /** Already limited to the range, span and agent */
  log: CommandEntry[];
  query: string;
  now: number;
  sessionOf: (id: string) => Session;
  /** Several agents share the log: tag each chunk with its agent */
  showAgent: boolean;
  /** The open chunk, by the sequence number of its first call. Null: the newest chunk is open. 0: all closed */
  open: number | null;
  onOpen: (id: number) => void;
  compare: Compare;
  onCompare: (c: Compare) => void;
  selectedN: number | undefined;
  onSelect: (e: CommandEntry) => void;
  /** A step's plain name, e.g. "Set a track's volume" */
  titleOf: (e: CommandEntry) => string;
}) {
  const chunks = useMemo(
    () => buildChunks(log, now, (id) => (id ? isConnected(sessionOf(id), now) : false)),
    [log, now, sessionOf],
  );
  const shown = useMemo(() => {
    const terms = parseQuery(query);
    return terms.length === 0 ? chunks : chunks.filter((c) => c.entries.some((e) => matchesQuery(e, terms)));
  }, [chunks, query]);

  const keys = (ev: KeyboardEvent<HTMLDivElement>) => {
    const i = COMPARE.findIndex((c) => c.key === compare);
    const d = ev.key === 'ArrowRight' || ev.key === 'ArrowDown' ? 1 : ev.key === 'ArrowLeft' || ev.key === 'ArrowUp' ? -1 : 0;
    if (!d) return;
    ev.preventDefault();
    const next = COMPARE[(i + d + COMPARE.length) % COMPARE.length];
    onCompare(next.key);
    ev.currentTarget.querySelector<HTMLButtonElement>(`[data-key="${next.key}"]`)?.focus();
  };

  // Open without a click: the newest chunk that changed something (a read-only one has nothing to show yet)
  const primary = shown.find((c) => c.changes > 0) ?? shown[0];
  if (shown.length === 0) {
    return (
      <div className={styles.activity}>
        <div className={styles.empty}>
          {log.length === 0
            ? 'Nothing has changed yet. Changes show up here as your agent edits the project.'
            : 'Nothing matches that filter.'}
        </div>
      </div>
    );
  }
  return (
    <div className={styles.activity}>
      <div className={styles.bar}>
        <p className={styles.help}>
          Your agent’s calls in chunks, newest first. Each chunk says what changed, from the first state to the last. Open one for its steps, or use Calls for the exact log.
        </p>
        <div className={styles.compare} role="radiogroup" aria-label="Compare" onKeyDown={keys}>
          {COMPARE.map((c) => (
            <button
              key={c.key}
              type="button"
              role="radio"
              data-key={c.key}
              aria-checked={compare === c.key}
              tabIndex={compare === c.key ? 0 : -1}
              onClick={() => onCompare(c.key)}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>
      {shown.map((c) => (
        <ChunkCard
          key={`${c.session ?? ''}-${c.id}`}
          chunk={c}
          open={open === c.id || (open === null && c === primary)}
          onToggle={() => onOpen(open === c.id || (open === null && c === primary) ? 0 : c.id)}
          compare={compare}
          now={now}
          agent={showAgent && c.session ? sessionOf(c.session) : null}
          selectedN={selectedN}
          onSelect={onSelect}
          titleOf={titleOf}
        />
      ))}
    </div>
  );
}
