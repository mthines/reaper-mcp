import { useCallback, useEffect, useEffectEvent, useMemo, useRef, useState } from 'react';
import { track } from '../../lib/analytics.js';
import { isNumberOrNull, isString, isStringOrNull, useUrlState } from '../../lib/url-state.js';
import { Activity, isCompare, type Compare } from '../activity/index.js';
import { buildChunks, loopOf } from '../../lib/activity.js';
import { useFlag } from '../../app/useFlag.js';
import type { Check } from './CheckCard.js';
import { toolTitle } from './tools.js';
import { Details } from './Details.js';
import { LogRows } from './LogRows.js';
import { SessionsView } from './SessionsView.js';
import { ToolsView } from './ToolsView.js';
import { OUTCOME_TAG } from './outcome.js';
import { load } from '../../lib/storage.js';
import { measurementHistory, outcomeOf, type CommandEntry } from '../../lib/commands.js';
import { matchesQuery, parseQuery } from '../../lib/search.js';
import { hasToolCalls, isConnected, sessionHue, sessionName, type Session } from '../../lib/sessions.js';
import type { Span } from '../../lib/timeline.js';
import { Combobox, Icon } from '../../components/index.js';
import { AgentChips } from './AgentChips.js';
import { LogCommands } from './LogCommands.js';
import { Plugins, type KnowledgeFeed } from '../plugins/index.js';
import { Snapshots, type SnapshotsHook } from '../snapshots/index.js';
import { editViewOf } from '../edit-views/index.js';
import { RANGES, rangeOf, spanLabel, type RangeKey } from '../timeline/index.js';
import { cx } from '../../lib/cx.js';
import listStyles from '../../styles/list.module.css';
import styles from './Log.module.css';

type Filter = 'all' | 'errors';
export type View = 'activity' | 'calls' | 'tools' | 'sessions' | 'plugins' | 'snapshots';
export const VIEW_KEY = 'mcp-bridge-view';
const VIEWS: Array<{ key: View; label: string }> = [
  { key: 'activity', label: 'Activity' },
  { key: 'calls', label: 'Calls' },
  { key: 'tools', label: 'Tools' },
  { key: 'sessions', label: 'Sessions' },
  { key: 'plugins', label: 'Plugins' },
  { key: 'snapshots', label: 'Snapshots' },
];

export const isView = (v: unknown): v is View => VIEWS.some((x) => x.key === v);
const isFilter = (v: unknown): v is Filter => v === 'all' || v === 'errors';
export const isSpanOrNull = (v: unknown): v is Span | null =>
  v === null || (typeof v === 'object' && typeof (v as Span).start === 'number' && typeof (v as Span).end === 'number');

/** The saved pick, else `fallback`: Activity once its flag is on, Calls before */
export function loadView(fallback: View = 'calls'): View {
  const saved = load(VIEW_KEY);
  return isView(saved) ? saved : fallback;
}

/** The view the page opens on: the viewer's last pick, else Activity once its flag is on, else Calls */
export const openingView = (activityOn: boolean): View => loadView(activityOn ? 'activity' : 'calls');

