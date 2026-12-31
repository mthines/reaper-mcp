/**
 * XO's saved state (VST3): a 4-byte length, a version word, `COTT`, then `key\0value\0` pairs in key order,
 * then JUCE's private data. Read on XO 1.5.8 (2026-12-31). Strings are kept as latin1 so every byte survives a
 * round trip; `get` and `set` translate to and from UTF-8.
 */

const MAGIC = Buffer.from('COTT');
const TAIL = Buffer.from('\0\0\0\0\0\0\0\0JUCEPrivateData');

export interface XoState {
  get(key: string): string | undefined;
  set(key: string, value: string): void;
  /** The state with every edit applied and every other byte as it was. */
  build(): Uint8Array;
}

export function parseXoState(state: Uint8Array): { ok: true; value: XoState } | { ok: false; error: string } {
  const bytes = Buffer.from(state);
  const magicAt = bytes.indexOf(MAGIC);
  const start = magicAt + MAGIC.length;
  const end = bytes.indexOf(TAIL, start);
  if (magicAt < 0 || end < 0) return { ok: false, error: "This is not a state layout this XO extension knows (XO's saved state may have changed)" };

  const parts = bytes.subarray(start, end).toString('latin1').split('\0');
  if (parts[parts.length - 1] === '') parts.pop();
  if (parts.length % 2 !== 0) return { ok: false, error: 'XO state has a key without a value' };
  const pairs: [string, string][] = [];
  for (let i = 0; i < parts.length; i += 2) pairs.push([parts[i], parts[i + 1]]);

  const find = (key: string) => pairs.find(([k]) => k === key);
  return {
    ok: true,
    value: {
      get(key) {
        const hit = find(key);
        return hit && Buffer.from(hit[1], 'latin1').toString('utf8');
      },
      set(key, value) {
        const stored = Buffer.from(value, 'utf8').toString('latin1');
        const hit = find(key);
        if (hit) hit[1] = stored;
        else {
          const after = pairs.findIndex(([k]) => k > key);
          pairs.splice(after < 0 ? pairs.length : after, 0, [key, stored]);
        }
      },
      build() {
        const body = pairs.map(([k, v]) => `${k}\0${v}\0`).join('');
        return Buffer.concat([bytes.subarray(0, start), Buffer.from(body, 'latin1'), bytes.subarray(end)]);
      },
    },
  };
}
