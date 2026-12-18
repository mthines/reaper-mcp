/**
 * How a LoreKit outage shows in telemetry: status ERROR for a regression (timeout, network, 429, 5xx), none
 * for a refusal (4xx), the source / breaker / failure kind as closed values, and what the anonymous exporter
 * lets through. Observed through in-memory span exporters, with LoreKit a stubbed fetch.
 */
import { describe, it, expect, vi, beforeAll, beforeEach, afterEach } from 'vitest';
import { SpanStatusCode } from '@opentelemetry/api';
import { node, tracing } from '@opentelemetry/sdk-node';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { instrumentToolHandlers } from '../server.js';
import { AnonymizingSpanExporter } from '../telemetry-consent.js';
import { registerKnowledgeTools, clearKnowledgeCache } from './knowledge.js';
import { loadSnapshot } from './builtin-knowledge-snapshot.js';

const spans = new tracing.InMemorySpanExporter();
const anonymous = new tracing.InMemorySpanExporter();

type Handler = (args: Record<string, unknown>, extra: unknown) => Promise<{ content: { text: string }[]; isError?: boolean }>;

function tools(): Record<string, Handler> {
  const registered: Record<string, Handler> = {};
  const server = { tool: (...args: unknown[]) => { registered[args[0] as string] = args[args.length - 1] as Handler; } };
  instrumentToolHandlers(server as unknown as McpServer);
  registerKnowledgeTools(server as unknown as McpServer);
  return registered;
}

const fetchMock = vi.fn();
const lastSpan = () => spans.getFinishedSpans().at(-1)!;

describe('built-in knowledge telemetry', () => {
  let call: (key?: string) => Promise<unknown>;

  beforeAll(() => {
    new node.NodeTracerProvider({
      spanProcessors: [
        new tracing.SimpleSpanProcessor(spans),
        new tracing.SimpleSpanProcessor(new AnonymizingSpanExporter(anonymous)),
      ],
    }).register();
  });

  beforeEach(async () => {
    await loadSnapshot();
    spans.reset();
    anonymous.reset();
    clearKnowledgeCache();
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
    vi.stubEnv('REAPER_MCP_LOREKIT_TOKEN', 'lk_ro_test');
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const registered = tools();
    call = (key = 'plugins::cockos/3-band-eq') => registered['get_builtin_knowledge']({ key }, { requestId: 1 });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it.each([
    ['a 503', () => new Response('down', { status: 503 }), 'http_5xx'],
    ['a 429', () => new Response('slow down', { status: 429 }), 'rate_limited'],
    ['a body that is not JSON', () => new Response('<html>'), 'bad_response'],
  ])('marks %s as a regression', async (_name, response, failure) => {
    fetchMock.mockImplementation(async () => response());
    await call();
    const span = lastSpan();
    expect(span.status.code).toBe(SpanStatusCode.ERROR);
    expect(span.attributes).toMatchObject({
      'reaper.knowledge.source': 'snapshot',
      'reaper.knowledge.breaker': 'closed',
      'reaper.knowledge.failure': failure,
    });
  });

  it('marks a network failure as a regression', async () => {
    fetchMock.mockRejectedValue(new TypeError('fetch failed'));
    await call();
    expect(lastSpan().status.code).toBe(SpanStatusCode.ERROR);
    expect(lastSpan().attributes['reaper.knowledge.failure']).toBe('network');
  });

  it('marks a timeout as a regression', async () => {
    fetchMock.mockImplementation((_url: unknown, init: { signal: AbortSignal }) => new Promise((_resolve, reject) => {
      init.signal.addEventListener('abort', () => reject(new DOMException('aborted', 'AbortError')));
    }));
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    try {
      const pending = call();
      await vi.advanceTimersByTimeAsync(3_000);
      await pending;
    } finally {
      vi.useRealTimers();
    }
    expect(lastSpan().status.code).toBe(SpanStatusCode.ERROR);
    expect(lastSpan().attributes['reaper.knowledge.failure']).toBe('timeout');
  });

  it('leaves the status unset for a 4xx refusal, and a refusal never opens the breaker', async () => {
    fetchMock.mockImplementation(async () => new Response('no', { status: 401 }));
    for (let i = 0; i < 4; i++) await call(`plugins::a/${i}`);
    expect(lastSpan().status.code).toBe(SpanStatusCode.UNSET);
    expect(lastSpan().attributes).toMatchObject({ 'reaper.knowledge.failure': 'http_4xx', 'reaper.knowledge.breaker': 'closed' });
    expect(fetchMock).toHaveBeenCalledTimes(4);
  });

  it('reports the breaker as open while it skips LoreKit', async () => {
    fetchMock.mockImplementation(async () => new Response('down', { status: 500 }));
    for (let i = 0; i < 3; i++) await call(`plugins::a/${i}`);
    await call('plugins::a/3');
    expect(lastSpan().attributes).toMatchObject({
      'reaper.knowledge.failure': 'breaker_open',
      'reaper.knowledge.breaker': 'open',
      'reaper.knowledge.source': 'snapshot',
    });
    expect(lastSpan().status.code).toBe(SpanStatusCode.ERROR);
  });

  it('reports a healthy call as live then cache, with the status unset', async () => {
    fetchMock.mockImplementation(async () => new Response(JSON.stringify({ jsonrpc: '2.0', id: 1, result: { content: [{ type: 'text', text: '{"value":"x"}' }] } })));
    await call();
    expect(lastSpan().attributes['reaper.knowledge.source']).toBe('live');
    expect(lastSpan().attributes['reaper.knowledge.failure']).toBeUndefined();
    expect(lastSpan().status.code).toBe(SpanStatusCode.UNSET);
    await call();
    expect(lastSpan().attributes['reaper.knowledge.source']).toBe('cache');
  });

  it('sends the anonymous exporter the three closed values and the status, never the message', async () => {
    fetchMock.mockImplementation(async () => new Response('down', { status: 503 }));
    await call('plugins::fabfilter/pro-q-3');
    const [sent] = anonymous.getFinishedSpans();
    expect(sent.status).toEqual({ code: SpanStatusCode.ERROR });
    expect(sent.attributes).toMatchObject({
      'reaper.knowledge.source': 'snapshot',
      'reaper.knowledge.breaker': 'closed',
      'reaper.knowledge.failure': 'http_5xx',
    });
    expect(JSON.stringify(sent)).not.toContain('pro-q-3');
    expect(Object.keys(sent.attributes).filter((k) => k.startsWith('reaper.') || k.startsWith('gen_ai.')).sort()).toEqual([
      'gen_ai.operation.name',
      'gen_ai.tool.name',
      'reaper.knowledge.breaker',
      'reaper.knowledge.failure',
      'reaper.knowledge.source',
      'reaper.tool.category',
    ]);
  });
});
