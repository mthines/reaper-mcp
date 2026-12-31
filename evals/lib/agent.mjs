// One headless agent run (Claude Code) against the checkout's build, in a throwaway HOME with its own
// skills, knowledge and local LoreKit store, so nothing of the person's setup or memory is read or written.

import { spawn } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { join } from 'node:path';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';

export const repoRoot = fileURLToPath(new URL('../..', import.meta.url));
export const serverMain = join(repoRoot, 'dist/apps/reaper-mcp-server/main.js');

/** The REAPER under test; the real HOME's, since the agent gets a throwaway one */
export function reaperResourcePath() {
  if (process.env.REAPER_RESOURCE_PATH) return process.env.REAPER_RESOURCE_PATH;
  const home = homedir();
  // The same per-OS folders as the server's bridge.ts
  if (process.platform === 'darwin') return join(home, 'Library/Application Support/REAPER');
  if (process.platform === 'win32') return join(process.env.APPDATA ?? join(home, 'AppData/Roaming'), 'REAPER');
  return join(home, '.config/REAPER');
}

export function serverEnv(home) {
  return {
    PATH: process.env.PATH,
    HOME: home,
    REAPER_RESOURCE_PATH: reaperResourcePath(),
    REAPER_MCP_TELEMETRY: '0',
    REAPER_MCP_PROFILE: 'music,knowledge',
  };
}

/**
 * @returns {{ ok, error, text, toolCalls: {name, input}[], costUsd, turns, store: string, cleanup() }}
 * `records` are LoreKit local-store folders to seed; the returned `store` holds what the run wrote.
 * `disallowedTools` are denied on top of the usual ones, for an arm that must not reach something.
 */
export async function runAgent({ prompt, records = [], model, web = false, timeoutMs = 600_000, disallowedTools = [] }) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) throw new Error('set ANTHROPIC_API_KEY');
  const home = mkdtempSync(join(tmpdir(), 'eval-home-'));
  const store = join(home, 'lorekit-store');
  const cwd = join(home, 'work');
  mkdirSync(cwd);
  mkdirSync(store);
  for (const dir of records) cpSync(dir, store, { recursive: true });
  for (const part of ['skills', 'knowledge', 'agents']) {
    cpSync(join(repoRoot, 'dist/apps/reaper-mcp-server/claude', part), join(home, '.claude', part), { recursive: true });
  }
  const config = join(home, 'mcp.json');
  writeFileSync(config, JSON.stringify({ mcpServers: {
    reaper: { command: process.execPath, args: [serverMain, 'serve'], env: serverEnv(home) },
    lorekit: { command: 'lorekit', args: ['mcp'], env: { PATH: process.env.PATH, HOME: home, LOREKIT_MODE: 'local', LOREKIT_STORE: store } },
  } }));

  // Files only from its own HOME: the checkout holds the fixtures and the other runs' results
  const allowed = ['mcp__reaper', 'mcp__lorekit', `Read(/${home}/**)`, 'Skill', 'ToolSearch', ...(web ? ['WebSearch', 'WebFetch'] : [])];
  const denied = [`Read(/${repoRoot}**)`, 'Bash', 'Write', 'Edit', 'Task', 'Agent', ...(web ? [] : ['WebSearch', 'WebFetch']), ...disallowedTools];
  const child = spawn('claude', [
    '-p', '--model', model, '--output-format', 'stream-json', '--verbose',
    '--mcp-config', config, '--strict-mcp-config', '--permission-mode', 'dontAsk',
    '--allowedTools', allowed.join(','), '--disallowedTools', denied.join(','),
  ], {
    cwd,
    env: { PATH: process.env.PATH, HOME: home, ANTHROPIC_API_KEY: apiKey, DISABLE_TELEMETRY: '1', CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: '1' },
    stdio: ['pipe', 'pipe', 'pipe'],
  });
  child.stdin.end(prompt);
  let stderr = '';
  child.stderr.on('data', (d) => { stderr = (stderr + d).slice(-4000); });
  const toolCalls = [];
  let result = null;
  createInterface({ input: child.stdout }).on('line', (line) => {
    let event;
    try { event = JSON.parse(line); } catch { return; }
    if (event.type === 'assistant') {
      for (const block of event.message.content) if (block.type === 'tool_use') toolCalls.push({ name: block.name, input: block.input });
    } else if (event.type === 'result') result = event;
  });
  const timer = setTimeout(() => child.kill('SIGKILL'), timeoutMs);
  const code = await new Promise((resolve) => child.on('close', resolve));
  clearTimeout(timer);
  const ok = code === 0 && result && !result.is_error;
  return {
    ok: Boolean(ok),
    error: ok ? null : `claude exited ${code}: ${result?.result ?? stderr}`,
    text: result?.result ?? '',
    toolCalls,
    costUsd: result?.total_cost_usd ?? 0,
    turns: result?.num_turns ?? 0,
    store,
    cleanup: () => rmSync(home, { recursive: true, force: true }),
  };
}
