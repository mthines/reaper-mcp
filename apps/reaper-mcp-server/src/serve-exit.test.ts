import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { once } from 'node:events';
import { mkdtempSync, realpathSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { ChildProcessWithoutNullStreams } from 'node:child_process';
import { requireBuild, runBuiltSuites, machine } from './cli-sandbox.js';

/** The built server over stdio, as an MCP client starts it. Needs the build, like cli-output.test.ts. */
describe.skipIf(!runBuiltSuites)('reaper-mcp serve, when its client goes away', () => {
  let sandbox: string;
  let server: ChildProcessWithoutNullStreams | undefined;

  beforeAll(() => {
    requireBuild();
    sandbox = realpathSync(mkdtempSync(join(tmpdir(), 'reaper-mcp-serve-')));
  });
  afterAll(async () => {
    if (server && server.exitCode === null && server.signalCode === null) {
      const gone = once(server, 'exit');
      server.kill('SIGKILL');
      await gone;
    }
    rmSync(sandbox, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  });

  it('answers the client, then exits when the client closes the connection', async () => {
    const child = machine(sandbox, 'serve').start('serve');
    server = child;
    let out = '';
    let err = '';
    child.stderr.on('data', (chunk) => { err += String(chunk); });
    const exited = once(child, 'exit');
    const answered = new Promise<void>((resolve) => {
      child.stdout.on('data', (chunk) => { out += String(chunk); if (out.includes('\n')) resolve(); });
    });
    child.stdin.write(`${JSON.stringify({
      jsonrpc: '2.0', id: 1, method: 'initialize',
      params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'test', version: '0' } },
    })}\n`);
    await Promise.race([answered, exited]);
    expect(JSON.parse(out.split('\n')[0])).toMatchObject({ id: 1, result: { serverInfo: {} } });
    expect(child.exitCode, 'still serving while the client is there').toBeNull();

    child.stdin.end();
    const [code] = await exited;
    expect(code).toBe(0);
    expect(err).toContain('The MCP client closed the connection');
  }, 60_000);
});
