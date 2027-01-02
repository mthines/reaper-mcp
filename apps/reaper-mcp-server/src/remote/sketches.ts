import { createHash, randomUUID } from 'node:crypto';
import { mkdir, readdir, rename, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { z } from 'zod/v4';

// Only the bridge supplies paths. Older bridges return ordinary transport state instead.
export const sketchState = z.object({ changes: z.string(), projectPath: z.string(), resource: z.string().min(1) });

export function sketchFolder(state: z.infer<typeof sketchState>) {
  const project = state.changes.slice(0, state.changes.lastIndexOf(':'));
  const key = createHash('sha256').update(state.projectPath || project).digest('hex');
  return { project, dir: join(state.resource, 'Voice Sketches', key) };
}

const rate = 24000;
export const MAX_PCM = 120 * rate * 2;

export async function saveTake(dir: string, position: number, pcm: Buffer) {
  // Canonical mono PCM16 WAV: no client-supplied container, filename or metadata.
  const header = Buffer.alloc(44);
  header.write('RIFF');
  header.writeUInt32LE(36 + pcm.length, 4);
  header.write('WAVEfmt ', 8);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(rate, 24);
  header.writeUInt32LE(rate * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write('data', 36);
  header.writeUInt32LE(pcm.length, 40);

  const id = randomUUID();
  const created = Date.now();
  await mkdir(dir, { recursive: true, mode: 0o700 });
  const temp = join(dir, `${id}.tmp`);
  try {
    await writeFile(temp, Buffer.concat([header, pcm]), { flag: 'wx', mode: 0o600 });
    await rename(temp, join(dir, `${created}_${position}_${pcm.length}_${id}.wav`));
  } finally {
    await rm(temp, { force: true });
  }
  return { id, position, created, duration: pcm.length / (2 * rate) };
}

export async function listTakes(dir: string) {
  const entries = await readdir(dir, { withFileTypes: true }).catch((err: NodeJS.ErrnoException) => {
    if (err.code === 'ENOENT') return [];
    throw err;
  });
  return entries.flatMap(entry => {
    const match = /^(\d+)_([\d.e+-]+)_(\d+)_([a-f0-9-]{36})\.wav$/.exec(entry.name);
    if (!entry.isFile() || !match) return [];
    const [, created, position, size, id] = match;
    const take = { id, position: Number(position), created: Number(created), duration: Number(size) / (2 * rate) };
    return [{ take, path: join(dir, entry.name), bytes: Number(size) + 44 }];
  }).sort((a, b) => a.take.created - b.take.created || a.take.id.localeCompare(b.take.id));
}
