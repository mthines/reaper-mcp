import type { LoreKitEntry } from '@reaper-mcp/plugin-records';
import { createPluginsApi, type PluginsApiOptions, type SharedCache } from './plugins.js';

// Test support: a LoreKit that serves rows a hundred at a time, and a shared cache, both of which can be made to fail.

export const TOKEN = 'lk_ro_secretToken';

export const row = (n: number, more: Partial<LoreKitEntry> & { category?: string; credit?: string } = {}): LoreKitEntry => {
  const id = String(n).padStart(3, '0');
  return {
    id: `row-${id}`,
    key: `plugins::acme/plug-${id}`,
    value: `# Plug ${id}\n\n**Vendor:** Acme\n\nNotes of ${id}: turn it down.`,
    updated_at: new Date(Date.UTC(2026, 0, 1) + n * 60_000).toISOString(),
    tags: ['plugin-knowledge', 'layer::built-in', `category::${more.category ?? (n % 2 ? 'eq' : 'reverb')}`, `fx::Plug ${id}`, `fx::VST3: Plug${id} (Acme)`, `preference::${n % 100}`, ...(more.credit ? [`contributor::${more.credit}`] : [])],
    ...(more.key ? { key: more.key } : {}),
  };
};
export const rows = (count: number) => Array.from({ length: count }, (_, n) => row(n));

export function memoryCache(): SharedCache & { items: Map<string, string> } {
  const items = new Map<string, string>();
  return {
    items,
    // Serialised, as the real one is
    get: async (key) => (items.has(key) ? JSON.parse(items.get(key) as string) : null),
    set: async (key, value) => void items.set(key, JSON.stringify(value)),
  };
}

export type Reply = (query: URLSearchParams) => Response | Promise<Response> | undefined;

export function setUp({ entries = rows(237), shared = memoryCache(), reply, ...options }: { entries?: LoreKitEntry[]; reply?: Reply } & Partial<PluginsApiOptions> = {}) {
  const world = { entries, reply, requests: [] as { query: URLSearchParams; auth: string | null }[], log: [] as string[], shared };
  const send = (async (input: string | URL | Request, init?: RequestInit) => {
    const query = new URL(String(input)).searchParams;
    world.requests.push({ query, auth: new Headers(init?.headers).get('Authorization') });
    const special = await world.reply?.(query);
    if (special) return special;
    const matching = world.entries.filter((e) => e.key.startsWith(query.get('key_prefix') ?? ''));
    const from = Number(query.get('cursor') ?? 0);
    const to = from + Number(query.get('limit'));
    return Response.json({ entries: matching.slice(from, to), hasMore: to < matching.length, nextCursor: to < matching.length ? String(to) : null });
  }) as typeof fetch;
  /** A function instance with nothing in memory */
  const instance = () => {
    const handle = createPluginsApi({ lorekit: { api: 'https://lorekit.test/v1', token: TOKEN, fetch: send }, log: (line) => world.log.push(line), ...options, shared: world.shared });
    return async (path: string, init?: RequestInit) => {
      const res = await handle(new Request(`https://site.test${path}`, init));
      const text = await res.text();
      return { status: res.status, headers: res.headers, text, body: text ? JSON.parse(text) : null };
    };
  };
  return Object.assign(world, { instance, get: instance() });
}
