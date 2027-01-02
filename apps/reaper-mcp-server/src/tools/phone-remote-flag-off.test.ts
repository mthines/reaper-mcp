/**
 * The flag-off check for `phone-remote` on the server: as it ships, with no override, an agent cannot open the phone
 * remote. CI runs this file on its own in `atelier/flag-off/phone-remote` (.github/workflows/flag-off.yml).
 */
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { getFlagDefinition } from '@reaper-mcp/feature-flags';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../bridge.js', () => ({ sendCommand: vi.fn(async () => ({ success: false, error: 'asked REAPER' })) }));

import { sendCommand } from '../bridge.js';
import { registerPhoneRemoteTools } from './phone-remote.js';

// Once the default is on there is nothing to contain; the CI job sets FLAG_OFF_CHECK, so there it never skips
const shipsOn = getFlagDefinition('phone-remote')?.defaultVariant === 'on' && !process.env.FLAG_OFF_CHECK;

async function open() {
  let handler!: () => Promise<{ content: { text: string }[]; isError?: boolean }>;
  registerPhoneRemoteTools({ tool: (_n: string, _d: string, _s: unknown, h: typeof handler) => { handler = h; } } as unknown as McpServer);
  return handler();
}

let config: string;
beforeEach(() => {
  config = mkdtempSync(join(tmpdir(), 'flags-'));
  vi.stubEnv('XDG_CONFIG_HOME', config); // not this computer's own overrides
  vi.stubEnv('REAPER_MCP_FLAGS', '');
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
  rmSync(config, { recursive: true, force: true });
});

describe.skipIf(shipsOn)('open_phone_remote with the flag at its default', () => {
  it('asks REAPER for nothing and says how the person turns it on', async () => {
    const res = await open();
    expect(res.isError).toBe(true);
    expect(res.content[0].text).toContain('reaper-mcp flags set phone-remote on');
    expect(sendCommand).not.toHaveBeenCalled();
  });

  it('asks REAPER once the person turned it on', async () => {
    vi.stubEnv('REAPER_MCP_FLAGS', '{"phone-remote":"on"}');
    await open();
    expect(sendCommand).toHaveBeenCalledWith('open_phone_remote');
  });
});
