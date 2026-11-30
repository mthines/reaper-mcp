import { useMemo, type KeyboardEvent } from 'react';
import { buildChunks, type Chunk, type NetLine } from '../../lib/activity.js';
import { outcomeOf, type CommandEntry } from '../../lib/commands.js';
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
      {!quiet && chunk.lines.length > 0 && (
        <ul className={styles.lines} aria-label="What changed">
          {chunk.lines.filter((l) => compare !== 'before' || l.what !== 'Also').map((l, i) => (
            <Line key={`${i}|${l.target}|${l.what}`} line={l} compare={compare} />
          ))}
        </ul>
      )}
      {chunk.loops.map((l) => (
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
      {open && (
        <div className={styles.steps} role="group" aria-label="Steps">
          {chunk.entries.map((e) => {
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
  /** The open chunk, by the sequence number of its first call */
  open: number | null;
  onOpen: (id: number | null) => void;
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
          open={open === c.id}
          onToggle={() => onOpen(open === c.id ? null : c.id)}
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
