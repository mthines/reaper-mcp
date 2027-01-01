import { useEffect, useState } from 'react';
import { track } from '../../lib/analytics.js';
import { formatAgo } from '../../lib/format.js';
import { useCopy } from '../../lib/useCopy.js';
import { cx } from '../../lib/cx.js';
import { Icon, Markdown, ResizeHandle, useDrawerWidth } from '../../components/index.js';
import { useCommand } from '../command/index.js';
import type { ContributedRecord } from '../plugins/index.js';
import { contributionOffer, groupInfluences, influencePrompt, styleNameOf, type Influence } from './influences.js';
import drawerStyles from '../../styles/drawer.module.css';
import listStyles from '../../styles/list.module.css';
import styles from './Influences.module.css';

export const LAYER_LABEL: Record<Influence['layer'], string> = { user: 'Yours', 'built-in': 'Built-in' };

interface PartProps {
  influence: Influence;
  /** Every listed influence: a style's sources are looked up here before it is offered for Contribute */
  all: Influence[];
  /** Without the built-in list, a source or a replaced built-in can't be told, so Contribute waits for it */
  builtInMissing?: boolean;
  now: number;
  onContribute: (influence: Influence, records: ContributedRecord[]) => void;
}

/** One influence and its parts: the part switcher, and for the open part, how to use it, what it is made of, its profile, and for yours, sharing it. */
export function InfluenceDetails({
  onPart,
  onClose,
  ...part
}: PartProps & {
  /** Open another part, by id */
  onPart: (id: string) => void;
  onClose: () => void;
}) {
  const { influence: i, all } = part;
  const width = useDrawerWidth();
  const parts = groupInfluences(all).find((g) => g.parts.some((p) => p.id === i.id))?.parts ?? [i];
  // Kept here, so a name typed for one part is still there after a look at another
  const [styleNames, setStyleNames] = useState<Record<string, string>>({});
  useCommand(
    {
      contextual: true,
      id: 'influences-part',
      label: 'Open a part…',
      group: 'Influences',
      description: 'switch instrument bass drums guitar composition',
      children: parts.map((p) => ({ id: `influences-part-${p.instrument}`, label: p.instrument, hint: p.id === i.id ? 'current' : undefined, onSelect: () => onPart(p.id) })),
    },
    parts.length > 1,
  );

  useEffect(() => {
    // Capture phase on window, so the list's Esc (clear the search) doesn't also run
    const onKey = (ev: KeyboardEvent) => {
      // The palette and the shortcut sheet, open over the drawer, close on their own Escape
      if (ev.key !== 'Escape' || (ev.target instanceof Element && ev.target.closest('[role="dialog"]'))) return;
      ev.stopPropagation();
      onClose();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose]);

  return (
    <aside className={drawerStyles.drawer} aria-label={`Influence ${i.name} ${i.instrument}`} style={width.style}>
      <ResizeHandle fraction={width.fraction} onCommit={width.setFraction} />
      <div className={drawerStyles.drawerHead}>
        <div className={drawerStyles.drawerTitle}>
          <i className="kdot" data-coverage={i.layer === 'user' ? 'learned' : 'built-in'} />
          <span>{i.name}</span>
        </div>
        <button className="icon-btn" onClick={onClose} aria-label="Close" title="Close (Esc)">
          ✕
        </button>
      </div>
      <div className={cx(listStyles.seg, styles.partSwitch)} role="group" aria-label="Part">
        {parts.map((p) => (
          <button key={p.id} aria-pressed={p.id === i.id} onClick={() => onPart(p.id)}>
            {p.instrument}
          </button>
        ))}
      </div>
      {/* Keyed by part, so the scroll and the "Copied" note start over; the switcher keeps the focus */}
      <PartBody key={i.id} {...part} styleNames={styleNames} onStyleNames={setStyleNames} />
    </aside>
  );
}

function PartBody({
  influence: i,
  all,
  builtInMissing,
  now,
  onContribute,
  styleNames,
  onStyleNames,
}: PartProps & { styleNames: Record<string, string>; onStyleNames: (names: Record<string, string>) => void }) {
  const [copied, copy] = useCopy();
  const prompt = influencePrompt(i);
  const offer = i.layer !== 'user' ? null : builtInMissing ? { blocked: 'the built-in influences haven’t loaded.' } : contributionOffer(i, all, styleNames);
  const records = offer && 'records' in offer && offer.unnamed.length === 0 && !offer.problem ? offer.records : null;
  // Every influence in the file has its own name field: the user's players start empty
  const named = offer && 'records' in offer ? [i.id, ...offer.includes].flatMap((id) => all.find((x) => x.id === id) ?? []) : [];
  const use = () => {
    track({ name: 'influence_prompt_copied', prompt: 'use' });
    copy(prompt, 'use');
  };
  const contribute = () => records && onContribute(i, records);
  useCommand({ contextual: true, id: 'influences-use', label: `Copy the prompt to use ${i.name} ${i.instrument}`, group: 'Influences', onSelect: use });
  useCommand({ contextual: true, id: 'influences-contribute', label: `Contribute ${i.name} ${i.instrument} to everyone`, group: 'Influences', description: 'share pull request', onSelect: contribute }, records !== null);

  return (
    <div className={drawerStyles.drawerBody}>
      <div className={cx(drawerStyles.resultBadge, styles.badge)} data-layer={i.layer}>
        {LAYER_LABEL[i.layer]}
      </div>
      {i.replacesBuiltIn && <p className={drawerStyles.drawerNote}>Yours is used instead of the built-in one with the same name.</p>}
      <dl className={drawerStyles.facts}>
        {i.builtOn.length > 0 && (
          <>
            <dt>Built on</dt>
            <dd>
              {i.builtOn.map((b) => (
                <div key={b.from}>
                  <span className="mono">{b.from}</span> <span className="muted">takes {b.takes}</span>
                </div>
              ))}
            </dd>
          </>
        )}
        <dt>Patterns</dt>
        <dd>
          {i.patternCount} record{i.patternCount === 1 ? '' : 's'}
        </dd>
        <dt>Record</dt>
        <dd className="mono">{i.record.key}</dd>
        <dt>Updated</dt>
        <dd>{i.updatedAt > 0 ? formatAgo(now - i.updatedAt) : '—'}</dd>
      </dl>
      <div className={drawerStyles.codeBlock}>
        <div className={drawerStyles.codeHead}>
          <span>Prompt</span>
        </div>
        <pre className={styles.prompt}>{prompt}</pre>
      </div>
      <button
        className={cx(styles.copy, 'btn btn-block', copied ? styles.copyDone : '')}
        onClick={use}
      >
        {copied ? (
          'Copied · paste it into Claude Code'
        ) : (
          <>
            <Icon.Spark /> Use it · copy prompt
          </>
        )}
      </button>
      <div className={cx(drawerStyles.codeBlock, drawerStyles.drawerGrow, styles.profile)}>
        <div className={drawerStyles.codeHead}>
          <span>Profile</span>
        </div>
        {/* A long profile scrolls in here, so the keyboard has to reach the box */}
        <div className={styles.markdown} role="region" aria-label="Profile" tabIndex={0}>
          <Markdown source={i.body} />
        </div>
      </div>
      {offer &&
        ('blocked' in offer ? (
          <p className={drawerStyles.drawerNote}>Can’t be contributed: {offer.blocked}</p>
        ) : (
          <>
            {named.map((x) => (
              <label key={x.id} className={styles.styleName}>
                <span>
                  Style name for {x.name} {x.instrument}
                </span>
                <input
                  type="text"
                  value={styleNameOf(x, styleNames)}
                  placeholder="e.g. Metalcore"
                  maxLength={40}
                  onChange={(ev) => onStyleNames({ ...styleNames, [x.id]: ev.target.value })}
                />
              </label>
            ))}
            {offer.problem && (
              <p className={styles.problem} role="alert">
                {offer.problem}
              </p>
            )}
            <p className={drawerStyles.drawerNote}>
              Everyone sees it under the style’s name, never a band’s or a player’s. The text is shared as written, so check the pull request
              for names before you send it.
            </p>
            <button className={cx(styles.contribute, 'btn btn-block')} onClick={contribute} disabled={!records} title="Opens a pull request on GitHub">
              <Icon.Share /> Contribute to everyone
            </button>
            <p className={drawerStyles.drawerNote}>
              Shares the profile and the patterns written for it, never transcribed ones.
              {offer.includes.length > 0 && ` Adds ${offer.includes.join(', ')}, which it is built on.`} The pull request’s automated check fails on
              influences while they are a preview. That’s expected.
            </p>
          </>
        ))}
    </div>
  );
}
