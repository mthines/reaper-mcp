import { useEffect, useState } from 'react';
import { Icon, Toggle, useDrawerWidth, ResizeHandle } from '../../components/index.js';
import { useCommand } from '../command/index.js';
import { track, type TrackEvent } from '../../lib/analytics.js';
import { REPO_URL } from '../../lib/links.js';
import { contributions, loadBannerOn, loadSeen, newestContribution, saveBannerOn, saveSeen, unseen, type Contribution } from './contributors.js';
import { celebrate } from './confetti.js';
import type { PluginRecord } from './plugins.js';
import drawerStyles from '../../styles/drawer.module.css';
import styles from './NewPlugins.module.css';

/** The list of every plugin the mixer knows, on GitHub */
export const PLUGIN_LIST_URL = `${REPO_URL}/blob/main/docs/PLUGINS.md`;
const SHOWN_PER_GROUP = 8;
const NAMED = 3;

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/**
 * Thanks the people who added plugins to the built-in layer: a banner when something credited is new to the
 * viewer, and a drawer listing every credited plugin by contributor. What the viewer has seen is one timestamp
 * and the banner can be switched off, both in localStorage; the palette reopens the list at any time. `onTrack`
 * receives the usage events (the real `track` unless a story passes its own).
 */
export function NewPlugins({ records, open, onOpenChange, onTrack = track }: { records: PluginRecord[]; open: boolean; onOpenChange: (open: boolean) => void; onTrack?: (event: TrackEvent) => void }) {
  const [seenThrough, setSeenThrough] = useState(loadSeen);
  const [bannerOn, setBannerOn] = useState(loadBannerOn);
  const groups = contributions(records);
  const fresh = unseen(records, seenThrough);
  const newest = newestContribution(records);

  const markSeen = () => {
    if (newest <= seenThrough) return;
    saveSeen(newest);
    setSeenThrough(newest);
  };
  const dismiss = () => {
    onTrack({ name: 'new_plugins_banner_dismissed' });
    markSeen();
  };
  const chooseBanner = (on: boolean) => {
    onTrack({ name: 'new_plugins_banner_toggled', enabled: on });
    saveBannerOn(on);
    setBannerOn(on);
  };
  const openList = () => {
    onTrack({ name: 'new_plugins_opened', source: 'banner' });
    celebrate();
    onOpenChange(true);
  };

  useCommand(
    {
      id: 'plugins-new',
      label: 'What’s new in plugins',
      group: 'Plugins',
      description: 'new plugins contributors thank you built-in list added',
      onSelect: () => {
        onTrack({ name: 'new_plugins_opened', source: 'palette' });
        onOpenChange(true);
      },
    },
    groups.length > 0,
  );
  useCommand(
    { id: 'plugins-new-banner', label: bannerOn ? 'Turn off the new plugins banner' : 'Turn on the new plugins banner', group: 'Plugins', description: 'new plugins contributors celebration notice', onSelect: () => chooseBanner(!bannerOn) },
    groups.length > 0,
  );

  return (
    <>
      {bannerOn && !open && fresh.length > 0 && <Banner fresh={fresh} groups={groups} seenThrough={seenThrough} onOpen={openList} onDismiss={dismiss} />}
      {open && <Drawer groups={groups} fresh={new Set(fresh.map((r) => r.key))} bannerOn={bannerOn} onBanner={chooseBanner} onSeen={markSeen} onClose={() => onOpenChange(false)} />}
    </>
  );
}

function Banner({ fresh, groups, seenThrough, onOpen, onDismiss }: { fresh: PluginRecord[]; groups: Contribution[]; seenThrough: number; onOpen: () => void; onDismiss: () => void }) {
  // Thank only the people behind what is new, most prolific first
  const keys = new Set(fresh.map((r) => r.key));
  const thanks = groups.filter((g) => g.records.some((r) => keys.has(r.key) && r.updatedAt > seenThrough)).map((g) => `@${g.login}`);
  const names = thanks.length > NAMED ? `${thanks.slice(0, NAMED).join(', ')} and ${thanks.length - NAMED} more` : thanks.length > 1 ? `${thanks.slice(0, -1).join(', ')} and ${thanks.at(-1)}` : thanks[0];
  return (
    <div className={styles.banner} role="status">
      <span className={styles.lead}>
        <span className={styles.spark} aria-hidden>
          <Icon.Spark />
        </span>
        <span className={styles.text}>
          <b>{plural(fresh.length, 'new plugin is', 'new plugins are')} built in</b> · thank you {names} for teaching the mixer.
        </span>
      </span>
      <button className={styles.action} onClick={onOpen}>
        See what’s new
      </button>
      <button className="icon-btn" aria-label="Dismiss" title="Dismiss" onClick={onDismiss}>
        ✕
      </button>
    </div>
  );
}

