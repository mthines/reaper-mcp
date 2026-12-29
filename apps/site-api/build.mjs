// Bundles the site's API into dist/apps/site-api, which api/*.mjs re-export for Vercel. The bundle leaves Vercel nothing to
// resolve: no workspace aliases, no TypeScript. The public LoreKit token and address come from the server's knowledge
// tool, the one place they are written down.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const root = fileURLToPath(new URL('../..', import.meta.url));
const lib = (name) => join(root, `libs/${name}/src/index.ts`);
const knowledge = readFileSync(join(root, 'apps/reaper-mcp-server/src/tools/knowledge.ts'), 'utf8');
const token = knowledge.match(/BUILTIN_LOREKIT_TOKEN = '(lk_ro_[A-Za-z0-9]+)'/)?.[1];
const api = knowledge.match(/LOREKIT_DEFAULT_URL = '(https:\/\/[^']+)\/mcp'/)?.[1];
if (!token || !api) throw new Error('site-api: could not read the LoreKit token/URL from tools/knowledge.ts');

await build({
  entryPoints: [join(root, 'apps/site-api/src/plugins.entry.ts')],
  outfile: join(root, 'dist/apps/site-api/plugins.mjs'),
  bundle: true,
  platform: 'node',
  target: 'node22',
  format: 'esm',
  alias: { '@reaper-mcp/collection-api': lib('collection-api'), '@reaper-mcp/plugin-records': lib('plugin-records') },
  define: { __LOREKIT_TOKEN__: JSON.stringify(token), __LOREKIT_API__: JSON.stringify(api) },
  banner: { js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);" },
});
