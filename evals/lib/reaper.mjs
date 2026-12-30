// The runner's own MCP connection to the checkout's server, to set the project up and read results back.

import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { serverEnv, serverMain } from './agent.mjs';

export async function connectReaper() {
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [serverMain, 'serve'],
    env: { ...serverEnv(mkdtempSync(join(tmpdir(), 'eval-runner-'))), REAPER_MCP_PROFILE: 'full' },
    stderr: 'ignore',
  });
  const client = new Client({ name: 'evals', version: '1' });
  await client.connect(transport);
  return {
    /** Call a tool and return its JSON result; a tool error throws */
    async call(name, args = {}) {
      const res = await client.callTool({ name, arguments: args });
      const text = res.content?.[0]?.text ?? '';
      if (res.isError) throw new Error(`${name}: ${text}`);
      try { return JSON.parse(text); } catch { return text; }
    },
    close: () => client.close(),
  };
}
