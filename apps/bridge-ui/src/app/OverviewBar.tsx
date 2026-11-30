import type { ReactNode } from 'react';
import styles from './OverviewBar.module.css';

/**
 * The page's top in one line: how many commands ran and how many failed, and a button that opens the stats and
 * timeline under it. Closed, the log gets the height the stats and timeline would take.
 */
export function OverviewBar({ commands, errors, open, onToggle, children }: { commands: number; errors: number; open: boolean; onToggle: () => void; children: ReactNode }) {
  return (
    <section className={styles.bar} aria-label="Stats and timeline">
      <button type="button" className={styles.toggle} aria-expanded={open} onClick={onToggle}>
        <span className={styles.summary}>
          <strong>{commands}</strong> {commands === 1 ? 'command' : 'commands'}
          <span className={styles.dot} aria-hidden="true">·</span>
          <strong data-bad={errors > 0}>{errors}</strong> {errors === 1 ? 'error' : 'errors'}
        </span>
        <span className={styles.action}>{open ? 'Hide stats & timeline' : 'Show stats & timeline'}</span>
      </button>
      {open && <div className={styles.body}>{children}</div>}
    </section>
  );
}
