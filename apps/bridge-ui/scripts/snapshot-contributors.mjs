// Snapshots who taught the mixer which plugin into apps/bridge-ui/changelog/contributors.snapshot.json for the hosted
// build (BRIDGE_HOSTED=1), so the public demo's "new plugins" banner thanks the real contributors and lists the real
// plugins they added. Read from the site's own cached endpoint (apps/site-api), never from LoreKit: its daily request
// limit is shared by every install. An outage never fails the deploy: the script warns and the demo falls back to its
// small fixture credits.
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { RECORDS_API } from '../build-config.mjs';

const here = dirname(fileURLToPath(import.meta.url));
export const SNAPSHOT_PATH = join(here, '../changelog/contributors.snapshot.json');

/** Every credited built-in plugin record, in the fields the page draws, ordered by key so a rerun changes only what LoreKit changed. */
async function creditedPlugins() {
  const rows = new Map();
  let cursor;
  do {
    const params = new URLSearchParams({ credited: 'true', limit: '100', ...(cursor && { cursor }) });
    // A cold endpoint reads all of LoreKit first: longer than it allows that (LOAD_TIMEOUT_MS), under its maxDuration (vercel.json)
    const res = await fetch(`${RECORDS_API}?${params}`, { signal: AbortSignal.timeout(110_000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const page = await res.json();
    for (const { key, name, vendor, category, updatedAt, contributors } of page.items) {
      rows.set(key, { key, name, vendor, category, updatedAt, contributors });
    }
    cursor = page.nextCursor;
  } while (cursor);
  return [...rows.values()].sort((a, b) => a.key.localeCompare(b.key));
}

/** The snapshot rows, or null (with a warning) when the endpoint can't be read or no record is credited yet. */
export async function readContributors() {
  try {
    const rows = await creditedPlugins();
    if (rows.length > 0) return rows;
    console.warn('contributors: no built-in record is credited yet; the demo keeps its fixture credits');
  } catch (err) {
    console.warn(`contributors: could not read ${RECORDS_API} (${err.message}); the demo keeps its fixture credits`);
  }
  return null;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const rows = await readContributors();
  if (rows) {
    writeFileSync(SNAPSHOT_PATH, `${JSON.stringify(rows)}\n`);
    console.log(`contributors: snapshotted ${rows.length} credited plugins`);
  }
}
