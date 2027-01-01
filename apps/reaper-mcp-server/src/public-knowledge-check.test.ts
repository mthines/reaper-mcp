import { execFile } from 'node:child_process';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';

const SCRIPT = fileURLToPath(new URL('../../../scripts/check-public-knowledge.mjs', import.meta.url));

const builtIn = { key: 'plugins::vendor/eq', value: 'x', tags: ['plugin-knowledge', 'layer::built-in'] };
const note = { key: 'user::preferences::secret-name', value: 'private text', tags: ['layer::user'] };

type Page = { entries?: object[]; hasMore?: boolean; nextCursor?: string | null };

let server: Server | undefined;
afterEach(() => server?.close());

/** Run the check against a fake LoreKit that serves these pages, the cursor being the page number. */
async function check(active: Page[] | number, archived: Page[] = [{ entries: [] }]) {
  server = createServer((req, res) => {
    const url = new URL(req.url ?? '/', 'http://fake');
    // The check must list everything the token can read, never one scope
    if (url.searchParams.has('scope')) return void res.writeHead(400).end('{}');
    if (typeof active === 'number') {
      res.writeHead(active).end('{}');
      return;
    }
    const pages = url.searchParams.get('archived') === 'true' ? archived : active;
    const at = Number(url.searchParams.get('cursor') ?? 0);
    const page = pages[Math.min(at, pages.length - 1)];
    res.end(JSON.stringify({ nextCursor: page.hasMore ? String(at + 1) : null, ...page }));
  });
  await new Promise<void>((resolve) => server?.listen(0, '127.0.0.1', resolve));
  const { port } = server.address() as AddressInfo;
  return new Promise<{ code: number; output: string }>((resolve) => {
    const env = { ...process.env, LOREKIT_MCP_URL: `http://127.0.0.1:${port}/mcp` };
    execFile(process.execPath, [SCRIPT], { env }, (error, stdout, stderr) =>
      resolve({ code: error ? Number(error.code) : 0, output: stdout + stderr }),
    );
  });
}

describe('the check of what the public token can read', () => {
  it('passes when every record is built-in', async () => {
    const { code, output } = await check([{ entries: [builtIn] }], [{ entries: [builtIn] }]);
    expect(output).toContain('1 active and 1 archived records readable, all in the built-in layer');
    expect(code).toBe(0);
  });

  it('fails on a private record on a later page, without printing its key or text', async () => {
    const { code, output } = await check([{ entries: [builtIn], hasMore: true }, { entries: [note] }]);
    expect(code).toBe(1);
    expect(output).toContain('1 active and 0 archived records outside the built-in layer');
    expect(output).not.toContain('secret-name');
    expect(output).not.toContain('private text');
  });

  it('fails on a private record that was archived', async () => {
    const { code, output } = await check([{ entries: [builtIn] }], [{ entries: [note] }]);
    expect(code).toBe(1);
    expect(output).toContain('0 active and 1 archived records outside the built-in layer');
  });

  it('does not pass when it could not look: LoreKit answers with an error', async () => {
    const { code, output } = await check(500);
    expect(output).toContain('LoreKit answered 500');
    expect(code).not.toBe(0);
  });

  it('does not pass when it could not look: the token sees nothing', async () => {
    const { code, output } = await check([{ entries: [] }]);
    expect(output).toContain('nothing was checked');
    expect(code).not.toBe(0);
  });

  it('does not pass when it could not look: the pages never end', async () => {
    const { code, output } = await check([{ entries: [builtIn], hasMore: true }]);
    expect(output).toContain('raise MAX_PAGES');
    expect(code).not.toBe(0);
  });

  it.each<[string, Page]>([
    ['gave no cursor', { entries: [builtIn], hasMore: true, nextCursor: null }],
    ['without a list', {}],
  ])('does not pass when it could not look: %s', async (message, page) => {
    const { code, output } = await check([page]);
    expect(output).toContain(message);
    expect(code).not.toBe(0);
  });
});
