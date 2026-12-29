import type { KnowledgeFailureReason } from '../../lib/analytics.js';
import { RecordsHttpError } from './lorekit.js';

/** Why loading records failed, from a closed set: what the page reports, so the cause can be told apart. */
export function loadFailureReason(e: unknown): KnowledgeFailureReason {
  if (e instanceof RecordsHttpError) {
    if (e.status === 401 || e.status === 403) return 'token_refused';
    return e.status >= 500 ? 'http_5xx' : 'http_4xx';
  }
  // fetch() rejects with a TypeError when the request never got an answer (offline, blocked, CORS)
  if (e instanceof TypeError) return 'network';
  if (e instanceof SyntaxError) return 'parse';
  return 'other';
}

/**
 * Reports a failing load once per outage: the page retries a failing load every half hour or so, so a viewer who is
 * offline for a day would otherwise send the same failure dozens of times. A load that worked ends the outage, and
 * the next failure is a new one.
 */
export function outageReporter(report: (reason: KnowledgeFailureReason) => void): {
  failed(e: unknown): void;
  loaded(): void;
} {
  let failing = false;
  return {
    failed(e) {
      if (failing) return;
      failing = true;
      report(loadFailureReason(e));
    },
    loaded() {
      failing = false;
    },
  };
}
