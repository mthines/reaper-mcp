import type { Liveness } from './status.js';

/** How long a liveness has to hold before it counts as the bridge's state (and is reported). */
export const LIVENESS_SETTLE_MS = 10_000;

export interface LivenessReporter {
  /** Feed the current liveness, every time it may have changed. */
  observe(state: Liveness): void;
  /** Drop a pending report (the page is closing). */
  stop(): void;
}

/**
 * Reports the bridge going stale or offline (and coming back) once per change that held, not once per flap.
 * The page calls a bridge stale after 3 s without a change, so a throttled tab or a REAPER busy in a render
 * bounces between live and stale; reported raw that was about 111k events a week from a handful of sessions.
 * A state is reported only after it has held for `settleMs`; a bounce back to the last reported state inside
 * that window reports nothing. Nothing is reported until the bridge has been live once, so the page starting up
 * (offline until the first status arrives) is not counted.
 */
export function livenessReporter(
  report: (state: Liveness) => void,
  settleMs: number = LIVENESS_SETTLE_MS,
): LivenessReporter {
  let reported: Liveness | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  return {
    observe(state) {
      clearTimeout(timer);
      if (reported === null) {
        if (state === 'live') reported = state;
        return;
      }
      if (state === reported) return;
      timer = setTimeout(() => {
        reported = state;
        report(state);
      }, settleMs);
    },
    stop() {
      clearTimeout(timer);
    },
  };
}
