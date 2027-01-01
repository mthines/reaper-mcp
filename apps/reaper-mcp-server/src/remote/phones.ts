/** Who may use the phone remote: one-time pairing codes, and the phones that used one. */
import { createHash, randomBytes, randomInt, timingSafeEqual } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

/** No 0/O, 1/I/L: a code can be read off a screen and typed */
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const CODE_LENGTH = 8;
export const CODE_TTL_MS = 10 * 60_000;
/** Wrong tries a code survives; after that only a new code from the computer works */
const MAX_TRIES = 5;

const hash = (token: string) => createHash('sha256').update(token).digest('hex');

export type PairResult = { ok: true; token: string } | { ok: false; reason: 'wrong' | 'expired' | 'locked' };

export class Phones {
  /** Browsers share cookies between the ports of one computer, so each REAPER's remote names its own */
  readonly cookie: string;
  #hashes: string[];
  #code = '';
  #expires = 0;
  #tries = 0;

  /** @param file - Where the paired phones are kept (hashed, readable by the owner only). */
  constructor(private readonly file: string, private readonly now: () => number = Date.now) {
    this.cookie = `reaper_remote_${hash(file).slice(0, 12)}`;
    this.#hashes = readHashes(file);
    this.newCode();
  }

  /** The code to show on the computer, and when it stops working; null once it was used, expired or locked. */
  get code(): { code: string; expires: number } | null {
    return this.#code && this.#tries < MAX_TRIES && this.now() < this.#expires ? { code: this.#code, expires: this.#expires } : null;
  }

  get count(): number {
    return this.#hashes.length;
  }

  newCode(): void {
    this.#code = Array.from({ length: CODE_LENGTH }, () => ALPHABET[randomInt(ALPHABET.length)]).join('');
    this.#expires = this.now() + CODE_TTL_MS;
    this.#tries = 0;
  }

  pair(typed: string): PairResult {
    if (this.#tries >= MAX_TRIES) return { ok: false, reason: 'locked' };
    if (!this.#code || this.now() >= this.#expires) return { ok: false, reason: 'expired' };
    const code = typed.replace(/[\s-]/g, '').toUpperCase();
    if (!timingSafeEqual(Buffer.from(hash(code)), Buffer.from(hash(this.#code)))) {
      this.#tries += 1;
      return { ok: false, reason: this.#tries >= MAX_TRIES ? 'locked' : 'wrong' };
    }
    this.#code = '';
    const token = randomBytes(32).toString('base64url');
    this.#hashes.push(hash(token));
    writeFileSync(this.file, JSON.stringify(this.#hashes), { mode: 0o600 });
    return { ok: true, token };
  }

  knows(token: string | undefined): boolean {
    return token !== undefined && this.#hashes.includes(hash(token));
  }
}

function readHashes(file: string): string[] {
  try {
    const value: unknown = JSON.parse(readFileSync(file, 'utf8'));
    return Array.isArray(value) ? value.filter((h): h is string => typeof h === 'string') : [];
  } catch {
    return []; // no phone paired yet
  }
}
