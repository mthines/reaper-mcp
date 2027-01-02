import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { randomUUID } from 'node:crypto';
import { addCommand, registeredServer, serverExists, type HarnessEnv, type Runner } from './harnesses.js';
import { connectLocalLoreKit, localServerSpec, parseLoreKitFlag } from './lorekit-local.js';

describe('local LoreKit memory', () => {
  let tmp: string;
  let installed: Set<string>;
  let env: HarnessEnv;
  const NODE = '/usr/bin/node';

  beforeEach(() => {
    tmp = join(tmpdir(), `reaper-mcp-lorekit-${randomUUID()}`);
    mkdirSync(tmp, { recursive: true });
    installed = new Set(['lorekit']);
    env = { home: tmp, hasBinary: (name) => installed.has(name) };
  });
  afterEach(() => rmSync(tmp, { recursive: true, force: true }));

  // A harness's own `mcp add` writes its config; this stands in for that, recording the line it was given
  const cliThatWrites = (seen: { bin: string; args: string[] }[]): Runner => (bin, args) => {
    seen.push({ bin, args });
    if (bin === 'codex') writeFileSync(join(tmp, 'config.toml'), '');
  };

  it('runs the lorekit command when it is installed, with notes pinned to one folder in the home directory', () => {
    const spec = localServerSpec(env);
    expect(spec).toEqual({
      name: 'lorekit',
      env: { LOREKIT_MODE: 'local', LOREKIT_STORE: join(tmp, '.lorekit') },
      command: { bin: 'lorekit', args: ['mcp'] },
    });
  });

  it('falls back to npx when lorekit is not on PATH', () => {
    installed.clear();
    expect(localServerSpec(env).command).toEqual({ bin: 'npx', args: ['-y', '@lorekit/cli', 'mcp'] });
  });

  it("registers it through each harness's own command with the environment and the server's command", () => {
    const spec = localServerSpec(env);
    const store = `LOREKIT_STORE=${join(tmp, '.lorekit')}`;
    // Claude Code reads every word after --env as a variable up to the next option, so the name can't come right after it
    expect(addCommand('claude', NODE, '/m/main.js', spec)?.args).toEqual(['mcp', 'add', '--env', 'LOREKIT_MODE=local', '--env', store, '--scope', 'user', 'lorekit', '--', 'lorekit', 'mcp']);
    expect(addCommand('codex', NODE, '/m/main.js', spec)?.args).toEqual(['mcp', 'add', 'lorekit', '--env', 'LOREKIT_MODE=local', '--env', store, '--', 'lorekit', 'mcp']);
    installed.clear();
    // Gemini CLI wants the command itself before the --
    expect(addCommand('gemini', NODE, '/m/main.js', localServerSpec(env))?.args).toEqual(['mcp', 'add', '--scope', 'user', '-e', 'LOREKIT_MODE=local', '-e', store, 'lorekit', 'npx', '--', '-y', '@lorekit/cli', 'mcp']);
    // the reaper server itself still starts this package
    expect(addCommand('claude', NODE, '/m/main.js')?.args.slice(-3)).toEqual([NODE, '/m/main.js', 'serve']);
  });

  it("writes Cursor's config with the command and environment, keeping the other servers", () => {
    mkdirSync(join(tmp, '.cursor'));
    writeFileSync(join(tmp, '.cursor', 'mcp.json'), JSON.stringify({ mcpServers: { reaper: { command: NODE, args: ['/m/main.js', 'serve'] } } }));
    expect(connectLocalLoreKit('cursor', NODE, '/m/main.js', env)).toEqual({ id: 'cursor', status: 'connected' });
    expect(registeredServer('cursor', env, 'lorekit')).toEqual({ command: 'lorekit', args: ['mcp'] });
    expect(registeredServer('cursor', env)?.command).toBe(NODE);
    expect(serverExists('cursor', env, 'lorekit')).toBe(true);
  });

  it('runs the harness command once and reports the line to type when it fails', () => {
    const seen: { bin: string; args: string[] }[] = [];
    expect(connectLocalLoreKit('claude', NODE, '/m/main.js', env, cliThatWrites(seen)).status).toBe('connected');
    expect(seen).toHaveLength(1);
    expect(seen[0].bin).toBe('claude');

    const failing: Runner = () => {
      throw Object.assign(new Error('spawn claude ENOENT'), { code: 'ENOENT' });
    };
    const r = connectLocalLoreKit('claude', NODE, '/m/main.js', env, failing);
    expect(r.status).toBe('failed');
    expect(r.manual).toMatch(/^claude mcp add --env LOREKIT_MODE=local .* --scope user lorekit -- lorekit mcp$/);
  });

  it('leaves an existing lorekit server alone, whatever its shape', () => {
    // the hosted one: a URL, no command
    writeFileSync(join(tmp, '.claude.json'), JSON.stringify({ mcpServers: { lorekit: { type: 'http', url: 'https://example.test/mcp', headers: { Authorization: 'Bearer x' } } } }));
    mkdirSync(join(tmp, '.codex'));
    writeFileSync(join(tmp, '.codex', 'config.toml'), '[mcp_servers.lorekit]\nurl = "https://example.test/mcp"\n');
    const seen: { bin: string; args: string[] }[] = [];
    expect(connectLocalLoreKit('claude', NODE, '/m/main.js', env, cliThatWrites(seen)).status).toBe('kept');
    expect(connectLocalLoreKit('codex', NODE, '/m/main.js', env, cliThatWrites(seen)).status).toBe('kept');
    expect(seen).toEqual([]);
  });

  it('gives antigravity underscore names from a release that has them, not the installed lorekit', () => {
    expect(localServerSpec(env, 'antigravity')).toEqual({
      name: 'lorekit',
      env: { LOREKIT_MODE: 'local', LOREKIT_STORE: join(tmp, '.lorekit'), LOREKIT_TOOL_NAMES: 'underscore' },
      command: { bin: 'npx', args: ['-y', '@lorekit/cli@^1.87.0', 'mcp'] },
    });
    const seen: { bin: string; args: string[] }[] = [];
    expect(connectLocalLoreKit('antigravity', NODE, '/m/main.js', env, cliThatWrites(seen)).status).toBe('connected');
    expect(seen[0].args).toContain('LOREKIT_TOOL_NAMES=underscore');
  });

  it('gives every other app what it had: the installed lorekit and dotted names', () => {
    for (const id of ['claude', 'codex', 'gemini', 'cursor'] as const) {
      expect(localServerSpec(env, id)).toEqual({ name: 'lorekit', env: { LOREKIT_MODE: 'local', LOREKIT_STORE: join(tmp, '.lorekit') }, command: { bin: 'lorekit', args: ['mcp'] } });
    }
  });

  it("leaves antigravity's own lorekit entry alone", () => {
    mkdirSync(join(tmp, '.gemini', 'config'), { recursive: true });
    writeFileSync(join(tmp, '.gemini', 'config', 'mcp_config.json'), JSON.stringify({ mcpServers: { lorekit: { command: 'node', args: ['proxy.mjs'] } } }));
    const seen: { bin: string; args: string[] }[] = [];
    expect(connectLocalLoreKit('antigravity', NODE, '/m/main.js', env, cliThatWrites(seen)).status).toBe('kept');
    expect(seen).toEqual([]);
  });

  it("does not mistake another server whose name starts with lorekit for it", () => {
    writeFileSync(join(tmp, '.claude.json'), JSON.stringify({ mcpServers: { 'lorekit-docs': { command: 'x' } } }));
    mkdirSync(join(tmp, '.codex'));
    writeFileSync(join(tmp, '.codex', 'config.toml'), '[mcp_servers.lorekit-docs]\ncommand = "x"\n');
    expect(serverExists('claude', env, 'lorekit')).toBe(false);
    expect(serverExists('codex', env, 'lorekit')).toBe(false);
  });

  describe('--lorekit', () => {
    it('reads local, with a space or an equals sign, and is null without the flag', () => {
      expect(parseLoreKitFlag(['init', '--lorekit', 'local'])).toBe('local');
      expect(parseLoreKitFlag(['init', '--lorekit=local', '--all'])).toBe('local');
      expect(parseLoreKitFlag(['init', '--all'])).toBeNull();
    });

    it('refuses any other value, naming it', () => {
      expect(() => parseLoreKitFlag(['init', '--lorekit', 'hosted'])).toThrow(/hosted/);
      expect(() => parseLoreKitFlag(['init', '--lorekit'])).toThrow(/none given/);
    });
  });
});
