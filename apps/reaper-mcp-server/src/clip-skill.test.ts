import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { installClaudeAssets } from './claude-assets.js';
import { MCP_TOOL_NAMES } from './cli.js';

// The /clip skill is a prompt plus Python scripts that must travel together: these check what a user gets.
const ROOT = join(__dirname, '../../..');
const SKILL = join(ROOT, '.claude/skills/clip');
const POINTER = join(ROOT, '.claude/skills/clip-video'); // the old name
const temp = mkdtempSync(join(tmpdir(), 'clip-'));
afterAll(() => rmSync(temp, { recursive: true, force: true }));

const files = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.name === '__pycache__' ? [] : e.isDirectory() ? files(join(dir, e.name)) : [join(dir, e.name)],
  );
const shipped = files(SKILL).map((f) => relative(SKILL, f).replaceAll('\\', '/'));
const text = shipped.map((f) => readFileSync(join(SKILL, f), 'utf8')).join('\n');

describe('clip skill', () => {
  it('installs its scripts with the skill', () => {
    const pkg = join(temp, 'claude');
    cpSync(SKILL, join(pkg, 'skills/clip'), { recursive: true });
    installClaudeAssets(pkg, join(temp, 'home'), { include: ['skills'] });
    for (const f of ['SKILL.md', 'reference/job.md', 'scripts/clips.py', 'scripts/clipvideo/video.py']) {
      expect(existsSync(join(temp, 'home/skills/clip', f)), f).toBe(true);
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
      [dist, 'main.js'], [fake, 'LICENSE'], [join(dist, 'claude/skills/clip/scripts/clipvideo/__pycache__'), 'job.pyc'],
      [join(dist, 'claude/skills/clip/scripts'), 'clips.py'],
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
    expect(existsSync(join(dist, 'claude/skills/clip/scripts/clips.py'))).toBe(true);
    expect(existsSync(join(dist, 'claude/skills/clip/scripts/clipvideo/__pycache__'))).toBe(false);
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

  it('keeps the old name as a pointer that replaces an unedited earlier install', () => {
    expect(files(POINTER).map((f) => relative(POINTER, f))).toEqual(['SKILL.md']);
    const pointer = readFileSync(join(POINTER, 'SKILL.md'), 'utf8');
    expect(pointer).toContain('/clip --video');
    expect(pointer).toContain('disable-model-invocation: true'); // it must not compete with /clip for requests

    const home = join(temp, 'upgrade-home');
    const before = join(temp, 'before');
    mkdirSync(join(before, 'skills/clip-video/scripts'), { recursive: true });
    writeFileSync(join(before, 'skills/clip-video/SKILL.md'), 'the old skill');
    writeFileSync(join(before, 'skills/clip-video/scripts/clips.py'), 'old script');
    installClaudeAssets(before, home, { include: ['skills'] });

    const after = join(temp, 'after');
    cpSync(POINTER, join(after, 'skills/clip-video'), { recursive: true });
    cpSync(SKILL, join(after, 'skills/clip'), { recursive: true });
    const result = installClaudeAssets(after, home, { include: ['skills'] });
    expect(readFileSync(join(home, 'skills/clip-video/SKILL.md'), 'utf8')).toBe(pointer);
    expect(existsSync(join(home, 'skills/clip/scripts/clips.py'))).toBe(true);
    expect(result.skipped).toEqual([]);
  });

  it('carries no path from one machine', () => {
    expect(text).not.toMatch(/\/Users\/|\/Volumes\/|\/home\/\w|C:\\Users/);
  });
});
