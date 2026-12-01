import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createServer, startFlagWatch } from './server.js';
import { setHiddenTools, setVisibleCategories } from './tools/categories.js';

type Registered = Record<string, { handler: (a: unknown, e: unknown) => Promise<{ content: { text: string }[] }> }>;
const registered = (server: unknown): Registered => (server as { _registeredTools: Registered })._registeredTools;

/** What an agent connecting to the server is offered, with this machine's flags.json out of the picture. */
const FLAG = 'vocal-pitch-correction';
let dir: string;
const saved = { xdg: process.env['XDG_CONFIG_HOME'], flags: process.env['REAPER_MCP_FLAGS'] };

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'reaper-mcp-server-flags-'));
  process.env['XDG_CONFIG_HOME'] = dir;
  delete process.env['REAPER_MCP_FLAGS'];
});
afterEach(() => {
  rmSync(dir, { recursive: true, force: true });
  for (const [key, value] of [['XDG_CONFIG_HOME', saved.xdg], ['REAPER_MCP_FLAGS', saved.flags]] as const) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
  setVisibleCategories(null);
  setHiddenTools([]);
});

async function categoryTools(server: unknown): Promise<string[]> {
  const out = JSON.parse((await registered(server)['list_tool_categories'].handler({}, {})).content[0].text) as {
    categories: { tools: string[] }[];
  };
  return out.categories.flatMap((c) => c.tools);
}

describe('the vocal-pitch-correction flag, as an agent sees the server', () => {
  it('is off by default: the two released pitch tools are there, the pitch lane is not offered anywhere', async () => {
    const server = createServer();
    const names = Object.keys(registered(server));
    expect(names).toContain('detect_vocal_pitch');
    expect(names).toContain('correct_vocal_pitch');
    expect(names).not.toContain('create_pitch_lane');
    expect(await categoryTools(server)).not.toContain('create_pitch_lane');
  });

  it('offers the pitch lane, in its category too, once the owner forces the flag on', async () => {
    process.env['REAPER_MCP_FLAGS'] = JSON.stringify({ [FLAG]: 'on' });
    const server = createServer();
    expect(Object.keys(registered(server))).toContain('create_pitch_lane');
    expect(await categoryTools(server)).toContain('create_pitch_lane');
  });

  it('follows the override file `reaper-mcp flags set` writes at the next start', () => {
    mkdirSync(join(dir, 'reaper-mcp'));
    writeFileSync(join(dir, 'reaper-mcp', 'flags.json'), JSON.stringify({ [FLAG]: 'on' }));
    expect(Object.keys(registered(createServer()))).toContain('create_pitch_lane');
  });

  it('follows `reaper-mcp flags set` while running: the lane appears, is listed and annotated, then goes again', async () => {
    const server = createServer();
    const stop = startFlagWatch(server, 10);
    const file = join(dir, 'reaper-mcp', 'flags.json');
    const until = async (done: () => Promise<boolean> | boolean) => {
      for (let i = 0; i < 200 && !(await done()); i++) await new Promise((r) => setTimeout(r, 10));
    };
    try {
      expect(Object.keys(registered(server))).not.toContain('create_pitch_lane');

      mkdirSync(join(dir, 'reaper-mcp'), { recursive: true });
      writeFileSync(file, JSON.stringify({ [FLAG]: 'on' }));
      await until(() => 'create_pitch_lane' in registered(server));
      expect(Object.keys(registered(server))).toContain('create_pitch_lane');
      expect(await categoryTools(server)).toContain('create_pitch_lane');
      const lane = registered(server)['create_pitch_lane'] as unknown as { annotations?: unknown };
      expect(lane.annotations).toBeDefined();

      writeFileSync(file, JSON.stringify({ [FLAG]: 'off' }));
      await until(() => !('create_pitch_lane' in registered(server)));
      expect(Object.keys(registered(server))).not.toContain('create_pitch_lane');
      expect(await categoryTools(server)).not.toContain('create_pitch_lane');
    } finally {
      stop?.();
    }
  });
});
