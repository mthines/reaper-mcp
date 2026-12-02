#!/usr/bin/env node
// Record a published release in Dash0 as a `dash0.changelog.published` log event, so it can be
// overlaid on dashboard charts as an annotation ("what shipped when"). A changelog entry here is a
// GitHub release; the release job in .github/workflows/ci.yml runs this once per stable release.
// The event name and the `changelog.*` attributes match the ones dash0-website emits, so one
// annotation query covers both; `service.name` tells them apart.
//
//   node scripts/release-event.mjs --tag v0.107.0 [--dry-run]
//
// Environment (the release job passes these; a missing one skips the event, never fails a release):
//   DASH0_OTLP_URL     OTLP HTTP endpoint, e.g. https://ingress.europe-west4.gcp.dash0.com
//   DASH0_AUTH_TOKEN   `auth_` token that may ingest logs
//   DASH0_DATASET      optional; Dash0's `default` dataset when empty
//   GH_TOKEN           for `gh release view`
//
// Dash0 does not deduplicate events: run it once per release.

import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

export const EVENT_NAME = 'dash0.changelog.published';
export const SERVICE_NAME = 'reaper-mcp';
const DESCRIPTION_MAX = 500;
const SEVERITY_INFO = 9;
const CONVENTIONAL = /^([a-z]+)(?:\([^)]+\))?!?:\s*(.+)$/i;

/** The lines under `## What's Changed`, without bullets and the release-bump commits. */
export function changesFromNotes(body) {
  const lines = String(body ?? '').replace(/\r\n?/g, '\n').split('\n');
  const start = lines.findIndex((l) => /^##\s+what'?s changed/i.test(l.trim()));
  const changes = [];
  for (const line of lines.slice(start + 1)) {
    if (/^##\s/.test(line.trim())) break;
    const bullet = /^\s*[-*]\s+(.+)$/.exec(line);
    if (bullet && !/^chore\(release\):/i.test(bullet[1].trim())) changes.push(bullet[1].trim());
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

/** The event for one release: `release` is `{ tag, url, body }`. */
export function buildReleaseEvent(release, now = new Date()) {
  const changes = changesFromNotes(release.body);
  const tags = tagsFromChanges(changes);
  const logAttributes = {
    'changelog.slug': release.tag,
    'changelog.version': release.tag.replace(/^v/, ''),
    'changelog.url': release.url,
    'changelog.github_url': release.url,
    'changelog.description': describeChanges(changes),
    'changelog.date': now.toISOString(),
    'changelog.changes': String(changes.length),
  };
  if (tags.length > 0) logAttributes['changelog.tags'] = tags.join(',');
  return {
    eventName: EVENT_NAME,
    body: `${SERVICE_NAME} ${release.tag}`,
    time: now.toISOString(),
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

async function main() {
  const args = process.argv.slice(2);
  const tag = args[args.indexOf('--tag') + 1];
  if (!args.includes('--tag') || !tag || tag.startsWith('--')) throw new Error('Pass --tag <vX.Y.Z>.');
  const dryRun = args.includes('--dry-run');

  const view = JSON.parse(execFileSync('gh', ['release', 'view', tag, '--json', 'body,url'], { encoding: 'utf8' }));
  const event = buildReleaseEvent({ tag, url: view.url, body: view.body });

  if (dryRun) {
    console.log(JSON.stringify(toOtlpPayload(event), null, 2));
    return;
  }
  const { DASH0_OTLP_URL: otlpUrl, DASH0_AUTH_TOKEN: token, DASH0_DATASET: dataset } = process.env;
  if (!otlpUrl || !token) {
    console.log('::notice::DASH0_OTLP_URL or DASH0_AUTH_TOKEN is not set; no changelog event was sent to Dash0');
    return;
  }
  await sendEvent(event, { otlpUrl, token, dataset });
  console.log(`Recorded ${tag} in Dash0 as ${EVENT_NAME}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  });
}
