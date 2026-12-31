/**
 * XO's own sample index, a SQLite file it keeps per user. Read only, through the `sqlite3` command (part of
 * macOS), so the extension needs no native module and runs on every Node the server supports.
 */
import { execFile } from 'node:child_process';
import { existsSync, readdirSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';

const run = promisify(execFile);

export interface Sample {
  /** The hash of the file's content, which is how XO names a sample. */
  id: string;
  path: string;
  name: string;
  category: string;
  lengthMs: number;
  /** 0 (dark) to 1 (bright): the spectral centroid as XO measured it. */
  brightness: number;
  /** Factory content pack, "" for your own folders. */
  product: string;
  x: number;
  y: number;
}

export const SORTS = { name: 'filename COLLATE NOCASE', darkest: 'centroid', brightest: 'centroid DESC', shortest: 'lengthMs', longest: 'lengthMs DESC' };

export interface Search {
  category?: string;
  query?: string;
  similarTo?: Sample;
  maxLengthMs?: number;
  sort: keyof typeof SORTS;
  limit: number;
}

const COLUMNS =
  "file_hash AS id, path, filename AS name, category, lengthMs, centroid AS brightness, ifnull(product,'') AS product, coord_x AS x, coord_y AS y";

const text = (value: string) => `'${value.replace(/'/g, "''")}'`;

/** Factory samples live inside XO's content packs; your own are files that can be moved or unplugged. */
const isAvailable = (s: Sample) => s.product !== '' || existsSync(s.path);

/** The index to read: `REAPER_MCP_XO_DB`, else the most recently used one XO keeps. */
export function findLibrary(): string | undefined {
  const override = process.env['REAPER_MCP_XO_DB'];
  if (override) return existsSync(override) ? override : undefined;
  const root = join(homedir(), 'Library', 'Application Support', 'XO');
  if (!existsSync(root)) return undefined;
  return readdirSync(root)
    .map((user) => join(root, user, 'Data', 'sample.db'))
    .filter((db) => existsSync(db))
    .sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs)[0];
}

async function query(db: string, sql: string): Promise<Sample[]> {
  const { stdout } = await run('sqlite3', ['-readonly', '-json', db, sql], { maxBuffer: 64 * 1024 * 1024 });
  return stdout.trim() ? (JSON.parse(stdout) as Sample[]) : [];
}

/** Copies of one file share an id: the first row of each that XO can load. */
function byId(rows: Sample[]): Map<string, Sample> {
  const found = new Map<string, Sample>();
  for (const row of rows) if (!found.has(row.id) && isAvailable(row)) found.set(row.id, row);
  return found;
}

/** The samples with these ids that XO can load, by id. */
export async function findSamples(db: string, ids: string[]): Promise<Map<string, Sample>> {
  const rows = await query(db, `SELECT ${COLUMNS} FROM samples WHERE file_hash IN (${ids.map(text).join(',')}) AND ifnull(unsupported,'') = '' ORDER BY path`);
  return byId(rows);
}

export async function searchSamples(db: string, s: Search): Promise<{ matching: number; samples: Sample[] }> {
  const where = ["ifnull(unsupported,'') = ''"];
  if (s.category) where.push(`lower(category) = lower(${text(s.category)})`);
  for (const word of s.query?.split(/\s+/).filter(Boolean) ?? []) where.push(`instr(lower(path), lower(${text(word)})) > 0`);
  if (s.maxLengthMs !== undefined) where.push(`lengthMs <= ${Number(s.maxLengthMs)}`);
  const like = s.similarTo;
  if (like) where.push(`file_hash <> ${text(like.id)}`);
  // XO's own map: samples that sound alike sit close together.
  const order = like ? `(coord_x - ${Number(like.x)}) * (coord_x - ${Number(like.x)}) + (coord_y - ${Number(like.y)}) * (coord_y - ${Number(like.y)})` : SORTS[s.sort];
  const rows = await query(db, `SELECT ${COLUMNS} FROM samples WHERE ${where.join(' AND ')} ORDER BY ${order}, path`);

  // The filters and order pick the ids; each is listed as the copy `findSamples`, and so a set, picks.
  const ids = [...byId(rows).keys()];
  const listed = ids.slice(0, s.limit);
  const copies = await findSamples(db, listed);
  return { matching: ids.length, samples: listed.map((id) => copies.get(id) as Sample) };
}
