import { useEffect, useEffectEvent } from 'react';
import { track } from '../../lib/analytics.js';
import { isStringOrNull, useUrlState } from '../../lib/url-state.js';
import { useCopy } from '../../lib/useCopy.js';
import { cx } from '../../lib/cx.js';
import { Icon } from '../../components/index.js';
import { useCommand } from '../command/index.js';
import { formatContribution, newContributionFile, toastText, type ContributedRecord } from '../plugins/index.js';
import { InfluenceDetails, LAYER_LABEL } from './InfluenceDetails.js';
import { ADD_PROMPTS, groupInfluences, type Influence, type InfluenceGroup } from './influences.js';
import type { InfluenceFeed } from './useInfluences.js';
import listStyles from '../../styles/list.module.css';
import styles from './Influences.module.css';

type Filter = 'all' | Influence['layer'];
const FILTERS = ['all', 'user', 'built-in'] as const;
const LAYERS = ['user', 'built-in'] as const;
const isFilter = (v: unknown): v is Filter => FILTERS.includes(v as Filter);
const EMPTY: Record<Filter, string> = {
  all: 'No influences yet. Add one with the buttons above.',
  user: 'You haven’t saved an influence yet.',
  'built-in': 'No built-in influences yet.',
};

/** Your influences and the built-in ones, how to add your own, and a drawer for each. */
export function InfluencesView({ feed, query, now, onOpenSettings }: { feed: InfluenceFeed; query: string; now: number; onOpenSettings?: () => void }) {
  const [filter, setFilter] = useUrlState<Filter>('layer', 'all', { validate: isFilter });
  // The open part, by id (`metalcore/drums`): it opens once the feed has listed it (also after a reload)
  const [openId, setOpenId] = useUrlState<string | null>('influence', null, { validate: isStringOrNull });
  const [copied, copy] = useCopy();
  const q = query.trim().toLowerCase();
  const matches = (i: Influence) =>
    (filter === 'all' || i.layer === filter) && (!q || [i.name, i.instrument, i.id, ...i.builtOn.map((b) => b.from)].some((text) => text.toLowerCase().includes(q)));
  const groups = groupInfluences(feed.influences);
  // An entry is listed when one of its parts matches, and opens on that part
  const matching = groups.flatMap((g) => {
    const first = g.parts.find(matches);
    return first ? [{ ...g, first }] : [];
  });
  const open = feed.influences.find((i) => i.id === openId);
  const openSlug = groups.find((g) => g.parts.some((i) => i.id === openId))?.slug;
  // After a failed read the alert says it: "you have none" would be a guess
  const empty = q ? 'No influences match.' : feed.problem ? null : filter === 'user' && feed.userLayer === 'off' ? 'Yours show up once your LoreKit is connected.' : EMPTY[filter];

  const openRow = (group: InfluenceGroup, i: Influence) => {
    if (openSlug === group.slug) return setOpenId(null);
    track({ name: 'influence_opened', layer: i.layer, style: i.builtOn.length > 0 });
    setOpenId(i.id, 'push');
  };
  const switchPart = (id: string) => {
    const part = feed.influences.find((i) => i.id === id);
    if (part && id !== openId) track({ name: 'influence_part_switched', layer: part.layer, style: part.builtOn.length > 0 });
    setOpenId(id, 'replace');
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
    const i = matching.findIndex((g) => g.slug === openSlug);
    const next = matching[i + (ev.key === 'ArrowDown' ? 1 : -1)];
    if (next) setOpenId(next.first.id, 'replace');
  });
  useEffect(() => {
    const listener = (ev: KeyboardEvent) => onKey(ev);
    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, []);

  useEffect(() => {
    if (openSlug) document.querySelector(`[data-influence="${CSS.escape(openSlug)}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [openSlug]);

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
              <span className="count">{f === 'all' ? groups.length : groups.filter((g) => g.parts.some((i) => i.layer === f)).length}</span>
            </button>
          ))}
        </div>
      </div>

      {matching.map((g) => {
        const layers = LAYERS.filter((l) => g.parts.some((i) => i.layer === l));
        const sources = [...new Set(g.parts.flatMap((i) => i.builtOn.map((b) => b.from)))];
        return (
          <div key={g.slug} data-influence={g.slug} className={cx(styles.row, openSlug === g.slug ? styles.rowOpen : '')}>
            <button className={styles.rowMain} onClick={() => openRow(g, g.first)}>
              <i className="kdot" data-coverage={layers[0] === 'user' ? 'learned' : 'built-in'} />
              <span className={styles.name}>
                <span className={styles.title}>{g.name}</span>
                {sources.length > 0 && <span className={styles.sources}>built on {sources.join(', ')}</span>}
              </span>
              <span className={styles.parts}>
                {g.parts.map((i) => (
                  <span key={i.id} className={listStyles.tag} data-part>
                    {i.instrument}
                  </span>
                ))}
              </span>
              <span className={styles.states}>
                {layers.map((l) => (
                  <span key={l} className={styles.state} data-layer={l}>
                    {LAYER_LABEL[l]}
                  </span>
                ))}
              </span>
            </button>
          </div>
        );
      })}

      {feed.loading ? (
        <div className={cx(listStyles.empty, styles.empty)} role="status">
          Loading influences…
        </div>
      ) : (
        matching.length === 0 && empty && <div className={cx(listStyles.empty, styles.empty)}>{empty}</div>
      )}

      {open && (
        <InfluenceDetails
          key={openSlug}
          influence={open}
          all={feed.influences}
          builtInMissing={feed.builtInMissing}
          now={now}
          onPart={switchPart}
          onClose={() => setOpenId(null)}
          onContribute={contribute}
        />
      )}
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