function Drawer({ groups, fresh, bannerOn, onBanner, onSeen, onClose }: { groups: Contribution[]; fresh: Set<string>; bannerOn: boolean; onBanner: (on: boolean) => void; onSeen: () => void; onClose: () => void }) {
  // What was new when it opened stays marked, though opening it is what marks it seen; a drawer opened by a link
  // before the records load waits for them, or the marks would be lost
  const [marked, setMarked] = useState<Set<string> | null>(fresh.size > 0 ? fresh : null);
  if (marked === null && fresh.size > 0) setMarked(fresh);
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const width = useDrawerWidth();
  // Opening it is looking at it
  useEffect(onSeen, [onSeen]);
  useEffect(() => {
    // Bubble phase like the other drawers, so the command palette (which stops its own Esc) closes first
    const onKey = (ev: KeyboardEvent) => ev.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const q = query.trim().toLowerCase();
  const matches = (r: PluginRecord) => !q || `${r.name} ${r.vendor} ${r.category}`.toLowerCase().includes(q);
  const shown = groups.map((g) => ({ ...g, matching: g.records.filter(matches) })).filter((g) => g.matching.length > 0);
  const total = new Set(groups.flatMap((g) => g.records.map((r) => r.key))).size;

  return (
    <aside className={drawerStyles.drawer} aria-label="New plugins" style={width.style}>
      <ResizeHandle fraction={width.fraction} onCommit={width.setFraction} />
      <div className={drawerStyles.drawerHead}>
        <div className={drawerStyles.drawerTitle}>
          <span>New plugins</span>
        </div>
        <button className="icon-btn" onClick={onClose} aria-label="Close" title="Close (Esc)">
          ✕
        </button>
      </div>
      <div className={drawerStyles.drawerBody}>
        <div className={styles.hero}>
          <h2>{plural(total, 'plugin', 'plugins')} the mixer now knows</h2>
          <p>Each one comes with what it does, settings that work and the gotchas, so the mix skills use it well from the first session. Thank you to everyone who taught it.</p>
          <ul className={styles.who} aria-label="Contributors">
            {groups.map((g) => (
              <li key={g.login}>
                <a href={`https://github.com/${g.login}`} target="_blank" rel="noreferrer">
                  @{g.login}
                </a>
                <small>{g.records.length}</small>
              </li>
            ))}
          </ul>
        </div>
        <input className={styles.search} type="search" aria-label="Search new plugins" placeholder={`Search ${total} plugins…`} value={query} onChange={(ev) => setQuery(ev.target.value)} />
        {shown.length === 0 && <p className={drawerStyles.drawerNote}>No plugin matches “{query.trim()}”.</p>}
        {shown.map((g) => {
          const all = q !== '' || expanded.has(g.login);
          const list = all ? g.matching : g.matching.slice(0, SHOWN_PER_GROUP);
          return (
            <section key={g.login} className={styles.group}>
              <h3>
                <span>Added by @{g.login}</span>
                <span>{g.matching.length}</span>
              </h3>
              <ul>
                {list.map((r) => (
                  <li key={r.key} className={styles.plugin}>
                    <span className={styles.name}>{r.name}</span>
                    {marked?.has(r.key) && <span className={styles.fresh}>New</span>}
                    <span className={styles.vendor}>{r.vendor}</span>
                    <span className={styles.category}>{r.category}</span>
                  </li>
                ))}
              </ul>
              {list.length < g.matching.length && (
                <button className="link-btn" onClick={() => setExpanded(new Set([...expanded, g.login]))}>
                  Show all {g.matching.length}
                </button>
              )}
            </section>
          );
        })}
      </div>
      <div className={styles.foot}>
        <a className={styles.listLink} href={PLUGIN_LIST_URL} target="_blank" rel="noreferrer">
          See the full list of supported plugins <Icon.External />
        </a>
        <Toggle label="Show a banner when new plugins arrive" hint="Plugins added by contributors since you last looked" on={bannerOn} onChange={onBanner} />
      </div>
    </aside>
  );
}
