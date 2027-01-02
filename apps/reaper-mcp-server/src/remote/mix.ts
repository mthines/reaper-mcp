/** The mix a phone plays: rendered once by REAPER, compressed for mobile data, kept until the song changes. */
import { execFile } from 'node:child_process';
import { copyFile, mkdir, rm, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { promisify } from 'node:util';
import type { Bridge } from './server.js';

const run = promisify(execFile);

/** REAPER answers nothing while it renders; a long song with heavy plugins takes minutes */
const RENDER_TIMEOUT_MS = 30 * 60_000;

export interface MixFile { id: string; path: string; type: string; bytes: number; changes: string; length: number }
export type MixStatus =
  | { state: 'none' | 'rendering' }
  | { state: 'failed'; error: string }
  | { state: 'ready'; id: string; changes: string; length: number; bytes: number };

/** `changes` is "<project>:<change count>" (mcp_navigator_lib.lua) */
const projectOf = (changes: string): string => changes.slice(0, changes.lastIndexOf(':'));

/** Writes `wav` as compressed audio next to `base`; answers the file it made. */
export type Encode = (wav: string, base: string) => Promise<{ path: string; type: string }>;

/** AAC with what the computer has: afconvert ships with macOS, ffmpeg elsewhere. Without either the WAV itself is served. */
export const encodeAac: Encode = async (wav, base) => {
  const m4a = `${base}.m4a`;
  for (const [tool, args] of [
    ['afconvert', ['-f', 'm4af', '-d', 'aac', '-b', '192000', wav, m4a]],
    ['ffmpeg', ['-y', '-loglevel', 'error', '-i', wav, '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', m4a]],
  ] as const) {
    try {
      await run(tool, [...args]);
      return { path: m4a, type: 'audio/mp4' };
    } catch {
      // not installed, or it refused this file: try the next one
    }
  }
  const copy = `${base}.wav`; // the render cache deletes its own file when it likes
  await copyFile(wav, copy);
  return { path: copy, type: 'audio/wav' };
};

export class Mix {
  #file: MixFile | null = null;
  #error: string | null = null;
  /** The project the last render was for, as `changes` names it */
  #tried: string | null = null;
  #running: Promise<void> | null = null;
  #made = 0;

  constructor(private readonly bridge: Bridge, private readonly dir: string, private readonly encode: Encode = encodeAac) {}

  status(): MixStatus {
    if (this.#running) return { state: 'rendering' };
    if (this.#error) return { state: 'failed', error: this.#error };
    if (!this.#file) return { state: 'none' };
    const { id, changes, length, bytes } = this.#file;
    return { state: 'ready', id, changes, length, bytes };
  }

  file(id: string): MixFile | null {
    return this.#file?.id === id ? this.#file : null;
  }

  /** The phone changed the song itself (a loop range, a marker): the audio is still the song's. */
  follow(before: string, after: string): void {
    if (this.#file?.changes === before) this.#file.changes = after;
  }

  /** The project that is open now: a failed render of another one is not its problem. */
  opened(changes: string): void {
    this.#tried ??= projectOf(changes); // REAPER did not say which one it was
    if (this.#tried !== projectOf(changes)) this.#error = null;
  }

  /** Starts a render unless one runs or the song is the one already rendered. Returns at once: poll status(). */
  async prepare(): Promise<void> {
    if (this.#running) return;
    // Set before the first await, so a second request in the same moment joins this one
    this.#running = this.#render().then(
      () => { this.#error = null; },
      (err: unknown) => {
        if (!(err instanceof MixError)) console.error('[reaper-mcp remote] The mix could not be prepared:', err);
        this.#error = err instanceof MixError ? err.message : 'The mix could not be prepared.';
      },
    ).finally(() => { this.#running = null; });
  }

  /** Resolves when no render runs (tests, shutdown) */
  async settled(): Promise<void> {
    await this.#running;
  }

  async #render(): Promise<void> {
    this.#tried = null;
    const before = await this.#ask<{ changes: string }>('_navigator_state');
    this.#tried = projectOf(before.changes);
    if (this.#file && this.#file.changes === before.changes) return;
    const { wavPath, changes, length } = await this.#ask<{ wavPath: string; changes: string; length: number }>('_navigator_render', {}, RENDER_TIMEOUT_MS);
    this.#tried = projectOf(changes); // the tab can change in between
    if (!(length > 0)) throw new MixError('The project is empty, so there is nothing to play.');
    await mkdir(this.dir, { recursive: true, mode: 0o700 });
    const id = `${Date.now().toString(36)}-${++this.#made}`;
    const out = await this.encode(wavPath, join(this.dir, id));
    const old = this.#file;
    this.#file = { id, ...out, bytes: (await stat(out.path)).size, changes, length };
    if (old) await rm(old.path, { force: true });
  }

  async #ask<T>(type: string, params?: Record<string, unknown>, timeoutMs?: number): Promise<T> {
    const res = await this.bridge(type, params, timeoutMs);
    if (!res.success) {
      throw new MixError(res.unreachable ? 'REAPER did not answer. Check that it is open on the computer.' : 'REAPER could not render the mix. Look at REAPER on the computer for a message.');
    }
    return res.data as T;
  }
}

/** A failure whose text is written for the person holding the phone */
class MixError extends Error {}
