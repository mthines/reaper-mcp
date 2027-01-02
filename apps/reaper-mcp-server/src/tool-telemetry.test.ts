import { afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { SpanKind, trace } from '@opentelemetry/api';
import { tracing } from '@opentelemetry/sdk-node';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { z } from 'zod/v4';
import { instrumentToolHandlers, instrumentUnknownToolCalls } from './server.js';
import { registerExtensionCategory } from './tools/categories.js';
import {
  SPAN_BURST,
  SPAN_REFILL_MS,
  ToolCallBudget,
  sanitizeClientInfo,
  setAnonymousUsageTelemetry,
  setMcpClient,
} from './tool-telemetry.js';

const exporter = new tracing.InMemorySpanExporter();

/** A real server with the telemetry wrappers, one core tool and one extension tool, and a connected client. */
async function connectedServer(clientInfo = { name: 'claude-code', version: '2.1.3' }) {
  const server = new McpServer({ name: 'test', version: '0' });
  instrumentToolHandlers(server);
  server.tool('list_tracks', 'core tool', {}, async () => ({ content: [{ type: 'text', text: '[]' }] }));
  server.tool('studio_publish_status', 'an extension tool', { x: z.string().optional() }, async () => ({
    content: [{ type: 'text', text: 'Error: nope' }],
    isError: true,
  }));
  registerExtensionCategory('studio', 'a local extension', ['studio_publish_status']);
  instrumentUnknownToolCalls(server);
  const client = new Client(clientInfo);
  const [a, b] = InMemoryTransport.createLinkedPair();
  await Promise.all([server.connect(a), client.connect(b)]);
  setMcpClient(server.server.getClientVersion());
  return client;
}

describe('tool call telemetry', () => {
  beforeAll(() => {
    trace.setGlobalTracerProvider(
      new tracing.BasicTracerProvider({ spanProcessors: [new tracing.SimpleSpanProcessor(exporter)] }),
    );
  });
  beforeEach(() => exporter.reset());
  afterEach(() => {
    setAnonymousUsageTelemetry(false);
    setMcpClient(undefined);
  });

  it('records a call to an unknown tool in one bounded form, never under the requested name', async () => {
    const client = await connectedServer();

    for (const name of ['no_such_tool_1', 'no_such_tool_2', 'no_such_tool_1']) {
      const res = await client.callTool({ name, arguments: {} });
      expect(res.isError).toBe(true);
    }

    const spans = exporter.getFinishedSpans();
    expect(spans.map((s) => s.name)).toEqual(['tools/call <unknown>', 'tools/call <unknown>', 'tools/call <unknown>']);
    expect(spans[0].kind).toBe(SpanKind.SERVER);
    expect(spans[0].attributes).toMatchObject({
      'error.type': 'unknown_tool',
      'gen_ai.tool.name': '<unknown>',
      'mcp.client.name': 'claude-code',
      'mcp.client.version': '2.1.3',
    });
    expect(JSON.stringify(spans.map((s) => [s.name, s.attributes]))).not.toContain('no_such_tool');
  });

  it('does not treat an inherited object property as a tool', async () => {
    const client = await connectedServer();

    await client.callTool({ name: 'toString', arguments: {} });

    expect(exporter.getFinishedSpans().map((s) => s.name)).toEqual(['tools/call <unknown>']);
  });

  it('still starts when the SDK keeps its request handlers somewhere else', () => {
    const server = new McpServer({ name: 'test', version: '0' });
    (server.server as unknown as { _requestHandlers: unknown })._requestHandlers = undefined;

    expect(() => instrumentUnknownToolCalls(server)).not.toThrow();
  });

  it('puts the client on a tool call span, and a registered tool is not counted as unknown', async () => {
    const client = await connectedServer({ name: 'cursor-vscode', version: '1.0.0' });

    await client.callTool({ name: 'list_tracks', arguments: {} });

    const [span] = exporter.getFinishedSpans();
    expect(span.name).toBe('tools/call list_tracks');
    expect(span.attributes).toMatchObject({ 'mcp.client.name': 'cursor-vscode', 'mcp.client.version': '1.0.0' });
  });

  it('names an extension tool by neither span name, tool name nor category in anonymous telemetry', async () => {
    setAnonymousUsageTelemetry(true);
    const client = await connectedServer();

    await client.callTool({ name: 'studio_publish_status', arguments: {} });
    await client.callTool({ name: 'list_tracks', arguments: {} });

    const [ext, core] = exporter.getFinishedSpans();
    expect(ext.name).toBe('tools/call <extension>');
    expect(ext.attributes).toMatchObject({ 'gen_ai.tool.name': '<extension>', 'reaper.tool.category': 'extension', 'error.type': 'tool_error' });
    expect(JSON.stringify([ext.name, ext.attributes])).not.toContain('studio');
    expect(core.name).toBe('tools/call list_tracks');
  });

  it('reports a throwing extension tool as error.type=exception, whatever class it threw', async () => {
    setAnonymousUsageTelemetry(true);
    const server = new McpServer({ name: 'test', version: '0' });
    instrumentToolHandlers(server);
    server.tool('studio_boom', 'x', {}, async () => {
      const err = new Error('boom');
      err.name = 'Mads-MacBook.local';
      throw err;
    });
    registerExtensionCategory('studio', 'a local extension', ['studio_boom']);
    const client = new Client({ name: 'zed', version: '1' });
    const [a, b] = InMemoryTransport.createLinkedPair();
    await Promise.all([server.connect(a), client.connect(b)]);

    await client.callTool({ name: 'studio_boom', arguments: {} });

    const [span] = exporter.getFinishedSpans();
    expect(span.attributes['error.type']).toBe('exception');
  });

  it('keeps the extension tool name when the person exports to their own backend', async () => {
    const client = await connectedServer();

    await client.callTool({ name: 'studio_publish_status', arguments: {} });

    expect(exporter.getFinishedSpans()[0].name).toBe('tools/call studio_publish_status');
  });
});

describe('sanitizeClientInfo', () => {
  it.each([
    [{ name: 'claude-code', version: '2.1.3' }, { name: 'claude-code', version: '2.1.3' }],
    [{ name: 'Cursor-VSCode', version: '1.0.0-beta.2' }, { name: 'cursor-vscode', version: '1.0.0-beta.2' }],
    [{ name: 'antigravity-client' }, { name: 'antigravity-client' }],
    // a name outside the known clients is `other`, whatever its shape: a host name, a user name, free text, a path
    [{ name: 'Mads-MacBook-Pro.local', version: '1' }, { name: 'other', version: '1' }],
    [{ name: 'mads.thines', version: '1' }, { name: 'other', version: '1' }],
    [{ name: 'Mads Thines laptop', version: '1' }, { name: 'other', version: '1' }],
    [{ name: 'me@example.com', version: '1' }, { name: 'other', version: '1' }],
    [{ name: '/Users/mads/app', version: '1' }, { name: 'other', version: '1' }],
    // an unusable version is left out; the name stays. A bare word is not a version.
    [{ name: 'zed', version: 'madsthines' }, { name: 'zed' }],
    [{ name: 'zed', version: '0.1+Mads-MacBook.lan' }, { name: 'zed' }],
    [{ name: 'zed', version: '1-mads.thines' }, { name: 'zed' }],
    [{ name: 'zed', version: 'v 1.2 (my machine)' }, { name: 'zed' }],
    [{ name: 'zed', version: '1'.repeat(33) }, { name: 'zed' }],
    [{ name: 'zed', version: 12 }, { name: 'zed' }],
  ])('%j → %j', (input, expected) => {
    expect(sanitizeClientInfo(input)).toEqual(expected);
  });

  it.each([[undefined], [{}], [{ name: '' }], [{ name: 42 }]])('records no client for %j', (input) => {
    expect(sanitizeClientInfo(input as never)).toBeUndefined();
  });
});

describe('ToolCallBudget', () => {
  const call = (b: ToolCallBudget, name = 'tools/call list_tracks', kind = SpanKind.SERVER) =>
    b.shouldSample(undefined as never, '', name, kind, {}, []).decision;

  it('lets an ordinary session through, then cuts a loop to one span per refill interval', () => {
    let now = 1_000_000;
    let dropped = 0;
    const budget = new ToolCallBudget(() => dropped++, () => now);

    // a client calling once a second for 2 hours
    let recorded = 0;
    for (let i = 0; i < 7200; i++) {
      if (call(budget) === tracing.SamplingDecision.RECORD_AND_SAMPLED) recorded++;
      now += 1000;
    }

    // the burst plus one span per refill interval over those two hours: 600 + 7200 s / 5 s = 2040 of 7200
    expect(recorded).toBeGreaterThanOrEqual(2030);
    expect(recorded).toBeLessThanOrEqual(2040);
    expect(dropped).toBe(7200 - recorded);
  });

  it('never declines a span that is not a tool call', () => {
    let now = 0;
    const budget = new ToolCallBudget(undefined, () => now);
    for (let i = 0; i < SPAN_BURST + 10; i++) call(budget);

    expect(call(budget)).toBe(tracing.SamplingDecision.NOT_RECORD);
    expect(call(budget, 'reaper-mcp startup', SpanKind.INTERNAL)).toBe(tracing.SamplingDecision.RECORD_AND_SAMPLED);
    expect(call(budget, 'mcp client connected', SpanKind.INTERNAL)).toBe(tracing.SamplingDecision.RECORD_AND_SAMPLED);
    now += SPAN_REFILL_MS;
    expect(call(budget)).toBe(tracing.SamplingDecision.RECORD_AND_SAMPLED);
  });
});
