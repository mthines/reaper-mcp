// Vercel's ignoreCommand (vercel.json): exit 0 skips, exit 1 builds; whatever it cannot decide builds. A production deploy
// empties the CDN cache /api/plugins answers from. The release commit waits for its GitHub release: ci.yml's deploy hook
// then runs this again on the same commit. Runs before `pnpm install`: Node and git only.
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const RELEASES = 'https://github.com/mthines/reaper-mcp/releases/download';
const VERSION_FILE = 'apps/reaper-mcp-server/package.json';

// What the hosted build never reads. A path missing here builds, so a new folder is safe before it is listed.
const NOT_SITE = [
  '.agents/', '.amp/', '.claude/', '.github/', '.husky/',
  'apps/reaper-mcp-server/', 'docs/', 'extensions/', 'knowledge/', 'libs/extension-api/', 'libs/protocol/',
  'observability/', 'plugins/', 'reaper/',
];
// Inside those folders, what it does read (build-config.mjs, vite.config.ts, apps/site-api/build.mjs).
const SITE = ['docs/guides/', 'apps/reaper-mcp-server/src/tools/knowledge.ts', 'apps/reaper-mcp-server/src/telemetry-consent.ts'];

const changesSite = (path) =>
  SITE.some((p) => path.startsWith(p)) || !(NOT_SITE.some((p) => path.startsWith(p)) || /^[^/]+\.md$/.test(path));

/** The HTTP status of a file every release carries: 404 until it is published (the release page is 200 from the tag on). */
const releaseStatus = async (version) =>
  (await fetch(`${RELEASES}/v${version}/index.xml`, { method: 'HEAD', signal: AbortSignal.timeout(10_000) })).status;

/** Whether Vercel should build the checkout in `cwd`, and why. */
export async function decide({ env = process.env, cwd = process.cwd(), release = releaseStatus } = {}) {
  const build = (why) => ({ build: true, why });
  const skip = (why) => ({ build: false, why });
  if (env.VERCEL_ENV !== 'production') return build(`not production (VERCEL_ENV=${env.VERCEL_ENV ?? 'unset'})`);
  const deployed = env.VERCEL_GIT_PREVIOUS_SHA;
  if (!deployed) return build('no earlier deployment to compare with');
  const git = (...args) => execFileSync('git', args, { cwd, encoding: 'utf-8', stdio: ['ignore', 'pipe', 'pipe'] });
  try {
    if (git('rev-parse', 'HEAD').trim() === deployed) return build('a redeploy of the deployed commit');
    const changed = git('diff', '--name-only', '--no-renames', '-z', deployed, 'HEAD').split('\0').filter(Boolean);
    const site = changed.find(changesSite);
    if (site) return build(`${site} changed`);
    const versionAt = (ref) => JSON.parse(git('show', `${ref}:${VERSION_FILE}`)).version;
    const version = versionAt('HEAD');
    if (version === versionAt(deployed)) return skip('nothing the site is built from changed');
    const status = await release(version);
    return status === 404
      ? skip(`v${version} is not released yet; the release redeploys the site`)
      : build(`v${version} on GitHub: HTTP ${status}`);
  } catch (err) {
    return build(`could not tell (${String(err.message).split('\n')[0]})`);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { build, why } = await decide();
  console.log(`${build ? 'Building' : 'Skipping'} the site: ${why}`);
  process.exit(build ? 1 : 0);
}
