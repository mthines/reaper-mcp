/** open_phone_remote against a bridge that behaves as mcp_remote_lib.lua does: the address and the code come later. */
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../bridge.js', () => ({ sendCommand: vi.fn() }));

import { sendCommand } from '../bridge.js';
import { registerPhoneRemoteTools } from './phone-remote.js';

type Result = { content: { text: string }[]; isError?: boolean };
const MINUTE = 60_000;
const URLS = [{ url: 'http://192.168.1.5:8097/phone', kind: 'network' }, { url: 'http://100.70.1.2:8097/phone', kind: 'tailscale' }];

/** Calls the tool; the bridge gives one answer after the other and repeats the last */
async function open(...answers: object[]): Promise<Result> {
  const queue = [...answers];
  vi.mocked(sendCommand).mockImplementation(async () => ({ id: 'x', timestamp: 0, success: true, data: queue.length > 1 ? queue.shift() : queue[0] }));
  let handler!: () => Promise<Result>;
  registerPhoneRemoteTools({ tool: (_n: string, _d: string, _s: unknown, h: typeof handler) => { handler = h; } } as unknown as McpServer);
  const result = handler();
  await vi.advanceTimersByTimeAsync(30_000);
  return result;
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubEnv('REAPER_MCP_FLAGS', '{"phone-remote":"on"}');
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

describe('the agent opens the phone remote', () => {
  it('waits until it runs and links every network with the code', async () => {
    const codeExpires = Date.now() + 10 * MINUTE;
    const res = await open({ on: true, running: false }, { on: true, running: false }, { on: true, running: true, urls: URLS, code: 'ABCD2345', codeExpires, phones: 1 });
    expect(res.isError).toBeUndefined();
    expect(JSON.parse(res.content[0].text)).toMatchObject({
      links: [{ link: 'http://192.168.1.5:8097/phone#code=ABCD2345' }, { link: 'http://100.70.1.2:8097/phone#code=ABCD2345' }],
      code: 'ABCD2345', codeWorksForMinutes: 9, pairedPhones: 1,
    });
  });

  it('never hands out a code that is used or about to run out, but the one that replaces it', async () => {
    const running = { on: true, running: true, urls: URLS, phones: 1 };
    const res = await open({ ...running, code: 'OLDCODE2', codeExpires: Date.now() + MINUTE / 2 }, running, { ...running, code: 'NEWCODE2', codeExpires: Date.now() + 10 * MINUTE });
    expect(JSON.parse(res.content[0].text).code).toBe('NEWCODE2');
  });

  it.each([
    ['could not start', { on: true, running: false, error: 'Other programs use all of its ports.' }, 'Other programs use all of its ports.'],
    ['was turned off meanwhile', { on: false }, 'turned off'],
    ['stays silent', { on: true, running: false }, 'Call this again'],
  ])('says so when it %s', async (_what, answer, message) => {
    const res = await open({ on: true, running: false }, answer);
    expect(res.isError).toBe(true);
    expect(res.content[0].text).toContain(message);
  });

  it('says which link belongs on the phone’s home screen', async () => {
    const urls = [{ url: 'http://Studio-Mac.local:8097/phone', kind: 'name' }, ...URLS];
    const res = await open({ on: true, running: true, urls, code: 'ABCD2345', codeExpires: Date.now() + 10 * MINUTE });
    const { links } = JSON.parse(res.content[0].text) as { links: { link: string; needs: string }[] };
    expect(links[0]).toEqual({ link: 'http://Studio-Mac.local:8097/phone#code=ABCD2345', needs: expect.stringMatching(/same Wi-Fi.*home screen/) });
    expect(links.filter((l) => l.needs.includes('home screen'))).toHaveLength(1);
  });

  it('warns when no phone can reach the computer', async () => {
    const res = await open({ on: true, running: true, urls: [], code: 'ABCD2345', codeExpires: Date.now() + 10 * MINUTE });
    expect(JSON.parse(res.content[0].text)).toMatchObject({ links: [], warning: expect.stringContaining('no network') });
  });
});
