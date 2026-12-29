import { useEffect, useEffectEvent, useMemo, useState } from 'react';
import { track } from '../../lib/analytics.js';
import { contributable, contribution } from './contribute.js';
import { groupByCreator, notInstalled, pluginCoverage, recordRow, type Coverage, type KnowledgeFeed, type PluginRecord, type PluginRow } from './plugins.js';
import { isBoolean, isStringOrNull, useUrlState } from '../../lib/url-state.js';
import { PluginDetails, order } from './PluginDetails.js';
import { PublishAll } from './PublishAll.js';
import { RecordLibrary } from './RecordLibrary.js';
import { useRecordLibrary } from './useRecordLibrary.js';
import { TeachMenu, toastText } from './TeachMenu.js';
import { learnAllPrompt, learnPrompt } from './teach.js';
import { useCopy } from '../../lib/useCopy.js';
import { Icon } from '../../components/index.js';
import { useCommand } from '../command/index.js';
import { cx } from '../../lib/cx.js';
import listStyles from '../../styles/list.module.css';
import publishRecordStyles from './PublishRecord.module.css';
import teachMenuStyles from './TeachMenu.module.css';
import styles from './PluginsView.module.css';

type Filter = 'all' | Coverage;
const isFilter = (v: unknown): v is Filter => v === 'all' || v === 'learned' || v === 'built-in' || v === 'unknown';

export const COVERAGE_LABEL: Record<Coverage, string> = {
  learned: 'Learned by you',
  'built-in': 'Built-in',
  unknown: 'Unknown',
};

const GROUP_KEY = 'mcp_bridge.plugins_grouped';

function loadGrouped(): boolean {
  try {
    return localStorage.getItem(GROUP_KEY) === '1';
  } catch {
    return false;
  }
}

/**
 * Which installed plugins the mix skills know, and from where: your own LoreKit records win over the
 * built-in ones. Plugins in the open project are marked and listed first; unknown ones point at /learn-plugin. The
 * known plugins that aren't installed follow, loaded a page at a time.
 */
