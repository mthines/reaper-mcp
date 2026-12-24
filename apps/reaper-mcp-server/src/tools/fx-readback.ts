import { z } from 'zod/v4';
import { sendCommand } from '../bridge.js';

export interface ParamReading {
  value?: number;
  formatted?: string;
  unconfirmed?: boolean;
}

/** Number arguments one may leave out: null and "" mean left out, not 0 (which z.coerce makes of them) */
export function optionalNumber<T extends z.ZodType>(schema: T) {
  return z.preprocess((v) => (v === null || v === '' ? undefined : v), schema.optional()).optional();
}

/** The same for text */
export const optionalText = () => z.preprocess((v) => (v === null || v === '' ? undefined : v), z.string().optional()).optional();

/** Whether a reading is the value written, but for rounding */
export const isValue = (read: number, asked: number) => Math.abs(read - asked) <= 1e-4 * Math.max(1, Math.abs(asked));

interface LateParam extends ParamReading {
  trackIndex: number;
  fxIndex: number;
  paramIndex: number;
  /** The value written */
  asked?: number;
}

const WAITS_MS = [120, 400];

/**
 * Reads parameters again that had not moved right after a write: many plugins take a value with their next
 * audio block, so it shows a moment later. Calls `update` for each one that has moved, also when it is not at
 * the value written (clamped, snapped, or moved by automation): `asked` stays to tell. The others stay unconfirmed. Failures leave everything as it was.
 */
export async function readLateParams<T extends LateParam>(params: T[], update: (param: T, now: ParamReading) => void): Promise<void> {
  let late = params;
  for (const ms of WAITS_MS) {
    if (late.length === 0) return;
    await new Promise((resolve) => setTimeout(resolve, ms));
    const plugins = new Map<string, T[]>();
    for (const p of late) {
      const key = `${p.trackIndex}:${p.fxIndex}`;
      plugins.set(key, [...(plugins.get(key) ?? []), p]);
    }
    const still: T[] = [];
    for (const group of plugins.values()) {
      const { trackIndex, fxIndex } = group[0];
      const res = await sendCommand('get_fx_parameters', { trackIndex, fxIndex, paramIndices: group.map((p) => p.paramIndex).join(',') });
      const read = (res.success && (res.data as { parameters?: { index: number; value: number; formattedValue: string }[] } | undefined)?.parameters) || [];
      for (const p of group) {
        const now = read.find((r) => r.index === p.paramIndex);
        if (now && now.value !== p.value) update(p, { value: now.value, formatted: now.formattedValue, unconfirmed: undefined });
        else still.push(p);
      }
    }
    late = still;
  }
}
