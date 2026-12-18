/**
 * What the built-in knowledge tools do when LoreKit does not answer: the snapshot, the stale answer, the
 * 3 s give-up, the circuit breaker, and the failures that must stay errors. LoreKit is a stubbed fetch.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { registerKnowledgeTools, clearKnowledgeCache } from './knowledge.js';
import { loadSnapshot } from './builtin-knowledge-snapshot.js';

type Handler = (args: Record<string, unknown>) => Promise<{ content: { text: string }[]; isError?: boolean }>;

function captureTools() {
  const tools: Record<string, Handler> = {};
  registerKnowledgeTools({
    tool: (name: string, _d: string, _s: unknown, handler: Handler) => {
      tools[name] = handler;
    },
  } as unknown as McpServer);
  return tools;
}

function rpc(payload: unknown) {
  return new Response(JSON.stringify({ jsonrpc: '2.0', id: 1, result: { content: [{ type: 'text', text: JSON.stringify(payload) }] } }));
}

const KEY = 'plugins::cockos/3-band-eq';
const fetchMock = vi.fn();
const json = async (call: Promise<{ content: { text: string }[] }>) => JSON.parse((await call).content[0].text);

/** A fetch that never answers on its own and rejects when the caller aborts it. */
function hangingFetch(_url: unknown, init: { signal: AbortSignal }) {
  return new Promise((_resolve, reject) => {
    init.signal.addEventListener('abort', () => reject(new DOMException('aborted', 'AbortError')));
  });
}

