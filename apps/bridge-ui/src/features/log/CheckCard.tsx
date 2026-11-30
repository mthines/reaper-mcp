import type { Loop } from '../../lib/activity.js';
import type { CommandEntry } from '../../lib/commands.js';
import { toolTitle } from './tools.js';
import styles from './CheckCard.module.css';

export interface Check {
  loop: Loop;
  measured: CommandEntry;
  changed: CommandEntry;
  again: CommandEntry;
}

const clock = (t: number) => new Date(t).toLocaleTimeString([], { hour12: false });

/**
 * "Part of a check": this call is one step of measure → change → measure again on one track. The card says
 * what the numbers did, never that the agent's goal was met, and opens the other steps.
 */
export function CheckCard({ check, current, onPick }: { check: Check; current: number; onPick: (e: CommandEntry) => void }) {
  const steps: Array<[string, CommandEntry]> = [
    ['Measured', check.measured],
    ['Changed', check.changed],
    ['Measured again', check.again],
  ];
  return (
    <section className={styles.card} aria-label="Part of a check">
      <header className={styles.head}>
        <h3>Part of a check</h3>
        <span className={styles.note}>measured → changed → measured again</span>
      </header>
      <ol className={styles.steps}>
        {steps.map(([word, e]) => (
          <li key={e.n}>
            {e.n === current ? (
              <span className={styles.here} aria-current="step">
                <b>{word}</b> <span>{toolTitle(e.c)}</span> <span className={styles.time}>{clock(e.t)}</span> <span className={styles.you}>this call</span>
              </span>
            ) : (
              <button type="button" className={styles.link} onClick={() => onPick(e)}>
                <b>{word}</b> <span>{toolTitle(e.c)}</span> <span className={styles.time}>{clock(e.t)}</span>
              </button>
            )}
          </li>
        ))}
      </ol>
      <p className={styles.result}>{check.loop.text}</p>
    </section>
  );
}