export function Log({
  log,
  selection,
  rangeKey,
  onRange,
  oldestKept,
  older,
  onLoadOlder,
  onClearSelection,
  sessions,
  knowledge,
  snapshots,
  view: viewProp,
  onView,
  paused,
  onTogglePause,
  onClear,
  now,
  onOpenSettings,
}: {
  log: CommandEntry[];
  /** The timeline span the log is filtered to, if any */
  selection: Span | null;
  /** The timeline range the calls and tools views are windowed to; null while a span is selected */
  rangeKey: RangeKey | null;
  onRange: (key: RangeKey) => void;
  /** Time of the oldest entry the page holds, before the selection filter */
  oldestKept: number | null;
  /** Older commands the bridge keeps in files: more to load, and whether a load is under way */
  older: { more: boolean; loading: boolean };
  /** Ask for the next older segment; called when the end of the list is about to scroll into view */
  onLoadOlder: () => void;
  onClearSelection: () => void;
  sessions: Map<string, Session>;
  knowledge?: KnowledgeFeed;
  /** The Snapshots tab's feed, when the bridge serves it; `blocked` says why restore and save are off */
  snapshots?: SnapshotsHook & { blocked: string | null };
  onOpenSettings?: () => void;
  view: View;
  onView: (v: View) => void;
  paused: boolean;
  onTogglePause: () => void;
  onClear: () => void;
  now: number;
}) {
  // Without the flag the page is as it was: a link or saved pick for Activity opens Calls
  const activityOn = useFlag('activity-view');
  const view: View = viewProp === 'activity' && !activityOn ? 'calls' : viewProp;
  const [openChunk, setOpenChunk] = useUrlState<number | null>('chunk', null, { validate: isNumberOrNull });
  const [compare, setCompare] = useUrlState<Compare>('compare', 'both', { validate: isCompare });
  const [filter, setFilter] = useUrlState<Filter>('filter', 'all', { validate: isFilter });
  // Typing replaces the history entry instead of adding one per keystroke, and the URL follows once typing pauses
  const [query, setQuery] = useUrlState('q', '', { validate: isString, navigationMode: 'replace', debounceMs: 300 });
  const [sessionFilter, setSessionFilter] = useUrlState<string | null>('agent', null, { validate: isStringOrNull });
  // The open command, by sequence number: it opens once the log holds it (also after a reload)
  const [selectedN, setSelectedN] = useUrlState<number | null>('entry', null, { validate: isNumberOrNull });
  const selected = useMemo(() => (selectedN === null ? null : (log.find((e) => e.n === selectedN) ?? null)), [log, selectedN]);
  const setSelected = useCallback(
    (e: CommandEntry | null, mode?: 'push' | 'replace') => setSelectedN(e ? e.n : null, mode),
    [setSelectedN],
  );
  const [copied, setCopied] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  // Each view keeps its own search: switching saves this view's and brings back the next one's (`carry` sets it instead)
  const queries = useRef(new Map<View, string>());
  const choose = (v: View, carry?: string) => {
    if (v !== view) {
      queries.current.set(view, query);
      setQuery(carry ?? queries.current.get(v) ?? '');
    }
    onView(v);
    if (v !== 'calls' && v !== 'activity') setSelected(null);
  };


  // Sessions seen in this window's log, plus any the bridge knows about
  const sessionIds = useMemo(() => {
    // Agents that have only pinged are left out: no calls to filter by
    const ids = new Set([...sessions.values()].filter(hasToolCalls).map((x) => x.id));
    for (const e of log) if (e.s) ids.add(e.s);
    // Oldest first, so chips don't reshuffle as agents take turns
    const first = (id: string) => sessions.get(id)?.first ?? Infinity;
    return [...ids].sort((a, b) => first(a) - first(b));
  }, [log, sessions]);
  const multiSession = sessionIds.length > 1;
  const sessionOf = (id: string): Session => sessions.get(id) ?? { id, first: 0, last: 0, commands: 0, errors: 0 };

  const range = rangeKey ? rangeOf(rangeKey) : null;
  const since = range ? now - range.ms : null;
  const windowed = useMemo(() => (since === null ? log : log.filter((e) => e.t >= since)), [log, since]);
  const scoped = useMemo(() => (sessionFilter ? windowed.filter((e) => e.s === sessionFilter) : windowed), [windowed, sessionFilter]);
  const errorCount = useMemo(() => scoped.filter((e) => outcomeOf(e) === 'error').length, [scoped]);
  // Every match the page holds, then the ones inside the range: the rest are offered at the end of the list
  const matches = useMemo(() => {
    const terms = parseQuery(query);
    return log.filter(
      (e) =>
        (!sessionFilter || e.s === sessionFilter) &&
        (filter === 'all' || outcomeOf(e) === 'error') &&
        matchesQuery(e, terms),
    );
  }, [log, sessionFilter, filter, query]);
  const rows = useMemo(() => (since === null ? matches : matches.filter((e) => e.t >= since)), [matches, since]);
  const olderCount = matches.length - rows.length;
  // The smallest wider range that brings in the next older match
  const wider = useMemo(() => {
    const next = matches[rows.length];
    if (!range || !next) return null;
    return RANGES.find((r) => r.ms > range.ms && next.t >= now - r.ms) ?? RANGES[RANGES.length - 1];
  }, [matches, rows.length, range, now]);

  // Older commands load as the end of the list nears the viewport: only while the window the viewer is
  // looking at (the selected span, else the range) reaches further back than what the page holds
  const reachesBack = selection ? selection.start : since;
  const needOlder = older.more && oldestKept !== null && reachesBack !== null && oldestKept > reachesBack;
  const [rowsEl, setRowsEl] = useState<HTMLDivElement | null>(null);
  const [endEl, setEndEl] = useState<HTMLDivElement | null>(null);
  const [nearEnd, setNearEnd] = useState(false);
  useEffect(() => {
    if (!rowsEl || !endEl || typeof IntersectionObserver === 'undefined') return;
    // Rooted in the scrolling list, so the margin counts: a screenful ahead of the end
    const io = new IntersectionObserver((entries) => setNearEnd(entries.some((x) => x.isIntersecting)), { root: rowsEl, rootMargin: '0px 0px 600px 0px' });
    io.observe(endEl);
    return () => io.disconnect();
  }, [rowsEl, endEl]);
  // Without IntersectionObserver there is nothing to wait for
  const canObserve = typeof IntersectionObserver !== 'undefined';
  useEffect(() => {
    if (endEl && (nearEnd || !canObserve) && needOlder && !older.loading) onLoadOlder();
  }, [endEl, nearEnd, canObserve, needOlder, older.loading, onLoadOlder]);

  // Esc clears the chart selection where its banner shows; true when there was one to clear
  const clearChartSelection = (): boolean => {
    if (!selection || view === 'plugins' || view === 'snapshots') return false;
    track({ name: 'timeline_span_selected', selected: false });
    onClearSelection();
    return true;
  };

  // Read when a key is pressed, so it always sees this render's selection and rows
  const onKey = useEffectEvent((ev: KeyboardEvent) => {
    // The palette and the shortcut sheet have their own keys
    if (ev.target instanceof Element && ev.target.closest('[role="dialog"]')) return;
    if (ev.key === 'Escape') {
      // Close the details sidebar first, then clear the chart selection, then the filter
      if (selected) setSelected(null);
      else if (!clearChartSelection()) {
        setQuery('');
        searchRef.current?.blur();
      }
    } else if ((ev.key === 'ArrowDown' || ev.key === 'ArrowUp') && selected) {
      ev.preventDefault();
      const i = rows.findIndex((e) => e.n === selected.n);
      const next = rows[i + (ev.key === 'ArrowDown' ? 1 : -1)];
      if (next) setSelected(next, 'replace'); // stepping through rows doesn't add history
    }
  });
  useEffect(() => {
    const listener = (ev: KeyboardEvent) => onKey(ev);
    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, []);

  // The check the open call is a step of: chunks cut from the whole log, so it is found from any view
  const check = useMemo<Check | null>(() => {
    if (!activityOn || !selected) return null;
    const hit = loopOf(buildChunks(log, selected.t), selected.n);
    if (!hit) return null;
    const at = (n: number) => hit.chunk.entries.find((e) => e.n === n);
    const measured = at(hit.loop.steps.measured);
    const changed = at(hit.loop.steps.changed);
    const again = at(hit.loop.steps.again);
    return measured && changed && again ? { loop: hit.loop, measured, changed, again } : null;
  }, [activityOn, selected, log]);

  const selectRow = useCallback(
    (e: CommandEntry) => {
      const open = selected?.n === e.n;
      if (!open) track({ name: 'log_entry_opened', ok: e.ok, view: editViewOf(e)?.kind ?? 'none' });
      // Every click is a step Back undoes (opening, closing or switching rows); only ↑/↓ replaces
      setSelected(open ? null : e, 'push');
    },
    [selected, setSelected],
  );
  // Start of today: the rows only need to re-render when "Today" becomes "Yesterday"
  const today = new Date(now).setHours(0, 0, 0, 0);

  const chooseFilter = (f: 'all' | 'errors') => {
    if (f !== filter) track({ name: 'log_filtered', filter: f });
    setFilter(f);
  };
  // One event per search, when the box goes from empty to typed in; the text itself is never sent
  const search = (q: string) => {
    if (!query.trim() && q.trim()) track({ name: 'log_searched', view });
    setQuery(q);
  };

  const copy = async () => {
    track({ name: 'log_copied', what: 'rows' });
    const text = rows
      .map((e) => `${new Date(e.t).toISOString()}  #${e.n}  ${OUTCOME_TAG[outcomeOf(e)]}  ${e.c}  ${e.ms}ms${e.s ? `  [${sessionName(sessionOf(e.s))}]` : ''}${e.e ? `  ${e.e}` : ''}`)
      .join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    } catch {
      // clipboard needs a secure context (localhost is fine; LAN IPs are not)
    }
  };

  const clear = () => {
    track({ name: 'log_cleared' });
    setSelected(null);
    onClear();
  };
  const chooseSession = (id: string | null) => {
    if (id !== null && sessionFilter !== id) track({ name: 'session_filtered' });
    setSessionFilter(id);
  };
  const shownViews = VIEWS.filter((v) => (v.key !== 'activity' || activityOn) && (v.key !== 'plugins' || knowledge) && (v.key !== 'snapshots' || snapshots));
  const agentsShown = multiSession && (view === 'activity' || view === 'calls' || view === 'tools');

  // j/k: the next or previous call (the first one when none is open), like ↑/↓ with the details open
  const step = (dir: 1 | -1) => {
    const i = selected ? rows.findIndex((e) => e.n === selected.n) : -1;
    const next = rows[selected ? i + dir : dir === 1 ? 0 : rows.length - 1];
    if (next) setSelected(next, selected ? 'replace' : 'push');
  };
  const agentChoices = multiSession ? sessionIds.map((id) => ({ id, name: sessionName(sessionOf(id)) })) : [];

  const showCalls = (opts: { tool?: string; session?: string; errors?: boolean }) => {
    if (opts.session !== undefined) setSessionFilter(opts.session);
    setFilter(opts.errors ? 'errors' : 'all');
    choose('calls', opts.tool);
  };

  return (
    <section className={styles.log}>
      <LogCommands
        views={shownViews}
        view={view}
        onView={(v) => choose(v)}
        onFocusSearch={() => searchRef.current?.focus()}
        errorsOnly={filter === 'errors'}
        onToggleErrors={() => chooseFilter(filter === 'errors' ? 'all' : 'errors')}
        paused={paused}
        onTogglePause={onTogglePause}
        canCopy={rows.length > 0}
        onCopy={() => void copy()}
        canClear={log.length > 0}
        onClear={clear}
        detailsOpen={selected !== null}
        onStep={step}
        onCloseDetails={() => setSelected(null)}
        hasSpan={selection !== null}
        onClearSpan={() => clearChartSelection()}
        agents={agentChoices}
        agentFilter={sessionFilter}
        onAgent={chooseSession}
      />
      <div className={styles.toolbar}>
        <Combobox.Grouped
          className={styles.logMenu}
          label="View, filters and actions"
          triggerLabel={[
            VIEWS.find((v) => v.key === view)?.label,
            view === 'calls' && filter === 'errors' ? 'Errors' : null,
            agentsShown && sessionFilter ? sessionName(sessionOf(sessionFilter)) : null,
            view === 'calls' && paused ? 'Paused' : null,
          ]
            .filter(Boolean)
            .join(' · ')}
          groups={[
            { label: 'View', items: shownViews.map((v) => ({ key: v.key, label: v.label, selected: view === v.key, onPick: () => choose(v.key) })) },
            {
              label: 'Show',
              items:
                view === 'calls'
                  ? [
                      { key: 'all', label: <>All <span className="count">{scoped.length}</span></>, selected: filter === 'all', onPick: () => chooseFilter('all') },
                      {
                        key: 'errors',
                        label: <>Errors <span className={cx('count', errorCount ? 'count-bad' : '')}>{errorCount}</span></>,
                        selected: filter === 'errors',
                        onPick: () => chooseFilter('errors'),
                      },
                    ]
                  : [],
            },
            {
              label: 'Agent',
              items: agentsShown
                ? [
                    { key: '', label: 'All agents', selected: sessionFilter === null, onPick: () => chooseSession(null) },
                    ...sessionIds.map((id) => ({
                      key: id,
                      label: (
                        <>
                          <i className={`sdot hue-${sessionHue(id)} ${isConnected(sessionOf(id), now) ? '' : 'sdot-off'}`} />
                          {sessionName(sessionOf(id))}
                          <span className="count">{windowed.filter((e) => e.s === id).length}</span>
                        </>
                      ),
                      selected: sessionFilter === id,
                      onPick: () => chooseSession(id),
                    })),
                  ]
                : [],
            },
            {
              label: 'Actions',
              items:
                view === 'calls'
                  ? [
                      { key: 'pause', label: paused ? 'Resume' : 'Pause', hint: paused ? undefined : 'Freeze the log to read it', onPick: onTogglePause },
                      { key: 'copy', label: 'Copy visible rows', disabled: rows.length === 0, onPick: () => void copy() },
                      { key: 'clear', label: 'Clear', hint: 'The bridge keeps its history', disabled: log.length === 0, onPick: clear },
                    ]
                  : [],
            },
          ]}
        />
        <div className={cx(listStyles.seg, styles.folds)} role="tablist" aria-label="View">
          {shownViews.map((v) => (
            <button key={v.key} role="tab" aria-selected={view === v.key} onClick={() => choose(v.key)}>
              {v.label}
            </button>
          ))}
        </div>
        {view === 'calls' && (
          <div className={cx(listStyles.seg, styles.folds)} role="tablist" aria-label="Result">
            <button role="tab" aria-selected={filter === 'all'} onClick={() => chooseFilter('all')}>
              All <span className="count">{scoped.length}</span>
            </button>
            <button role="tab" aria-selected={filter === 'errors'} onClick={() => chooseFilter('errors')}>
              Errors <span className={cx('count', errorCount ? 'count-bad' : '')}>{errorCount}</span>
            </button>
          </div>
        )}
        {view !== 'sessions' && (
          <label className={styles.search}>
            <Icon.Search />
            <input
              ref={searchRef}
              value={query}
              onChange={(ev) => search(ev.target.value)}
              placeholder={
                view === 'tools'
                  ? 'Filter tools'
                  : view === 'plugins'
                    ? 'Filter plugins or categories'
                    : view === 'snapshots'
                      ? 'Filter snapshots'
                      : 'Filter commands or errors'
              }
              spellCheck={false}
            />
            {!query && <kbd>/</kbd>}
          </label>
        )}
        {view === 'calls' && (
          <div className={styles.actions}>
            <button className={cx('btn', paused ? 'btn-on' : '')} onClick={onTogglePause} title="Freeze the log to read it">
              {paused ? 'Resume' : 'Pause'}
            </button>
            <button className="btn" onClick={copy} disabled={rows.length === 0} title="Copy visible rows">
              {copied ? 'Copied' : 'Copy'}
            </button>
            <button
              className="btn"
              onClick={clear}
              disabled={log.length === 0}
              title="Clear the log and the chart in this window (the bridge keeps its history and the counters)"
            >
              Clear
            </button>
          </div>
        )}
      </div>

      {selection && view !== 'plugins' && view !== 'snapshots' && (
        <div className={styles.selectionBar} role="status">
          <span>
            Showing <b>{log.length.toLocaleString()}</b> command{log.length === 1 ? '' : 's'} from{' '}
            <span className="mono">{spanLabel(selection)}</span>
            {needOlder ? (
              <span className={styles.selectionNote}> · loading older commands…</span>
            ) : (
              (oldestKept === null || selection.start < oldestKept) && (
                <span className={styles.selectionNote}> · no older commands are kept; earlier ones are only counted in the chart</span>
              )
            )}
          </span>
          <button className="btn" onClick={onClearSelection} title="Clear selection (Esc)">
            Clear selection
          </button>
        </div>
      )}

      {agentsShown && (
        <AgentChips
          className={styles.folds}
          ids={sessionIds}
          sessionOf={sessionOf}
          countOf={(id) => windowed.filter((e) => e.s === id).length}
          selected={sessionFilter}
          now={now}
          onPick={chooseSession}
        />
      )}

      {view === 'plugins' && knowledge ? (
        <Plugins feed={knowledge} query={query} now={now} onOpenSettings={onOpenSettings} />
      ) : view === 'snapshots' && snapshots ? (
        <Snapshots feed={snapshots.feed} request={snapshots.request} blocked={snapshots.blocked} query={query} now={now} onSend={snapshots.send} />
      ) : view === 'activity' ? (
        <Activity
          log={scoped}
          query={query}
          now={now}
          sessionOf={sessionOf}
          showAgent={multiSession && !sessionFilter}
          open={openChunk}
          onOpen={(id) => {
            if (id !== null) track({ name: 'activity_chunk_opened' });
            setOpenChunk(id, 'push');
          }}
          compare={compare}
          onCompare={(c) => {
            if (c !== compare) track({ name: 'activity_compare_changed', compare: c });
            setCompare(c);
          }}
          selectedN={selected?.n}
          onSelect={selectRow}
          titleOf={(e) => toolTitle(e.c)}
        />
      ) : view === 'tools' ? (
        <ToolsView log={scoped} query={query} now={now} onPick={(tool, errors) => {
            track({ name: 'tool_picked', errors_only: errors });
            showCalls({ tool, errors });
          }} />
      ) : view === 'sessions' ? (
        <SessionsView ids={sessionIds} sessionOf={sessionOf} log={log} now={now} onPick={(session) => {
            track({ name: 'session_picked' });
            showCalls({ session, tool: '' });
          }} />
      ) : (
        <div ref={setRowsEl} className={listStyles.rows} role="log" aria-live="off">
          {rows.length === 0 ? (
            <div className={listStyles.empty}>
              {log.length === 0
                ? 'No commands yet. New ones show up here as your agent sends them.'
                : olderCount > 0 && range
                  ? `Nothing in the ${range.label.toLowerCase()}.`
                  : filter === 'errors' && !query
                    ? 'No errors. Nice.'
                    : 'Nothing matches that filter.'}
            </div>
          ) : (
            <LogRows
              rows={rows}
              today={today}
              selectedN={selected?.n}
              sessionOf={multiSession && !sessionFilter ? sessionOf : null}
              onSelect={selectRow}
            />
          )}
          {needOlder && (
            <div ref={setEndEl} className={styles.logMore} role="status">
              <span className={styles.spinner} aria-hidden="true" />
              Loading older commands…
            </div>
          )}
          {wider && !needOlder && (
            <div className={styles.logMore}>
              <span>
                {olderCount.toLocaleString()} older {olderCount === 1 ? 'command' : 'commands'}
              </span>
              <button className="btn btn-sm" onClick={() => onRange(wider.key)}>
                Show {wider.label.toLowerCase()}
              </button>
            </div>
          )}
        </div>
      )}
      {paused && view === 'calls' && <div className={styles.pausedBanner}>Paused · new commands are still counted, the log is frozen</div>}
      {selected && (
        <Details
          entry={selected}
          session={selected.s ? sessionOf(selected.s) : null}
          now={now}
          filtered={query.trim() === selected.c}
          // A step Back undoes, unlike typing in the search box
          onFilter={() => {
            const off = query.trim() === selected.c;
            if (!off && !query.trim()) track({ name: 'log_searched', view });
            setQuery(off ? '' : selected.c, 'push');
          }}
          onAddTerm={(term) => {
            if (!query.trim()) track({ name: 'log_searched', view });
            setQuery((q) => (parseQuery(q).some((t) => JSON.stringify(t) === JSON.stringify(parseQuery(term)[0])) ? q : `${q.trim()} ${term}`.trim()), 'push');
          }}
          onClose={() => setSelected(null)}
          history={measurementHistory(log, selected)}
          onPick={(e) => setSelected(e, 'push')}
          check={check}
        />
      )}
    </section>
  );
}
