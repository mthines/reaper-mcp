import { useEffect, useEffectEvent } from 'react';
import { track } from '../../lib/analytics.js';
import { isStringOrNull, useUrlState } from '../../lib/url-state.js';
import { useCopy } from '../../lib/useCopy.js';
import { cx } from '../../lib/cx.js';
import { Icon } from '../../components/index.js';
import { useCommand } from '../command/index.js';
import { formatContribution, newContributionFile, toastText, type ContributedRecord } from '../plugins/index.js';
import { InfluenceDetails, LAYER_LABEL } from './InfluenceDetails.js';
import { ADD_PROMPTS, type Influence } from './influences.js';
import type { InfluenceFeed } from './useInfluences.js';
import listStyles from '../../styles/list.module.css';
import styles from './Influences.module.css';

type Filter = 'all' | Influence['layer'];
const FILTERS = ['all', 'user', 'built-in'] as const;
const isFilter = (v: unknown): v is Filter => FILTERS.includes(v as Filter);
const EMPTY: Record<Filter, string> = {
  all: 'No influences yet. Add one with the buttons above.',
  user: 'You haven’t saved an influence yet.',
  'built-in': 'No built-in influences yet.',
};

/** Your influences and the built-in ones, how to add your own, and a drawer for each. */
export function InfluencesView({ feed, query, now, onOpenSettings }: { feed: InfluenceFeed; query: string; now: number; onOpenSettings?: () => void }) {
  const [filter, setFilter] = useUrlState<Filter>('layer', 'all', { validate: isFilter });
  // The open influence, by id: it opens once the feed has listed it (also after a reload)
  const [openId, setOpenId] = useUrlState<string | null>('influence', null, { validate: isStringOrNull });
  const [copied, copy] = useCopy();
  const q = query.trim().toLowerCase();
  const matching = feed.influences.filter(
    (i) =>
      (filter === 'all' || i.layer === filter) &&
      (!q || [i.name, i.instrument, i.id, ...i.builtOn.map((b) => b.from)].some((text) => text.toLowerCase().includes(q))),
  );
  const open = feed.influences.find((i) => i.id === openId);
  // After a failed read the alert says it: "you have none" would be a guess
  const empty = q ? 'No influences match.' : feed.problem ? null : filter === 'user' && feed.userLayer === 'off' ? 'Yours show up once your LoreKit is connected.' : EMPTY[filter];

  const openRow = (i: Influence) => {
    if (open?.id === i.id) return setOpenId(null);
    track({ name: 'influence_opened', layer: i.layer, style: i.builtOn.length > 0 });
    setOpenId(i.id, 'push');
  };
  const chooseFilter = (f: Filter) => {
    if (f !== filter) track({ name: 'influences_filtered', filter: f });
    setFilter(f);
  };
  const add = (kind: keyof typeof ADD_PROMPTS) => {
    track({ name: 'influence_prompt_copied', prompt: kind });
    copy(ADD_PROMPTS[kind], `add:${kind}`);
  };
  const contribute = (influence: Influence, records: ContributedRecord[]) => {
    // the file and the pull request are public too: named after what is shared, not after what you called it
    const id = records[0].key.split('::').pop()!.replace('/', '-');
    const title = records[0].value.match(/^#\s+(.+)$/m)?.[1] ?? `${influence.instrument} style`;
    const file = newContributionFile(
      `knowledge/contributions/${new Date().toISOString().slice(0, 10)}-${id}-${Math.random().toString(36).slice(2, 6)}.md`,
      `Contribute influence: ${title}`,
      formatContribution(records),
    );
    track({ name: 'influence_contribute_clicked', count: records.length, prefilled: file.prefilled });
    copy(file.text, `contribute:${records.length}:${file.prefilled ? 'filled' : 'paste'}`);
    window.open(file.url, '_blank', 'noopener,noreferrer');
  };

  // ↑/↓ step through the list while an influence is open, like the Calls tab
  const onKey = useEffectEvent((ev: KeyboardEvent) => {
    if ((ev.key !== 'ArrowDown' && ev.key !== 'ArrowUp') || !open) return;
    if (ev.target instanceof HTMLElement && ev.target.closest('input, textarea, [role="dialog"], [role="separator"], [role="menu"], [role="region"]')) return;
    ev.preventDefault();
    const i = matching.findIndex((x) => x.id === open.id);
    const next = matching[i + (ev.key === 'ArrowDown' ? 1 : -1)];
    if (next) setOpenId(next.id, 'replace');
  });
  useEffect(() => {
    const listener = (ev: KeyboardEvent) => onKey(ev);
    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, []);

  const shownId = open?.id;
  useEffect(() => {
    if (shownId) document.querySelector(`[data-influence="${CSS.escape(shownId)}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [shownId]);

  return (
    <div className={cx(listStyles.rows, styles.view)}>
      <InfluencesCommands filter={filter} onFilter={chooseFilter} onAdd={add} />
      <div className={styles.summary}>
        <div className={styles.head}>
          <p className={styles.intro}>
            <b>Nothing uses these on its own.</b> Name one when you ask for a part (“write the drums in the metalcore style”), or ask to save your own style as
            your default.
          </p>
          <div className={styles.actions}>
            <button className={cx(styles.add, 'btn btn-sm')} onClick={() => add('player')} title={`Copy: ${ADD_PROMPTS.player}`}>
              <Icon.Spark /> Add a player
            </button>
            <button className={cx(styles.add, 'btn btn-sm')} onClick={() => add('style')} title={`Copy: ${ADD_PROMPTS.style}`}>
              <Icon.Spark /> Add your style
            </button>
          </div>
        </div>
        {feed.problem && (
          <p className={styles.problem} role="alert">
            {feed.problem}{' '}
            {feed.retry && (
              <button className="btn btn-sm" onClick={feed.retry}>
                Try again
              </button>
            )}
          </p>
        )}
        {feed.userLayer === 'off' && (
          <p className={styles.connect}>
            Showing built-in influences.{' '}
            {onOpenSettings ? (
              <button className="link-btn" onClick={onOpenSettings}>
                Connect your LoreKit
              </button>
            ) : (
              'Connect your LoreKit in Settings'
            )}{' '}
            to include yours.
          </p>
        )}
        <div className={cx(listStyles.chips, styles.chips)} role="tablist" aria-label="Source">
          {FILTERS.map((f) => (
            <button key={f} role="tab" aria-selected={filter === f} className={listStyles.chip} onClick={() => chooseFilter(f)}>
              {f !== 'all' && <i className="kdot" data-coverage={f === 'user' ? 'learned' : f} />}
              {f === 'all' ? 'All' : LAYER_LABEL[f]}
              <span className="count">{f === 'all' ? feed.influences.length : feed.influences.filter((i) => i.layer === f).length}</span>
            </button>
          ))}
        </div>
      </div>

      {matching.map((i) => (
        <div key={i.id} data-influence={i.id} className={cx(styles.row, open?.id === i.id ? styles.rowOpen : '')}>
          <button className={styles.rowMain} onClick={() => openRow(i)}>
            <i className="kdot" data-coverage={i.layer === 'user' ? 'learned' : 'built-in'} />
            <span className={styles.name}>
              <span className={styles.title}>{i.name}</span>
              {i.builtOn.length > 0 && <span className={styles.sources}>built on {i.builtOn.map((b) => b.from).join(', ')}</span>}
            </span>
            <span className={listStyles.tag}>{i.instrument}</span>
            <span className={styles.state} data-layer={i.layer}>
              {LAYER_LABEL[i.layer]}
            </span>
          </button>
        </div>
      ))}

      {feed.loading ? (
        <div className={cx(listStyles.empty, styles.empty)} role="status">
          Loading influences…
        </div>
      ) : (
        matching.length === 0 && empty && <div className={cx(listStyles.empty, styles.empty)}>{empty}</div>
      )}

      {open && <InfluenceDetails key={open.id} influence={open} all={feed.influences} builtInMissing={feed.builtInMissing} now={now} onClose={() => setOpenId(null)} onContribute={contribute} />}
      {copied && (
        <div className={styles.toast} role="status">
          {toastText(copied)}
        </div>
      )}
    </div>
  );
}

/** The Influences view's commands: all palette-only, they are occasional (rules: .claude/rules/command-palette.md) */
function InfluencesCommands({ filter, onFilter, onAdd }: { filter: Filter; onFilter: (f: Filter) => void; onAdd: (kind: keyof typeof ADD_PROMPTS) => void }) {
  useCommand({
    contextual: true,
    id: 'influences-filter',
    label: 'Filter influences…',
    group: 'Influences',
    description: 'yours built-in source',
    children: FILTERS.map((f) => ({
      id: `influences-filter-${f}`,
      label: f === 'all' ? 'All influences' : LAYER_LABEL[f],
      hint: filter === f ? 'current' : undefined,
      onSelect: () => onFilter(f),
    })),
  });
  useCommand({ contextual: true, id: 'influences-add-player', label: 'Copy the prompt to add a player’s influence', group: 'Influences', description: 'add-influence artist band', onSelect: () => onAdd('player') });
  useCommand({ contextual: true, id: 'influences-add-style', label: 'Copy the prompt to add your own style', group: 'Influences', description: 'add-influence built on', onSelect: () => onAdd('style') });
  return null;
}
