import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
// @ts-expect-error plain .mjs build script
import { decide } from './skip-deploy.mjs';

const root = join(__dirname, '../../..');
const SERVER = 'apps/reaper-mcp-server/package.json';

let repo: string;
let deployed: string;

// A git hook (pre-push runs these tests) exports GIT_DIR, which would point these commands at the real repository
for (const key of Object.keys(process.env)) if (key.startsWith('GIT_')) delete process.env[key];
const git = (...args: string[]) =>
  execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', '-c', 'commit.gpgsign=false', ...args], {
    cwd: repo,
    encoding: 'utf-8',
  }).trim();

/** Commits `files` and returns the new commit. */
function commit(files: Record<string, string>) {
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(repo, path)), { recursive: true });
    writeFileSync(join(repo, path), text);
  }
  git('add', '-A');
  git('commit', '-qm', 'change');
  return git('rev-parse', 'HEAD');
}

const version = (v: string) => JSON.stringify({ name: 'server', version: v });
const production = (previous = deployed) => ({ VERCEL_ENV: 'production', VERCEL_GIT_PREVIOUS_SHA: previous });
const builds = async (env: Record<string, string>, release: () => Promise<number> = async () => 404) =>
  (await decide({ env, cwd: repo, release })).build;

beforeEach(() => {
  repo = mkdtempSync(join(tmpdir(), 'skip-deploy-'));
  git('init', '-q');
  deployed = commit({ [SERVER]: version('1.0.0'), 'reaper/mcp_bridge.lua': 'one', 'apps/bridge-ui/src/main.tsx': 'one' });
});
afterEach(() => {
  vi.unstubAllGlobals();
  rmSync(repo, { recursive: true, force: true });
});

describe('release', () => {
  it('skips the version bump until its GitHub release exists, then builds the same commit', async () => {
    commit({ [SERVER]: version('1.0.1'), 'libs/protocol/package.json': version('1.0.1') });
    const asked: string[] = [];
    const status = (code: number) => async (v?: string) => (asked.push(String(v)), code);
    expect(await builds(production(), status(404))).toBe(false);
    expect(await builds(production(), status(200))).toBe(true);
    expect(asked).toEqual(['1.0.1', '1.0.1']);
  });

  it('still builds a skipped server change once it is released', async () => {
    commit({ 'reaper/mcp_bridge.lua': 'two' });
    commit({ [SERVER]: version('1.0.1') });
    expect(await builds(production(), async () => 200)).toBe(true);
  });

  it('skips a version that is tagged but not released', async () => {
    commit({ [SERVER]: version('1.0.1') });
    // GitHub answers 200 for a tag's release page, release or not
    vi.stubGlobal('fetch', async (url: string) => ({ status: url.includes('/releases/tag/') ? 200 : 404 }));
    expect((await decide({ env: production(), cwd: repo })).build).toBe(false);
  });
});

describe('paths', () => {
  it.each([
    'reaper/mcp_bridge.lua',
    'apps/reaper-mcp-server/src/tools/pitch.ts',
    'docs/PLUGINS.md',
    'CLAUDE.md',
    '.github/workflows/ci.yml',
  ])('skips %s', async (path) => {
    commit({ [path]: 'changed' });
    expect(await builds(production())).toBe(false);
  });

  it.each([
    'apps/bridge-ui/src/main.tsx',
    'apps/site-api/src/plugins.ts',
    'api/plugins.mjs',
    'docs/guides/install.md',
    'libs/collection-api/src/query.ts',
    'apps/reaper-mcp-server/src/tools/knowledge.ts',
    'apps/reaper-mcp-server/src/telemetry-consent.ts',
    'scripts/publish-plugin-contributions.mjs',
    'pnpm-lock.yaml',
    'vercel.json',
    'a-new-folder/README.md',
  ])('builds %s', async (path) => {
    commit({ [path]: 'changed' });
    expect(await builds(production())).toBe(true);
  });

  it('builds when a site change came before the last commit, or a site file moved away', async () => {
    commit({ 'apps/bridge-ui/src/main.tsx': 'two' });
    const second = commit({ 'reaper/mcp_bridge.lua': 'two' });
    expect(await builds(production())).toBe(true);
    git('mv', 'apps/bridge-ui/src/main.tsx', 'reaper/main.tsx');
    git('commit', '-qm', 'move');
    expect(await builds(production(second))).toBe(true);
  });
});

describe('doubt', () => {
  it('builds a preview, a first deployment, a redeploy and a commit the clone does not have', async () => {
    const head = commit({ 'reaper/mcp_bridge.lua': 'two' });
    expect(await builds(production())).toBe(false);
    expect(await builds({ VERCEL_ENV: 'preview', VERCEL_GIT_PREVIOUS_SHA: deployed })).toBe(true);
    expect(await builds({ VERCEL_GIT_PREVIOUS_SHA: deployed })).toBe(true);
    expect(await builds({ VERCEL_ENV: 'production' })).toBe(true);
    expect(await builds(production(head))).toBe(true);
    expect(await builds(production('0123456789012345678901234567890123456789'))).toBe(true);
  });

  it('builds when GitHub fails or answers anything but "no such release"', async () => {
    commit({ [SERVER]: version('1.0.1') });
    expect(await builds(production(), async () => 429)).toBe(true);
    expect(await builds(production(), () => Promise.reject(new Error('offline')))).toBe(true);
  });
});

describe('vercel', () => {
  it('runs the rule before each build: exit 0 skips, exit 1 builds', () => {
    const { ignoreCommand } = JSON.parse(readFileSync(join(root, 'vercel.json'), 'utf-8')) as { ignoreCommand: string };
    commit({ 'reaper/mcp_bridge.lua': 'two' });
    // Vercel runs it from the repository root; here the script sits in the real one and judges the scratch one
    const command = ignoreCommand.replace(/(\S+\.mjs)/, (path) => `'${join(root, path).replaceAll("'", "'\\''")}'`);
    const run = (env: Record<string, string>) =>
      spawnSync('sh', ['-c', command], { cwd: repo, env: { ...process.env, ...env } }).status;
    expect(run(production())).toBe(0);
    expect(run({ ...production(), VERCEL_ENV: 'preview' })).toBe(1);
  });
});
