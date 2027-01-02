import { UNREACHABLE } from '../../lib/fetch-text.js';

/** The calls this page makes to the phone's server (apps/reaper-mcp-server/src/remote/server.ts). */

/** An open project of REAPER's; name is its file name, empty before its first save */
export interface Project { id: string; name: string; instance?: string }

export const projectKey = (id: string, instance?: string) => instance ? `${instance}:${id}` : id;
export const target = (instance?: string) => instance ? `?instance=${encodeURIComponent(instance)}` : '';

export interface Transport {
  /** "<active project's id>:<change count>"; another value is another song, or the song changed */
  changes: string;
  projects: Project[];
  playing: boolean;
  paused: boolean;
  recording: boolean;
  position: number;
  repeat: boolean;
  loopStart?: number;
  loopEnd?: number;
}

export interface ReadyMix { state: 'ready'; id: string; changes: string; length: number; bytes: number }
export type Mix = { state: 'none' | 'rendering' } | { state: 'failed'; error: string } | ReadyMix;

/** transport is null while REAPER renders: it answers nothing then */
export interface RemoteState { transport: Transport | null; mix: Mix; instance?: string }

/** The state plus what a render hides: the last transport REAPER gave, and the mix that can still be played */
export interface KnownState extends RemoteState { lastTransport: Transport | null; audio: ReadyMix | null }

export type Command =
  | { action: 'play'; position?: number }
  | { action: 'pause' }
  | { action: 'seek'; position: number }
  | { action: 'repeat'; on: boolean }
  | { action: 'loop'; start?: number; end?: number }
  | { action: 'marker'; position: number; name?: string }
  | { action: 'project'; id: string };

/** An answer other than the one asked for; the message is written for the person holding the phone */
export class RemoteError extends Error {
  constructor(readonly code: string, message: string) {
    super(message);
  }
}

/** GET without a body, POST with one */
export async function call<T>(path: string, body?: unknown): Promise<T> {
  let res: Response;
  try {
    if (body === undefined) res = await fetch(path, { cache: 'no-store' });
    else if (body instanceof ArrayBuffer) res = await fetch(path, { method: 'POST', headers: { 'content-type': 'application/octet-stream' }, body });
    else res = await fetch(path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  } catch {
    throw new RemoteError('unreachable', UNREACHABLE);
  }
  const answer = (await res.json().catch(() => null)) as (T & { error?: { code: string; message: string } }) | null;
  if (!res.ok || !answer) throw new RemoteError(answer?.error?.code ?? 'unreachable', answer?.error?.message ?? UNREACHABLE);
  return answer;
}

/** The same call as a value, for event handlers */
export async function attempt<T>(path: string, body: unknown): Promise<{ value: T; error?: undefined } | { value?: undefined; error: RemoteError }> {
  try {
    return { value: await call<T>(path, body) };
  } catch (error) {
    return { error: error instanceof RemoteError ? error : new RemoteError('unreachable', UNREACHABLE) };
  }
}

/** The project a `changes` value speaks of */
export const projectOf = (changes: string) => changes.slice(0, changes.lastIndexOf(':'));

export function remember(before: KnownState | undefined, next: RemoteState): KnownState {
  if (before?.instance !== next.instance) before = undefined;
  const keepsAudio = next.mix.state === 'rendering' || next.mix.state === 'failed';
  const lastTransport = next.transport ?? before?.lastTransport ?? null;
  const audio = next.mix.state === 'ready' ? next.mix : keepsAudio ? before?.audio ?? null : null;
  // An older mix of this song is worth hearing; another project's is not this song
  const otherSong = audio && lastTransport && projectOf(audio.changes) !== projectOf(lastTransport.changes);
  return { ...next, lastTransport, audio: otherSong ? null : audio };
}

/** Where REAPER is `elapsed` seconds after it reported its transport */
export function playedOn(t: Transport, elapsed: number): number {
  if (!t.playing) return t.position;
  const position = t.position + Math.max(0, elapsed);
  const { loopStart, loopEnd } = t;
  if (t.repeat && loopStart !== undefined && loopEnd !== undefined && t.position < loopEnd && position >= loopEnd) {
    return loopStart + ((position - loopEnd) % (loopEnd - loopStart));
  }
  return position;
}
