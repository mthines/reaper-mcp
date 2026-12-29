import type { ReactNode } from 'react';
import type { PluginRow } from './plugins.js';
import type { RecordLibraryState } from './useRecordLibrary.js';
import styles from './RecordLibrary.module.css';

/** The known plugins that aren't installed here, under the installed ones: more load as the list is scrolled. */
export function RecordLibrary({ library, total, query, renderRow }: { library: RecordLibraryState; total?: number; query: string; renderRow: (row: PluginRow) => ReactNode }) {
  const { rows, state, retry, endRef } = library;
  return (
    <section aria-label="Known, not installed here" aria-busy={state === 'loading'}>
      <h2 className={styles.head}>
        Known, not installed here
        {total !== undefined && total > 0 && <span className={styles.count}>{total.toLocaleString('en')}</span>}
      </h2>
      {rows.map(renderRow)}
      {state === 'done' && rows.length === 0 && <p className={styles.note}>{query ? `No other known plugin matches “${query}”.` : 'Every plugin the mixer knows is installed here.'}</p>}
      {state === 'failed' ? (
        <div className={styles.note} role="alert">
          {rows.length > 0 ? 'The next plugins couldn’t be loaded.' : 'The plugin list couldn’t be loaded.'}
          <button className="btn btn-sm" onClick={retry}>
            Try again
          </button>
        </div>
      ) : (
        <p className={styles.note} role="status">
          {state === 'loading' ? 'Loading plugins…' : ''}
        </p>
      )}
      <div ref={endRef} className={styles.end} />
    </section>
  );
}
