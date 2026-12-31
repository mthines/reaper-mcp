/** A made-up XO state and sample index in XO's real layout, and the extension API with REAPER replaced. */
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { z } from 'zod/v4';
import type { ExtensionApi, ExtensionModule, FxState, ToolResult } from '@reaper-mcp/extension-api';

export interface Row {
  id: string;
  name: string;
  category: string;
  lengthMs: number;
  x: number;
  y: number;
  brightness?: number;
  product?: string;
  /** A user sample's folder; its file is created unless `missing`. */
  folder?: string;
  missing?: boolean;
  unsupported?: string;
}

/** A sample index like XO's; returns the database path and each row's full sample path. */
export function makeLibrary(dir: string, rows: Row[]) {
  const db = join(dir, 'sample.db');
  const paths: Record<string, string> = {};
  const q = (v: string) => `'${v.replace(/'/g, "''")}'`;
  const inserts = rows.map((r) => {
    const path = r.folder !== undefined ? join(dir, `${r.folder}-${r.name}`) : r.name;
    if (r.folder !== undefined && !r.missing) writeFileSync(path, 'x');
    paths[r.id] = path;
    const product = r.folder !== undefined ? 'NULL' : q(r.product ?? 'XOCP0001');
    return `INSERT INTO samples VALUES (${q(path)}, ${q(r.name)}, ${q(r.id)}, ${q(r.category)}, ${r.lengthMs}, ${r.brightness ?? 0.5}, ${product}, ${r.x}, ${r.y}, ${q(r.unsupported ?? '')});`;
  });
  execFileSync('sqlite3', [db], {
    input: `CREATE TABLE samples (path TEXT PRIMARY KEY, filename TEXT, file_hash TEXT, category TEXT, lengthMs REAL, centroid REAL, product TEXT, coord_x REAL, coord_y REAL, unsupported TEXT);\n${inserts.join('\n')}`,
  });
  return { db, paths };
}

/** XO's state bytes: length and version words, `COTT`, sorted key/value pairs, JUCE's private data. */
export function makeState(values: Record<string, string>): Uint8Array {
  const body = Object.keys(values)
    .sort()
    .map((k) => `${k}\0${values[k]}\0`)
    .join('');
  return Buffer.concat([
    Buffer.from([9, 9, 0, 0, 1, 0, 0, 0]),
    Buffer.from(`COTT${body}`, 'utf8'),
    Buffer.from('\0\0\0\0\0\0\0\0JUCEPrivateData\0\x01\x01Bypass\0\x1d\0\0\0JUCEPrivateData\0\0\0\0', 'latin1'),
  ]);
}

/** The state keys for a sample on a pad, with a trimmed start as a user would leave it. */
export function padKeys(pad: number, path: string, id: string, product: string, x: number, y: number, trimStart = '0.25') {
  const slot = `SLOT0${pad}`;
  return {
    [`GUI_SpiralObj_${slot}_sampleSelected`]: path,
    [`GUI_SpiralObj_${slot}_sampleSelectedHash`]: id,
    [`GUI_SpiralObj_${slot}_sampleSelected_ProductId`]: product,
    [`GUI_SpiralObj_${slot}_sampleSelected_SpaceCoordX`]: String(x),
    [`GUI_SpiralObj_${slot}_sampleSelected_SpaceCoordY`]: String(y),
    [`GUI_Sampler_${slot}_TrimStart`]: trimStart,
    [`GUI_Sampler_${slot}_TrimEnd`]: '1',
    [`GUI_Sampler_${slot}_Volume`]: '0.7',
  };
}

export interface FakeFx {
  name: string;
  state: Uint8Array;
}

export function fakeApi(fx: FakeFx[]) {
  const tools: Record<string, (raw: Record<string, unknown>) => Promise<ToolResult>> = {};
  const text = (t: string, isError = false): ToolResult => ({ content: [{ type: 'text', text: t }], ...(isError && { isError }) });
  let writes = 0;
  const api = {
    z,
    describeCategory: () => undefined,
    tool: (name: string, _d: string, shape: Record<string, z.ZodType>, handler: (a: never) => Promise<ToolResult>) => {
      tools[name] = async (raw) => handler(z.object(shape).parse(raw) as never);
    },
    bridge: async () => ({ success: true, data: { fxList: fx.map((f, index) => ({ index, name: f.name })) } }),
    fxState: {
      get: async ({ fxIndex }: { fxIndex: number }) => {
        const hit = fx[fxIndex];
        if (!hit) return { ok: false as const, error: `FX ${fxIndex} not found` };
        const value: FxState = { name: hit.name, format: 'vst3', header: new Uint8Array(172), state: hit.state };
        return { ok: true as const, value };
      },
      set: async ({ fxIndex }: { fxIndex: number }, state: Uint8Array) => {
        fx[fxIndex].state = state;
        writes++;
        return { ok: true as const, value: { name: fx[fxIndex].name } };
      },
    },
    json: (data: unknown) => text(JSON.stringify(data)),
    error: (message: string) => text(message, true),
  } as unknown as ExtensionApi;

  return {
    writes: () => writes,
    load: (extension: ExtensionModule) => extension.register(api),
    async call<T = Record<string, unknown>>(tool: string, args: Record<string, unknown>): Promise<T & { error?: string }> {
      const res = await tools[tool](args);
      const body = res.content[0].text;
      return (res.isError ? { error: body } : JSON.parse(body)) as T & { error?: string };
    },
  };
}
