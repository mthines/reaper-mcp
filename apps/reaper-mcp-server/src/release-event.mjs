// Builds and sends the Dash0 changelog event for a published release. Used by scripts/release-event.mjs,
// which the release job in .github/workflows/ci.yml runs; see there for the environment it needs.

export const EVENT_NAME = 'dash0.changelog.published';
export const SERVICE_NAME = 'reaper-mcp';
const DESCRIPTION_MAX = 500;
const SEVERITY_INFO = 9;
// Dash0 drops a log record older than 6 hours; this leaves margin for clock skew and queueing.
const MAX_EVENT_AGE_MS = 5 * 60 * 60 * 1000;
// The release-bump commit, and the placeholder ci.yml writes when a release has no commits of its own.
const NOT_A_CHANGE = /^(chore\(release\):|maintenance release$)/i;
const CONVENTIONAL = /^([a-z]+)(?:\([^)]+\))?!?:\s*(.+)$/i;

/** The lines under `## What's Changed`, without bullets and the release-bump commits. */
export function changesFromNotes(body) {
  const lines = String(body ?? '').replace(/\r\n?/g, '\n').split('\n');
  const start = lines.findIndex((l) => /^##\s+what'?s changed/i.test(l.trim()));
  if (start === -1) return [];
  const changes = [];
  for (const line of lines.slice(start + 1)) {
    if (/^##\s/.test(line.trim())) break;
    const bullet = /^\s*[-*]\s+(.+)$/.exec(line);
    if (bullet && !NOT_A_CHANGE.test(bullet[1].trim())) changes.push(bullet[1].trim());
  }
  return changes;
}

/** `3 changes: feat(a): one; fix(b): two; …`, cut to fit an attribute. */
export function describeChanges(changes) {
  if (changes.length === 0) return 'Maintenance release';
  const head = `${changes.length} ${changes.length === 1 ? 'change' : 'changes'}: `;
  const text = head + changes.join('; ');
  return text.length <= DESCRIPTION_MAX ? text : `${text.slice(0, DESCRIPTION_MAX - 1).trimEnd()}…`;
}

/** The conventional-commit types the release holds, in the order they first appear. */
export function tagsFromChanges(changes) {
  const tags = [];
  for (const change of changes) {
    const type = CONVENTIONAL.exec(change)?.[1].toLowerCase();
    if (type && !tags.includes(type)) tags.push(type);
  }
  return tags;
}

/**
 * The event for one release: `release` is `{ tag, url, body, publishedAt? }`.
 *
 * The event is recorded when the release was published while Dash0 still ingests that time, which is the
 * normal case (CI sends it right after creating the release). A hand re-send of an older release is recorded
 * now instead, since Dash0 drops older records; `changelog.date` keeps the real publication date either way.
 */
export function buildReleaseEvent(release, now = new Date()) {
  const changes = changesFromNotes(release.body);
  const tags = tagsFromChanges(changes);
  const published = release.publishedAt ? new Date(release.publishedAt) : now;
  const usable = !Number.isNaN(published.getTime()) && published <= now && now - published <= MAX_EVENT_AGE_MS;
  const time = (usable ? published : now).toISOString();
  const logAttributes = {
    'changelog.slug': release.tag,
    'changelog.version': release.tag.replace(/^v/, ''),
    'changelog.url': release.url,
    'changelog.github_url': release.url,
    'changelog.description': describeChanges(changes),
    'changelog.date': (Number.isNaN(published.getTime()) ? now : published).toISOString(),
    'changelog.changes': String(changes.length),
  };
  if (tags.length > 0) logAttributes['changelog.tags'] = tags.join(',');
  return {
    eventName: EVENT_NAME,
    body: `${SERVICE_NAME} ${release.tag}`,
    time,
    severityNumber: SEVERITY_INFO,
    resourceAttributes: { 'service.name': SERVICE_NAME },
    logAttributes,
  };
}

const attributes = (record) => Object.entries(record).map(([key, value]) => ({ key, value: { stringValue: value } }));

/** The OTLP/JSON body for `POST <otlp url>/v1/logs`. */
export function toOtlpPayload(event) {
  return {
    resourceLogs: [
      {
        resource: { attributes: attributes(event.resourceAttributes) },
        scopeLogs: [
          {
            scope: { name: 'reaper-mcp.release' },
            logRecords: [
              {
                timeUnixNano: String(BigInt(Date.parse(event.time)) * 1_000_000n),
                severityNumber: event.severityNumber,
                severityText: 'INFO',
                eventName: event.eventName,
                body: { stringValue: event.body },
                attributes: attributes(event.logAttributes),
              },
            ],
          },
        ],
      },
    ],
  };
}

/** Send the event; throws with Dash0's answer when it is refused. */
export async function sendEvent(event, { otlpUrl, token, dataset }, fetchImpl = fetch) {
  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };
  if (dataset) headers['Dash0-Dataset'] = dataset;
  const res = await fetchImpl(`${otlpUrl.replace(/\/+$/, '')}/v1/logs`, {
    method: 'POST',
    headers,
    body: JSON.stringify(toOtlpPayload(event)),
  });
  if (!res.ok) throw new Error(`Dash0 answered ${res.status}: ${(await res.text()).slice(0, 300)}`);
}

