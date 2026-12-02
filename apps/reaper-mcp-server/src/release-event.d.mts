export const EVENT_NAME: string;
export const SERVICE_NAME: string;

export interface ReleaseInput {
  tag: string;
  url: string;
  body?: string | null;
  publishedAt?: string | null;
}

export interface ReleaseEvent {
  eventName: string;
  body: string;
  time: string;
  severityNumber: number;
  resourceAttributes: Record<string, string>;
  logAttributes: Record<string, string>;
}

export function changesFromNotes(body: string | null | undefined): string[];
export function describeChanges(changes: string[]): string;
export function tagsFromChanges(changes: string[]): string[];
export function buildReleaseEvent(release: ReleaseInput, now?: Date): ReleaseEvent;
export function toOtlpPayload(event: ReleaseEvent): unknown;
export function sendEvent(
  event: ReleaseEvent,
  target: { otlpUrl: string; token: string; dataset?: string },
  fetchImpl?: typeof fetch,
): Promise<void>;