export function PluginsView({ feed, query, now, onOpenSettings }: { feed: KnowledgeFeed | undefined; query: string; now: number; onOpenSettings?: () => void }) {
  const [filter, setFilter] = useUrlState<Filter>('coverage', 'all', { validate: isFilter });
  const [inProject, setInProject] = useUrlState('inProject', false, { validate: isBoolean });
  const [grouped, setGrouped] = useState(loadGrouped);
  // Groups the viewer opened
  const [toggled, setToggled] = useState<Set<string>>(() => new Set());
  // The open plugin, by FX name (one that isn't installed: by its record's key): it opens once the feed has listed it (also after a reload)
  const [openName, setOpenName] = useUrlState<string | null>('plugin', null, { validate: isStringOrNull });
  const [copied, copy] = useCopy();
  const [publishingAll, setPublishingAll] = useState(false);
  const mine = useMemo(() => contributable(feed?.records ?? []), [feed]);
  const contribute = (records: PluginRecord[]) => {
    const c = contribution(records);
    track({ name: 'plugin_contribute_clicked', count: records.length, prefilled: c.prefilled });
    copy(c.text, `contribute:${records.length}:${c.prefilled ? 'filled' : 'paste'}`);
    window.open(c.url, '_blank', 'noopener,noreferrer');
  };
  const rows = useMemo(() => (feed ? pluginCoverage(feed) : []), [feed]);
  const [scroller, setScroller] = useState<HTMLElement | null>(null);
  const showLibrary = Boolean(feed?.library) && filter === 'all' && !inProject;
  const library = useRecordLibrary(feed, query, scroller, showLibrary);
  const installedOpen = useMemo(() => (openName === null ? undefined : rows.find((r) => r.fx.name === openName)), [rows, openName]);
  const openRecord = openName === null || installedOpen ? undefined : (library.rows.find((r) => r.fx.name === openName)?.record ?? feed?.records.find((r) => r.key === openName));
  const open = installedOpen ?? (openRecord ? recordRow(openRecord) : null);
  const openFx = open?.fx.name;
  const setOpen = (r: PluginRow | null, mode?: 'push' | 'replace') => setOpenName(r ? r.fx.name : null, mode);
  const elsewhere = useMemo(() => (feed ? notInstalled(feed).length : 0), [feed]);
  const count = (c: Coverage) => rows.filter((r) => r.coverage === c).length;
  const usedRows = rows.filter((r) => r.used > 0);
  const q = query.trim().toLowerCase();
  const matching = rows
    .filter(
      (r) =>
        (filter === 'all' || r.coverage === filter) &&
        (!inProject || r.used > 0) &&
        (!q || r.label.toLowerCase().includes(q) || r.creator.toLowerCase().includes(q) || r.record?.category.includes(q)),
    )
    .sort((a, b) => Number(b.used > 0) - Number(a.used > 0) || order(a) - order(b) || a.label.localeCompare(b.label));
  const groups = grouped ? groupByCreator(matching) : [];
  // Groups start collapsed; a search opens them all, and the group of the open plugin stays open
  const isOpen = (creator: string) => Boolean(q) || creator === installedOpen?.creator || toggled.has(creator);
  const shown = [...(grouped ? groups.flatMap((g) => (isOpen(g.creator) ? g.rows : [])) : matching), ...library.rows];

  // ↑/↓ step through the list while a plugin is open, like the Calls tab
  const onKey = useEffectEvent((ev: KeyboardEvent) => {
    if ((ev.key !== 'ArrowDown' && ev.key !== 'ArrowUp') || !open) return;
    if (ev.target instanceof Element && ev.target.closest('[role="dialog"]')) return;
    if (ev.target instanceof HTMLElement && ev.target.closest('input, textarea, [role="separator"], [role="menu"], [role="region"]')) return;
    ev.preventDefault();
    const i = shown.findIndex((r) => r.fx.name === open.fx.name);
    const next = shown[i + (ev.key === 'ArrowDown' ? 1 : -1)];
    if (next) setOpenName(next.fx.name, 'replace'); // stepping through rows doesn't add history
  });
  useEffect(() => {
    const listener = (ev: KeyboardEvent) => onKey(ev);
    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, []);

  useEffect(() => {
    if (openFx) document.querySelector(`[data-fx="${CSS.escape(openFx)}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [openFx]);

  if (!feed) {
    return (
      <div className={listStyles.rows}>
        <div className={listStyles.empty}>Plugin knowledge isn’t available from this bridge yet.</div>
      </div>
    );
  }

  const known = rows.length - count('unknown');
  const unknownShown = matching.filter((r) => r.coverage === 'unknown');
  const unknownInProject = usedRows.filter((r) => r.coverage === 'unknown');

  const teach = (rows: PluginRow[], text: string, key: string) => {
    track({ name: 'plugin_teach_copied', scope: rows.length === 1 ? 'one' : 'many', count: rows.length });
    copy(text, key);
  };
  const openPlugin = (r: PluginRow) => {
    if (open?.fx.name === r.fx.name) return setOpen(null);
    track({ name: 'plugin_opened', coverage: r.coverage, in_project: r.used > 0, formats: r.variants.length });
    setOpen(r, 'push');
  };
  const chooseFilter = (f: Filter, project = inProject) => {
    track({ name: 'plugins_filtered', filter: f, in_project: project });
    setFilter(f);
    setInProject(project);
  };
  const chooseGrouped = (on: boolean) => {
    if (on !== grouped) track({ name: 'plugins_grouped', grouped: on });
    setGrouped(on);
    const stored = on ? '1' : '0';
    try {
      localStorage.setItem(GROUP_KEY, stored);
    } catch {
      // per-viewer convenience only
    }
  };
  const toggleGroup = (creator: string) => {
    // Collapsing the group of the open plugin closes its details too
    if (installedOpen?.creator === creator) setOpen(null);
    setToggled((prev) => {
      const next = new Set(prev);
      if (next.has(creator)) next.delete(creator);
      else if (installedOpen?.creator !== creator) next.add(creator);
      return next;
    });
  };

  const renderRow = (r: PluginRow) => (
    <div key={r.fx.name} data-fx={r.fx.name} className={cx(styles.knRow, open?.fx.name === r.fx.name ? styles.knRowOpen : '')}>
      <button className={styles.knRowMain} onClick={() => openPlugin(r)}>
        <i className="kdot" data-coverage={r.coverage} />
        <span className={styles.knName}>
          <span className={styles.knTitle}>{r.label}</span>
          {(!grouped || r.variants.length === 0) && <span className={styles.knVendor}>{r.creator}</span>}
          {r.used > 0 && (
            <span className={styles.knUsed} title={`${r.used} instance${r.used === 1 ? '' : 's'} in the open project`}>
              in project{r.used > 1 ? ` ×${r.used}` : ''}
            </span>
          )}
        </span>
        {r.record ? <span className={listStyles.tag}>{r.record.category}</span> : <span />}
        {r.record?.preference !== undefined ? (
          <span className={styles.knPref} title={`Preference ${r.record.preference}/100 within ${r.record.category}`}>
            <span style={{ width: `${r.record.preference}%` }} />
          </span>
        ) : (
          <span />
        )}
        {r.coverage !== 'unknown' && (
          <span className={styles.knState} data-coverage={r.coverage}>
            {r.coverage === 'learned' ? `${r.record?.notes ?? 0} note${r.record?.notes === 1 ? '' : 's'}` : COVERAGE_LABEL[r.coverage]}
          </span>
        )}
      </button>
      {r.coverage === 'unknown' && (
        <button className={cx(styles.knTeach, copied === r.fx.name ? styles.knTeachDone : '')} onClick={() => teach([r], learnPrompt(r), r.fx.name)} title={`Copy: ${learnPrompt(r)}`}>
          {copied === r.fx.name ? 'Copied' : <><Icon.Spark /> Teach</>}
        </button>
      )}
    </div>
  );

  return (
    <div ref={setScroller} className={cx(listStyles.rows, styles.plugins)}>
      <PluginsCommands
        filter={filter}
        onFilter={(f) => chooseFilter(f)}
        hasProjectList={Boolean(feed.used)}
        inProject={inProject}
        onInProject={() => chooseFilter(filter, !inProject)}
        grouped={grouped}
        onGrouped={chooseGrouped}
        mine={mine.length}
        onContribute={() => (feed.publish ? setPublishingAll((o) => !o) : contribute(mine))}
        publishes={Boolean(feed.publish)}
        unknownInProject={unknownInProject.length}
        onTeachProject={() => teach(unknownInProject, learnAllPrompt(unknownInProject), `all:project:${unknownInProject.length}`)}
      />
      <div className={styles.knSummary}>
        <div className={styles.knMeter} aria-label={`${known} of ${rows.length} installed plugins known`}>
          <span className={cx(styles.knSeg, styles.knLearned)} style={{ flexGrow: count('learned') }} />
          <span className={cx(styles.knSeg, styles.knBuiltin)} style={{ flexGrow: count('built-in') }} />
          <span className={cx(styles.knSeg, styles.knUnknown)} style={{ flexGrow: count('unknown') }} />
        </div>
        <div className={styles.knHead}>
          <p className={styles.knHeadline}>
            The mixer knows <b>{known}</b> of your <b>{rows.length}</b> installed plugins
            {feed.used && (
              <>
                {' · '}
                <b>{usedRows.length - unknownInProject.length}</b> of the <b>{usedRows.length}</b> in this project
              </>
            )}
          </p>
          <div className={styles.knActions}>
          {mine.length > 0 &&
            (feed.publish ? (
              <button
                className={cx(styles.knContribute, publishRecordStyles.knPublishBtn, 'btn btn-sm')}
                onClick={() => setPublishingAll((o) => !o)}
                aria-expanded={publishingAll}
                title="Write the plugins you taught the mixer to the built-in layer in LoreKit, for everyone"
              >
                <Icon.Share /> Publish {mine.length} to built-in
              </button>
            ) : (
              <button
                className={cx(styles.knContribute, 'btn btn-sm')}
                onClick={() => contribute(mine)}
                title="Share the plugins you taught the mixer with everyone: opens a pull request on GitHub"
              >
                <Icon.Share /> Contribute {mine.length}
              </button>
            ))}
          <TeachMenu
            options={[
              { key: 'project', label: 'in this project', rows: unknownInProject },
              { key: 'shown', label: filter === 'all' && !inProject && !q ? 'unknown' : 'shown', rows: unknownShown },
            ]}
            onCopy={(key, list) => teach(list, learnAllPrompt(list), `all:${key}:${list.length}`)}
          />
          </div>
        </div>
        {publishingAll && feed.publish && (
          <PublishAll records={mine} builtIn={feed.records} publish={feed.publish} onClose={() => setPublishingAll(false)} />
        )}
        {feed.problem && <p className={styles.knProblem}>{feed.problem}</p>}
        {feed.userLayer === 'off' && (
          <p className={styles.knConnect}>
            Showing built-in records.{' '}
            {onOpenSettings ? (
              <button className="link-btn" onClick={onOpenSettings}>
                Connect your LoreKit
              </button>
            ) : (
              'Connect your LoreKit in Settings'
            )}{' '}
            to include the plugins you taught the mixer.
          </p>
        )}
        <div className={styles.knControls}>
          <div className={cx(listStyles.chips, styles.knChips)} role="tablist" aria-label="Coverage">
            {(['all', 'learned', 'built-in', 'unknown'] as const).map((f) => (
              <button key={f} role="tab" aria-selected={filter === f} className={listStyles.chip} onClick={() => chooseFilter(f)}>
                {f !== 'all' && <i className="kdot" data-coverage={f} />}
                {f === 'all' ? 'All' : COVERAGE_LABEL[f]}
                <span className="count">{f === 'all' ? rows.length : count(f)}</span>
              </button>
            ))}
            {feed.used && (
              <button className={cx(listStyles.chip, styles.chipProject)} aria-pressed={inProject} onClick={() => chooseFilter(filter, !inProject)} title="Only plugins loaded in the open project">
                In this project <span className="count">{usedRows.length}</span>
              </button>
            )}
          </div>
          <div className={cx(listStyles.seg, listStyles.segSm)} role="tablist" aria-label="Layout">
            <button role="tab" aria-selected={!grouped} onClick={() => chooseGrouped(false)}>
              List
            </button>
            <button role="tab" aria-selected={grouped} onClick={() => chooseGrouped(true)}>
              By creator
            </button>
          </div>
        </div>
      </div>

      {matching.length === 0 && <div className={listStyles.empty}>{inProject && usedRows.length === 0 ? 'The open project has no plugins loaded.' : showLibrary ? 'No installed plugins match.' : 'No plugins match.'}</div>}

      {grouped
        ? groups.map((g) => {
            const expanded = isOpen(g.creator);
            const unknown = g.rows.filter((r) => r.coverage === 'unknown');
            const knownHere = g.rows.length - unknown.length;
            return (
              <section key={g.creator} className={styles.knGroup} aria-label={g.creator}>
                <div className={styles.knGroupHead}>
                  <button className={styles.knGroupToggleBtn} aria-expanded={expanded} onClick={() => toggleGroup(g.creator)}>
                    <Icon.Chevron className={cx(teachMenuStyles.knChevron, expanded ? teachMenuStyles.knChevronOpen : '')} />
                    <span className={styles.knGroupName}>{g.creator}</span>
                    <span className={styles.knGroupMeta}>
                      {knownHere} of {g.rows.length} known
                      {g.used > 0 && <span className={styles.knUsed}>{g.used} in project</span>}
                    </span>
                  </button>
                  {unknown.length > 0 && (
                    <button
                      className={cx(styles.knTeach, copied === `group:${g.creator}` ? styles.knTeachDone : '')}
                      onClick={() => teach(unknown, learnAllPrompt(unknown), `group:${g.creator}`)}
                      title={`Copy a prompt that teaches the ${unknown.length} unknown ${g.creator} plugin${unknown.length === 1 ? '' : 's'}`}
                    >
                      {copied === `group:${g.creator}` ? 'Copied' : <><Icon.Spark /> Teach {unknown.length}</>}
                    </button>
                  )}
                </div>
                {expanded && g.rows.map(renderRow)}
              </section>
            );
          })
        : matching.map(renderRow)}

      {showLibrary && <RecordLibrary library={library} total={q ? undefined : elsewhere} query={query.trim()} renderRow={renderRow} />}

      {open && <PluginDetails row={open} library={feed.library} now={now} onClose={() => setOpen(null)} onContribute={(r) => contribute([r])} publish={feed.publish} />}
      {copied && (
        <div className={styles.toast} role="status">
          {toastText(copied)}
        </div>
      )}
    </div>
  );
}

/** The Plugins view's commands: all palette-only, they are occasional (rules: .claude/rules/command-palette.md) */
function PluginsCommands({
  filter,
  onFilter,
  hasProjectList,
  inProject,
  onInProject,
  grouped,
  onGrouped,
  mine,
  onContribute,
  publishes,
  unknownInProject,
  onTeachProject,
}: {
  filter: Filter;
  onFilter: (f: Filter) => void;
  hasProjectList: boolean;
  inProject: boolean;
  onInProject: () => void;
  grouped: boolean;
  onGrouped: (on: boolean) => void;
  mine: number;
  onContribute: () => void;
  publishes: boolean;
  unknownInProject: number;
  onTeachProject: () => void;
}) {
  useCommand({ contextual: true,
    id: 'plugins-filter',
    label: 'Filter plugins…',
    group: 'Plugins',
    description: 'coverage learned built-in unknown',
    children: (['all', 'learned', 'built-in', 'unknown'] as const).map((f) => ({
      id: `plugins-filter-${f}`,
      label: f === 'all' ? 'All plugins' : COVERAGE_LABEL[f],
      hint: filter === f ? 'current' : undefined,
      onSelect: () => onFilter(f),
    })),
  });
  useCommand({ contextual: true, id: 'plugins-in-project', label: inProject ? 'Show all installed plugins' : 'Show only plugins in this project', group: 'Plugins', onSelect: onInProject }, hasProjectList);
  useCommand({ contextual: true, id: 'plugins-layout', label: grouped ? 'List plugins' : 'Group plugins by creator', group: 'Plugins', onSelect: () => onGrouped(!grouped) });
  useCommand({ contextual: true, id: 'plugins-contribute', label: publishes ? `Publish ${mine} to built-in` : `Contribute ${mine} plugin${mine === 1 ? '' : 's'}`, group: 'Plugins', description: 'share learned records', onSelect: onContribute }, mine > 0);
  useCommand({ contextual: true, id: 'plugins-teach-project', label: `Copy the prompt to teach ${unknownInProject} unknown plugin${unknownInProject === 1 ? '' : 's'} in this project`, group: 'Plugins', description: 'learn-plugin', onSelect: onTeachProject }, unknownInProject > 0);
  return null;
}