describe('built-in knowledge when LoreKit does not answer', () => {
  let tools: Record<string, Handler>;

  beforeEach(async () => {
    await loadSnapshot(); // read from disk before any test fakes the clock
    clearKnowledgeCache();
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
    vi.stubEnv('REAPER_MCP_LOREKIT_TOKEN', 'lk_ro_test');
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    tools = captureTools();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it('serves the snapshot for get, list and search, and says so', async () => {
    fetchMock.mockResolvedValue(new Response('down', { status: 503 }));
    const snapshot = await loadSnapshot();

    const got = await json(tools['get_builtin_knowledge']({ key: KEY }));
    expect(got.source).toBe('snapshot');
    expect(got.as_of).toBe(snapshot.generatedAt);
    expect(got.record.value).toBe(snapshot.records.find((r) => r.key === KEY)?.value);

    const missing = await json(tools['get_builtin_knowledge']({ key: 'plugins::nobody/nothing' }));
    expect(missing.source).toBe('snapshot');
    expect(missing.record).toBeNull();
    expect(missing.note).toMatch(/UNKNOWN/);

    const listed = await json(tools['list_builtin_knowledge']({ kind: 'plugins', limit: 5 }));
    expect(listed.source).toBe('snapshot');
    expect(listed.entries).toHaveLength(5);
    expect(listed.entries.every((e: { key: string; preview: string }) => e.key.startsWith('plugins::') && e.preview)).toBe(true);

    const lessons = await json(tools['list_builtin_knowledge']({ kind: 'lessons' }));
    expect(lessons.entries.length).toBeGreaterThan(0);
    expect(lessons.entries.every((e: { key: string }) => e.key.startsWith('mixing-lessons::'))).toBe(true);

    const found = await json(tools['list_builtin_knowledge']({ query: '3-Band EQ', kind: 'plugins', limit: 3 }));
    expect(found.source).toBe('snapshot');
    expect(found.entries[0].key).toBe(KEY);
    expect(found.entries[0].value).toContain('3-Band');
  });

  it('serves the snapshot for a search without matching stop words or word fragments', async () => {
    fetchMock.mockResolvedValue(new Response('down', { status: 503 }));
    const onlyStopWords = await json(tools['list_builtin_knowledge']({ query: 'how do I a' }));
    expect(onlyStopWords.source).toBe('snapshot');
    expect(onlyStopWords.entries).toEqual([]);

    // "eq" starts words (EQ, eq-bands) but never counts as part of "sequence"
    const eq = await json(tools['list_builtin_knowledge']({ query: 'eq', kind: 'plugins', limit: 100 }));
    expect(eq.entries.length).toBeGreaterThan(0);
    for (const e of eq.entries) expect(`${e.key}\n${e.value}`.toLowerCase()).toMatch(/(^|[^a-z0-9])eq/);
    const all = await json(tools['list_builtin_knowledge']({ query: 'the', limit: 100 }));
    expect(all.entries).toEqual([]);
  });

  it('serves the earlier answer, labelled stale, before the snapshot', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    fetchMock.mockResolvedValueOnce(rpc({ value: '# live body', updated_at: 't1' }));
    const first = await json(tools['get_builtin_knowledge']({ key: KEY }));
    expect(first.record.value).toBe('# live body');
    expect(first.source).toBeUndefined();

    vi.setSystemTime(Date.now() + 11 * 60 * 1000); // past the 10 min cache
    fetchMock.mockResolvedValue(new Response('down', { status: 502 }));
    const stale = await json(tools['get_builtin_knowledge']({ key: KEY }));
    expect(stale.source).toBe('stale');
    expect(stale.record.value).toBe('# live body'); // the snapshot holds a different body
    expect(new Date(stale.as_of).getTime()).toBeLessThan(Date.now());

    // a request never answered before has nothing stale: the snapshot answers it
    const other = await json(tools['get_builtin_knowledge']({ key: 'plugins::cockos/3-band-joiner' }));
    expect(other.source).toBe('snapshot');
  });

  it('says a null from a stale answer is unknown, and a live null is not', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    fetchMock.mockResolvedValueOnce(rpc(null));
    const live = await json(tools['get_builtin_knowledge']({ key: 'plugins::nobody/nothing' }));
    expect(live.record).toBeNull();
    expect(live.note).toBeUndefined();

    vi.setSystemTime(Date.now() + 11 * 60 * 1000);
    fetchMock.mockResolvedValue(new Response('down', { status: 502 }));
    const stale = await json(tools['get_builtin_knowledge']({ key: 'plugins::nobody/nothing' }));
    expect(stale.source).toBe('stale');
    expect(stale.record).toBeNull();
    expect(stale.note).toMatch(/UNKNOWN/);
  });

  it('gives up on a hanging call after 3 s', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] });
    fetchMock.mockImplementation(hangingFetch);

    const pending = tools['get_builtin_knowledge']({ key: KEY });
    let settled = false;
    void pending.then(() => { settled = true; });

    await vi.advanceTimersByTimeAsync(2_900);
    expect(settled).toBe(false);
    await vi.advanceTimersByTimeAsync(200);
    const body = JSON.parse((await pending).content[0].text);
    expect(body.source).toBe('snapshot');
    expect(body.record.value).toContain('3-Band');
  });

  it('opens the breaker after 3 failures in a row, and one success closes it', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    fetchMock.mockResolvedValue(new Response('down', { status: 500 }));
    const keys = ['plugins::a/1', 'plugins::a/2', 'plugins::a/3', 'plugins::a/4'];

    for (const key of keys.slice(0, 3)) await tools['get_builtin_knowledge']({ key });
    expect(fetchMock).toHaveBeenCalledTimes(3);

    // open: no request leaves for 60 s, the answer is immediate
    const open = await json(tools['get_builtin_knowledge']({ key: keys[3] }));
    expect(open.source).toBe('snapshot');
    vi.setSystemTime(Date.now() + 59_000);
    await tools['get_builtin_knowledge']({ key: KEY });
    expect(fetchMock).toHaveBeenCalledTimes(3);

    // after the cooldown one live call is tried; its success closes the breaker
    vi.setSystemTime(Date.now() + 2_000);
    fetchMock.mockResolvedValueOnce(rpc({ value: '# back', updated_at: 't' }));
    const back = await json(tools['get_builtin_knowledge']({ key: KEY }));
    expect(back.record.value).toBe('# back');
    expect(fetchMock).toHaveBeenCalledTimes(4);

    // closed again: two failures do not reopen it (the count starts from zero)
    fetchMock.mockResolvedValue(new Response('down', { status: 500 }));
    await tools['get_builtin_knowledge']({ key: 'plugins::b/1' });
    await tools['get_builtin_knowledge']({ key: 'plugins::b/2' });
    await tools['get_builtin_knowledge']({ key: 'plugins::b/3' });
    expect(fetchMock).toHaveBeenCalledTimes(7);
  });

  it('counts reads that share one outage once: three parallel reads do not open the breaker', async () => {
    fetchMock.mockImplementation(async () => new Response('down', { status: 500 }));
    const answers = await Promise.all(['plugins::a/1', 'plugins::a/2', 'plugins::a/3'].map((key) => json(tools['get_builtin_knowledge']({ key }))));
    expect(answers.every((a) => a.source === 'snapshot')).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(3);

    // one counted failure only: LoreKit is still asked
    await tools['get_builtin_knowledge']({ key: 'plugins::a/4' });
    expect(fetchMock).toHaveBeenCalledTimes(4);
    await tools['get_builtin_knowledge']({ key: 'plugins::a/5' });
    expect(fetchMock).toHaveBeenCalledTimes(5);
    // the second sequential failure after the parallel one is the third counted: now it is open
    await tools['get_builtin_knowledge']({ key: 'plugins::a/6' });
    expect(fetchMock).toHaveBeenCalledTimes(5);
  });

  it('shares one request between parallel reads of the same record', async () => {
    fetchMock.mockImplementation(async () => rpc({ value: '# once', updated_at: 't' }));
    const answers = await Promise.all([1, 2, 3].map(() => json(tools['get_builtin_knowledge']({ key: KEY }))));
    expect(answers.map((a) => a.record.value)).toEqual(['# once', '# once', '# once']);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('a failed probe after the cooldown opens the breaker again', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    fetchMock.mockResolvedValue(new Response('down', { status: 500 }));
    for (const n of [1, 2, 3]) await tools['get_builtin_knowledge']({ key: `plugins::a/${n}` });
    vi.setSystemTime(Date.now() + 61_000);
    await tools['get_builtin_knowledge']({ key: 'plugins::a/4' }); // the probe, fails
    expect(fetchMock).toHaveBeenCalledTimes(4);
    await tools['get_builtin_knowledge']({ key: 'plugins::a/5' }); // open again
    expect(fetchMock).toHaveBeenCalledTimes(4);
  });

  describe('is still an error', () => {
    it('when LoreKit answers with an error', async () => {
      fetchMock.mockResolvedValue(new Response(JSON.stringify({ jsonrpc: '2.0', id: 1, result: { isError: true, content: [{ type: 'text', text: 'scope denied' }] } })));
      const res = await tools['list_builtin_knowledge']({});
      expect(res.isError).toBe(true);
      expect(res.content[0].text).toContain('scope denied');
    });

    it('for a JSON-RPC error, and it does not count toward the breaker', async () => {
      fetchMock.mockImplementation(async () => new Response(JSON.stringify({ jsonrpc: '2.0', id: 1, error: { message: 'bad params' } })));
      for (let i = 0; i < 5; i++) {
        const res = await tools['get_builtin_knowledge']({ key: `plugins::a/${i}` });
        expect(res.isError).toBe(true);
      }
      expect(fetchMock).toHaveBeenCalledTimes(5);
    });

    it('for a missing token, a token that is not read-only and a user:: key', async () => {
      vi.stubEnv('REAPER_MCP_LOREKIT_TOKEN', '');
      expect((await tools['list_builtin_knowledge']({})).isError).toBe(true);
      vi.stubEnv('REAPER_MCP_LOREKIT_TOKEN', 'lk_rw_oops');
      expect((await tools['get_builtin_knowledge']({ key: KEY })).isError).toBe(true);
      vi.stubEnv('REAPER_MCP_LOREKIT_TOKEN', 'lk_ro_test');
      expect((await tools['get_builtin_knowledge']({ key: 'user::plugins::a/b' })).isError).toBe(true);
      expect(fetchMock).not.toHaveBeenCalled();
    });
  });
});
