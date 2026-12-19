// Snapshots who taught the mixer which plugin into apps/bridge-ui/changelog/contributors.snapshot.json for the hosted
// build (BRIDGE_HOSTED=1), so the public demo's "new plugins" banner thanks the real contributors and lists the real
// plugins they added, read from LoreKit's built-in layer (the `contributor::` tags) with the public read-only token.
// A LoreKit outage never fails the deploy: the script warns and the demo falls back to its small fixture credits.
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createLoreKit } from '../../../scripts/publish-plugin-contributions.mjs';
import { pluginRow } from '../src/features/plugins/plugin-list.mjs';

const here = dirname(fileURLToPath(import.meta.url));
export const SNAPSHOT_PATH = join(here, '../changelog/contributors.snapshot.json');

const PREFIX = 'contributor::';

/** The credited built-in plugin records, in the fields the page draws, ordered by key so a rerun changes only what LoreKit changed. */
export function slimContributions(entries) {
  const out = [];
  for (const entry of entries) {
    const row = pluginRow(entry);
    const contributors = (entry.tags ?? []).filter((t) => t.startsWith(PREFIX)).map((t) => t.slice(PREFIX.length)).filter(Boolean);
    const updatedAt = Date.parse(entry.updated_at);
    if (!row || contributors.length === 0 || !Number.isFinite(updatedAt)) continue;
    out.push({ key: row.key, name: row.name, vendor: row.vendor, category: row.categories[0] ?? 'other', updatedAt, contributors });
  }
  return out.sort((a, b) => a.key.localeCompare(b.key));
}

/** The snapshot rows, or null (with a warning) when LoreKit can't be read or no record is credited yet. */
export async function readContributors(lore = createLoreKit()) {
  try {
    const rows = slimContributions((await lore.list()).values());
    if (rows.length > 0) return rows;
    console.warn('contributors: no built-in record carries a contributor:: tag yet; the demo keeps its fixture credits');
  } catch (err) {
    console.warn(`contributors: could not read LoreKit (${err.message}); the demo keeps its fixture credits`);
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
