import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { registerCategoryTools } from './categories.js';
import { registerKnowledgeTools, clearKnowledgeCache } from './knowledge.js';

type Handler = (args: Record<string, unknown>) => Promise<{ content: { text: string }[]; isError?: boolean }>;

function captureTools(register: (server: McpServer) => void) {
  const tools: Record<string, Handler> = {};
  register({
    tool: vi.fn((name: string, _desc: string, _schema: unknown, handler: Handler) => {
      tools[name] = handler;
    }),
  } as unknown as McpServer);
  return tools;
}

const body = (res: { content: { text: string }[] }) => JSON.parse(res.content[0].text);
const rpc = (payload: unknown) =>
  new Response(JSON.stringify({ jsonrpc: '2.0', id: 1, result: { content: [{ type: 'text', text: JSON.stringify(payload) }] } }));
const flag = (variant: 'on' | 'off') => vi.stubEnv('REAPER_MCP_FLAGS', JSON.stringify({ 'influence-styles': variant }));

const fetchMock = vi.fn();

beforeEach(() => {
  clearKnowledgeCache();
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
  vi.stubEnv('REAPER_MCP_LOREKIT_TOKEN', 'lk_ro_test');
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe('previewFeatures', () => {
  it('names the influence preview only while its flag is on', async () => {
    const tools = captureTools(registerCategoryTools);
    flag('off');
    const off = body(await tools['list_tool_categories']({}));
    expect(off).not.toHaveProperty('previewFeatures');

    flag('on');
    const on = body(await tools['list_tool_categories']({}));
    expect(on.previewFeatures).toEqual(['influence-styles']);
    expect(on.categories).toEqual(off.categories);
  });
});

describe('built-in influences', () => {
  const rows = [
    { key: 'plugins::a/b', tags: ['plugin-knowledge', 'layer::built-in'], preview: 'plugin' },
    { key: 'influences::metalcore/drums', tags: ['influence', 'layer::built-in'], preview: 'profile' },
    { key: 'user::influences::metalcore/drums', tags: ['influence', 'layer::user'], preview: 'mine' },
  ];

  it('are read by key and listed by kind with the flag off', async () => {
    flag('off');
    const tools = captureTools(registerKnowledgeTools);

    fetchMock.mockResolvedValue(rpc({ value: '# Metalcore drums', updated_at: '2026-12-30' }));
    const read = await tools['get_builtin_knowledge']({ key: 'influences::metalcore/drums' });
    expect(body(read).record).toEqual({ value: '# Metalcore drums', updated_at: '2026-12-30' });

    fetchMock.mockResolvedValue(rpc({ entries: rows }));
    const listed = body(await tools['list_builtin_knowledge']({ kind: 'influences' }));
    expect(listed.entries.map((e: { key: string }) => e.key)).toEqual(['influences::metalcore/drums']);
    expect(JSON.parse(fetchMock.mock.calls[1][1].body).params.arguments.tags).toEqual(['influence']);
  });

  it('stay out of the plugin and lesson listings, and out of the search limit', async () => {
    const tools = captureTools(registerKnowledgeTools);

    fetchMock.mockResolvedValue(rpc({ entries: rows }));
    const listed = body(await tools['list_builtin_knowledge']({}));
    expect(listed.entries.map((e: { key: string }) => e.key)).toEqual(['plugins::a/b']);

    fetchMock.mockResolvedValue(rpc({ entries: [rows[1], rows[0], { ...rows[0], key: 'plugins::c/d' }] }));
    const found = body(await tools['list_builtin_knowledge']({ query: 'drum', limit: 1 }));
    expect(found.entries.map((e: { key: string }) => e.key)).toEqual(['plugins::a/b']);
    expect(JSON.parse(fetchMock.mock.calls[1][1].body).params.arguments.limit).toBe(100);
  });

  it('never include a user record, whatever the key asks for', async () => {
    const tools = captureTools(registerKnowledgeTools);
    const read = await tools['get_builtin_knowledge']({ key: 'user::influences::metalcore/drums' });
    expect(read.isError).toBe(true);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
