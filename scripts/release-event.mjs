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
import {
  EVENT_NAME,
  buildReleaseEvent,
  sendEvent,
  toOtlpPayload,
} from '../apps/reaper-mcp-server/src/release-event.mjs';

async function main() {
  const args = process.argv.slice(2);
  const tag = args[args.indexOf('--tag') + 1];
  if (!args.includes('--tag') || !tag || tag.startsWith('--')) throw new Error('Pass --tag <vX.Y.Z>.');
  const dryRun = args.includes('--dry-run');

  // Not configured is a no-op that never touches GitHub, so it cannot fail on a `gh` problem first.
  const { DASH0_OTLP_URL: otlpUrl, DASH0_AUTH_TOKEN: token, DASH0_DATASET: dataset } = process.env;
  if (!dryRun && (!otlpUrl || !token)) {
    console.log('::notice::DASH0_OTLP_URL or DASH0_AUTH_TOKEN is not set; no changelog event was sent to Dash0');
    return;
  }

  const view = JSON.parse(execFileSync('gh', ['release', 'view', tag, '--json', 'body,url,publishedAt'], { encoding: 'utf8' }));
  const event = buildReleaseEvent({ tag, url: view.url, body: view.body, publishedAt: view.publishedAt });

  if (dryRun) {
    console.log(JSON.stringify(toOtlpPayload(event), null, 2));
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
