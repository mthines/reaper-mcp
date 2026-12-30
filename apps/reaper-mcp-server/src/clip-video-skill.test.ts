import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { installClaudeAssets } from './claude-assets.js';
import { MCP_TOOL_NAMES } from './cli.js';

// The /clip-video skill is a prompt plus Python scripts that must travel together: these check what a user gets.
const ROOT = join(__dirname, '../../..');
const SKILL = join(ROOT, '.claude/skills/clip-video');
const temp = mkdtempSync(join(tmpdir(), 'clip-video-'));
afterAll(() => rmSync(temp, { recursive: true, force: true }));

const files = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.name === '__pycache__' ? [] : e.isDirectory() ? files(join(dir, e.name)) : [join(dir, e.name)],
  );
const shipped = files(SKILL).map((f) => relative(SKILL, f).replaceAll('\\', '/'));
const text = shipped.map((f) => readFileSync(join(SKILL, f), 'utf8')).join('\n');

describe('clip-video skill', () => {
  it('installs its scripts with the skill', () => {
    const pkg = join(temp, 'claude');
    cpSync(SKILL, join(pkg, 'skills/clip-video'), { recursive: true });
    installClaudeAssets(pkg, join(temp, 'home'), { include: ['skills'] });
    for (const f of ['SKILL.md', 'reference/job.md', 'scripts/clips.py', 'scripts/clipvideo/video.py']) {
      expect(existsSync(join(temp, 'home/skills/clip-video', f)), f).toBe(true);
    }
  });

  it('reaches the npm package without bytecode caches', () => {
    const project = JSON.parse(readFileSync(join(ROOT, 'apps/reaper-mcp-server/project.json'), 'utf8'));
    const assets = project.targets.build.options.assets as { input: string; ignore?: string[] }[];
    expect(assets.find((a) => a.input === '.claude/skills')?.ignore).toContain('**/__pycache__/**');

    // the release step also removes a cache that a local run left in a finished build
    const fake = join(temp, 'repo');
    const dist = join(fake, 'dist/apps/reaper-mcp-server');
    for (const [dir, name] of [
      [join(dist, 'reaper'), 'mcp_bridge.lua'], [join(dist, 'sidecar'), 'server.py'], [join(fake, 'dist/apps/bridge-ui'), 'mcp_bridge.html'],
      [dist, 'main.js'], [fake, 'LICENSE'], [join(dist, 'claude/skills/clip-video/scripts/clipvideo/__pycache__'), 'job.pyc'],
      [join(dist, 'claude/skills/clip-video/scripts'), 'clips.py'],
    ]) {
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, name), 'x');
    }
    writeFileSync(join(dist, 'package.json'), '{"name":"x","version":"0.0.0"}');
    cpSync(join(ROOT, 'README.md'), join(fake, 'README.md'));
    mkdirSync(join(fake, 'apps/reaper-mcp-server/src'), { recursive: true });
    for (const f of ['NPM_INSTALL.md', 'src/npm-readme.mjs']) cpSync(join(ROOT, 'apps/reaper-mcp-server', f), join(fake, 'apps/reaper-mcp-server', f));
    mkdirSync(join(fake, 'scripts'));
    cpSync(join(ROOT, 'scripts/prepare-npm-package.mjs'), join(fake, 'scripts/prepare-npm-package.mjs'));
    execFileSync(process.execPath, [join(fake, 'scripts/prepare-npm-package.mjs')], { stdio: 'pipe' });
    expect(existsSync(join(dist, 'claude/skills/clip-video/scripts/clips.py'))).toBe(true);
    expect(existsSync(join(dist, 'claude/skills/clip-video/scripts/clipvideo/__pycache__'))).toBe(false);
  });

  it('names only scripts, subcommands and tools that exist', () => {
    const skill = readFileSync(join(SKILL, 'SKILL.md'), 'utf8');
    for (const [, path] of skill.matchAll(/`((?:scripts|reference)\/[\w./-]+)`/g)) expect(shipped, path).toContain(path);
    const cli = readFileSync(join(SKILL, 'scripts/clips.py'), 'utf8');
    for (const [, sub] of skill.matchAll(/CLIPS (\w+)/g)) expect(cli, sub).toMatch(new RegExp(`"${sub}"`));
    const called = [...text.matchAll(/client\.call\("(\w+)"|_paged\(client, "(\w+)"|"tool": "(\w+)"/g)].map((m) => m[1] ?? m[2] ?? m[3]);
    expect(called.length).toBeGreaterThan(15);
    for (const tool of called) expect(MCP_TOOL_NAMES, tool).toContain(tool);
  });

  it('carries no path from one machine', () => {
    expect(text).not.toMatch(/\/Users\/|\/Volumes\/|\/home\/\w|C:\\Users/);
  });
});
