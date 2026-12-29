import { useEffect, useState } from 'react';
import { fxFormat, lorekitUrl, type KnowledgeFeed, type PluginRecord, type PluginRow } from './plugins.js';
import { COVERAGE_LABEL } from './PluginsView.js';
import { PublishRecord } from './PublishRecord.js';
import { useFullRecord } from './record-queries.js';
import type { RecordSource } from './record-source.js';
import { learnPrompt } from './teach.js';
import { formatAgo } from '../../lib/format.js';
import { Icon, Markdown, ResizeHandle, useDrawerWidth } from '../../components/index.js';
import { cx } from '../../lib/cx.js';
import drawerStyles from '../../styles/drawer.module.css';
import pluginsViewStyles from './PluginsView.module.css';
import styles from './PluginDetails.module.css';

export const order = (r: PluginRow) => (r.coverage === 'learned' ? 0 : r.coverage === 'built-in' ? 1 : 2);

export function PluginDetails({
  row,
  library,
  now,
  onClose,
  onContribute,
  publish,
}: {
  row: PluginRow;
  /** Where a listed record's notes are read from */
  library?: RecordSource;
  now: number;
  onClose: () => void;
  onContribute: (record: PluginRecord) => void;
  publish?: KnowledgeFeed['publish'];
}) {
  const [copied, setCopied] = useState(false);
  const width = useDrawerWidth();
  const { record: r, loading, failed, retry } = useFullRecord(library, row.record);
  const { record: shadows } = useFullRecord(library, row.shadows);
  // The names index has only the key: the name of a plugin that isn't installed comes with its full record
  const title = r && row.variants.length === 0 ? r.name : row.label;

  useEffect(() => {
    // Capture phase on window, so the list's Esc (clear the filter) doesn't also run
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key !== 'Escape') return;
      ev.stopPropagation();
      onClose();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose]);
  const learnCmd = learnPrompt(row);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(learnCmd);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard needs a secure context
    }
  };

  return (
    <aside className={drawerStyles.drawer} aria-label={`Plugin ${title}`} style={width.style}>
      <ResizeHandle fraction={width.fraction} onCommit={width.setFraction} />
      <div className={drawerStyles.drawerHead}>
        <div className={drawerStyles.drawerTitle}>
          <i className="kdot" data-coverage={row.coverage} />
          <span>{title}</span>
        </div>
        <button className="icon-btn" onClick={onClose} aria-label="Close" title="Close (Esc)">
          ✕
        </button>
      </div>
      <div className={drawerStyles.drawerBody}>
        <div className={cx(drawerStyles.resultBadge, styles.covBadge)} data-coverage={row.coverage}>{COVERAGE_LABEL[row.coverage]}</div>
        {row.variants.length === 0 && <p className={drawerStyles.drawerNote}>Not installed in this REAPER.</p>}
        {row.variants.length > 1 && (
          <p className={drawerStyles.drawerNote} title={row.variants.map((v) => v.name).join('\n')}>
            Installed as {row.variants.map((v) => fxFormat(v.name) || v.type).join(', ')}, shown as one plugin.
          </p>
        )}
        {r ? (
          <>
            <dl className={drawerStyles.facts}>
              <dt>Category</dt>
              <dd>
                {r.category}
                {r.style && <span className="muted"> · {r.style}</span>}
              </dd>
              <dt>Preference</dt>
              <dd>{r.preference ?? '—'}/100</dd>
              <dt>Matches FX</dt>
              <dd className="mono">{r.matches.join(', ') || '—'}</dd>
              <dt>Record</dt>
              <dd className="mono">{r.key}</dd>
              <dt>Updated</dt>
              <dd>{r.updatedAt > 0 ? formatAgo(now - r.updatedAt) : '—'}</dd>
            </dl>
            <div className={cx(drawerStyles.codeBlock, drawerStyles.drawerGrow, styles.knRecord)}>
              <div className={drawerStyles.codeHead}>
                <span>{r.layer === 'user' ? 'Your notes' : 'What the mixer knows'}</span>
              </div>
              {failed ? (
                <p className={styles.knMd} role="alert">
                  The notes couldn’t be loaded.{' '}
                  <button className="btn btn-sm" onClick={retry}>
                    Try again
                  </button>
                </p>
              ) : loading ? (
                <p className={styles.knMd} role="status">
                  Loading the notes…
                </p>
              ) : (
                // Long notes scroll in here, so the keyboard has to reach the box
                <div className={styles.knMd} role="region" aria-label="Notes" tabIndex={0}>
                  <Markdown source={r.preview ?? ''} />
                </div>
              )}
            </div>
            {lorekitUrl(r) && (
              <a className={cx(styles.knOpen, 'btn btn-block')} href={lorekitUrl(r)} target="_blank" rel="noreferrer">
                Read the full record in LoreKit ↗
              </a>
            )}
            {r.layer === 'user' && r.source && publish && <PublishRecord key={r.key} record={r} shadows={shadows} publish={publish} />}
            {r.layer === 'user' && r.source && (
              <button className={cx(pluginsViewStyles.knContribute, 'btn btn-block')} onClick={() => onContribute(r)} title="Opens a pull request on GitHub">
                <Icon.Share /> Contribute this record to everyone
              </button>
            )}
            {shadows && (
              <p className={drawerStyles.drawerNote}>
                Your record overrides the{' '}
                {lorekitUrl(shadows) ? (
                  <a href={lorekitUrl(shadows)} target="_blank" rel="noreferrer">
                    built-in one
                  </a>
                ) : (
                  'built-in one'
                )}{' '}
                (<span className="mono">{shadows.key}</span>).
              </p>
            )}
          </>
        ) : (
          <>
            <p className={drawerStyles.drawerNote}>
              The mixer has no record for this plugin, so it falls back to a stock plugin in the same category. Teach
              it once and it’ll use this one:
            </p>
            <div className={drawerStyles.codeBlock}>
              <div className={drawerStyles.codeHead}>
                <span>Prompt</span>
              </div>
              <pre className={styles.knPrompt}>{learnCmd}</pre>
            </div>
            <button className={cx(styles.knTeachDrawer, 'btn btn-block', copied ? pluginsViewStyles.knTeachDone : '')} onClick={copy}>
              {copied ? (
                'Copied'
              ) : (
                <>
                  <Icon.Spark /> Teach · copy prompt
                </>
              )}
            </button>
            <p className={drawerStyles.drawerHint}>Paste into Claude Code. It researches the plugin and probes it on a scratch track.</p>
          </>
        )}
      </div>
    </aside>
  );
}
