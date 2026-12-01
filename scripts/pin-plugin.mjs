#!/usr/bin/env node
// Pin the Claude plugin (plugins/reaper-mcp) to one published @mthines/reaper-mcp release.
//   node scripts/pin-plugin.mjs 0.102.0   write the version into plugin.json, .mcp.json and the README commands
//   node scripts/pin-plugin.mjs --check   fail when the three disagree (plugin-bundle.test.ts runs the same check)
// Anthropic's directory refuses an unpinned npx launcher, holds every version that runs a pinned package for a
// reviewer, and the plugin's server must exist on npm: so pin by hand, after that release is published.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = join(dirname(fileURLToPath(import.meta.url)), '..', 'plugins', 'reaper-mcp');
const files = { manifest: join(dir, '.claude-plugin', 'plugin.json'), mcp: join(dir, '.mcp.json'), readme: join(dir, 'README.md') };
const SEMVER = /^\d+\.\d+\.\d+$/;

const manifest = JSON.parse(readFileSync(files.manifest, 'utf-8'));
const mcp = JSON.parse(readFileSync(files.mcp, 'utf-8'));
const pinned = mcp.mcpServers.reaper.args.find((a) => a.startsWith('@mthines/reaper-mcp@'))?.split('@').pop();
const readmeVersions = [...readFileSync(files.readme, 'utf-8').matchAll(/@mthines\/reaper-mcp@([^\s`]+)/g)].map((m) => m[1]);

const arg = process.argv[2];
if (arg === '--check') {
  const all = new Set([manifest.version, pinned, ...readmeVersions]);
  if (!SEMVER.test(pinned ?? '') || all.size !== 1) {
    console.error(`plugin versions disagree or are not exact: plugin.json ${manifest.version}, .mcp.json ${pinned}, README ${[...new Set(readmeVersions)].join(', ')}`);
    process.exit(1);
  }
  console.log(`plugin pinned to ${pinned}`);
} else if (arg && SEMVER.test(arg)) {
  manifest.version = arg;
  mcp.mcpServers.reaper.args = mcp.mcpServers.reaper.args.map((a) => (a.startsWith('@mthines/reaper-mcp@') ? `@mthines/reaper-mcp@${arg}` : a));
  writeFileSync(files.manifest, `${JSON.stringify(manifest, null, 2)}\n`);
  writeFileSync(files.mcp, `${JSON.stringify(mcp, null, 2)}\n`);
  writeFileSync(files.readme, readFileSync(files.readme, 'utf-8').replace(/@mthines\/reaper-mcp@[^\s`]+/g, `@mthines/reaper-mcp@${arg}`));
  console.log(`plugin pinned to ${arg}; run npm view @mthines/reaper-mcp@${arg} version to confirm it is published`);
} else {
  console.error('usage: node scripts/pin-plugin.mjs <x.y.z> | --check');
  process.exit(2);
}
