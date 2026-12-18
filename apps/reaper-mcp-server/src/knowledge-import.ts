import { spawnSync } from 'node:child_process';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { basename, join } from 'node:path';
import { homedir, platform } from 'node:os';
import { onPath, quoteForCmd } from './harnesses.js';
import { lorekitCli } from './lorekit-local.js';
import { createUi } from './terminal-ui.js';

/**
 * `reaper-mcp knowledge import <file|folder> [--local] [--yes]`: move plugin notes kept as Markdown files into LoreKit.
 * The notes are in the format of knowledge/contributions/ (a `<!-- lorekit-record` header with `key` and `tags`, then
 * the record). Each good one is written through `lorekit write` as the user's own `user::plugins::<vendor>/<plugin>`
 * record in scope `project::reaper-mcp`: create-only (an existing record is never overwritten), never a built-in key,
 * never an org, never published. A dry run is the default. LOREKIT_STORE is pinned to `~/.lorekit`, the folder `init --lorekit
 * local` makes the assistant read, so a note never lands in the `.lorekit` of whatever folder the command runs in.
 */

export const SCOPE = 'project::reaper-mcp';
const HEADER = '<!-- lorekit-record';
const HEADER_LINE = new RegExp(`\\n${HEADER}[ \\t]*\\n`);
const KEY = /^plugins::[a-z0-9][a-z0-9._-]*\/[a-z0-9][a-z0-9._-]*$/;
const MAX_VALUE_CHARS = 20_000;
const WRITE_TIMEOUT_MS = 30_000;

export interface NoteRecord {
  /** The user's key: `user::plugins::<vendor>/<plugin>` */
  key: string;
  tags: string[];
  value: string;
  source: string;
}

export interface Skipped {
  source: string;
  reason: string;
}

export interface ParsedNotes {
  records: NoteRecord[];
  skipped: Skipped[];
}

/** The records of one file's text. A record that cannot be used is skipped with the reason; the others still count. */
export function parseNotes(text: string, source: string): ParsedNotes {
  const records: NoteRecord[] = [];
  const skipped: Skipped[] = [];
  const parts = `\n${text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n')}\n`.split(HEADER_LINE).slice(1);
  if (!parts.length) return { records, skipped: [{ source, reason: `holds no record (each starts with a "${HEADER}" line)` }] };

  for (const part of parts) {
    const end = part.indexOf('\n-->\n');
    if (end < 0) {
      skipped.push({ source, reason: 'a record header is not closed with "-->"' });
      continue;
    }
    const head = part.slice(0, end);
    const rawKey = (head.match(/^key:\s*(.*)$/m)?.[1] ?? '').trim().replace(/^user::/, '');
    const label = rawKey || 'a record';
    if (!KEY.test(rawKey)) {
      skipped.push({ source, reason: `${label}: only keys like plugins::<vendor>/<plugin> are imported` });
      continue;
    }
    let tags: unknown;
    try {
      tags = JSON.parse(head.match(/^tags:\s*(.*)$/m)?.[1] ?? '');
    } catch {
      tags = undefined;
    }
    if (!Array.isArray(tags) || !tags.every((t): t is string => typeof t === 'string')) {
      skipped.push({ source, reason: `${rawKey}: tags must be a JSON array of strings` });
      continue;
    }
    const comma = tags.find((t) => t.includes(','));
    if (comma) {
      skipped.push({ source, reason: `${rawKey}: the tag ${JSON.stringify(comma.slice(0, 60))} holds a comma, which lorekit write cannot take` });
      continue;
    }
    const value = part.slice(end + 5).trim();
    if (!value) {
      skipped.push({ source, reason: `${rawKey}: the record is empty` });
      continue;
    }
    if (value.length > MAX_VALUE_CHARS) {
      skipped.push({ source, reason: `${rawKey}: the record is over ${MAX_VALUE_CHARS} characters` });
      continue;
    }
    const others = tags.map((t) => t.trim()).filter((t) => t && t !== 'plugin-knowledge' && !t.startsWith('layer::'));
    records.push({ key: `user::${rawKey}`, tags: ['plugin-knowledge', 'layer::user', ...new Set(others)], value, source });
  }
  return { records, skipped };
}

/** Every record in a file, or in the `.md` files of a folder (not its subfolders). */
export function readNotes(path: string): ParsedNotes & { files: number } {
  const stat = statSync(path);
  const names = stat.isDirectory() ? readdirSync(path).filter((f) => f.toLowerCase().endsWith('.md')).sort() : [''];
  const all: ParsedNotes = { records: [], skipped: [] };
  let files = 0;
  for (const name of names) {
    const file = name ? join(path, name) : path;
    if (name && !statSync(file).isFile()) continue;
    const label = name || basename(path);
    files++;
    let parsed: ParsedNotes;
    try {
      parsed = parseNotes(readFileSync(file, 'utf-8'), label);
    } catch (err) {
      parsed = { records: [], skipped: [{ source: label, reason: err instanceof Error ? err.message : String(err) }] };
    }
    // A folder's README is documentation, not a note file
    if (stat.isDirectory() && name.toLowerCase() === 'readme.md' && !parsed.records.length) continue;
    for (const r of parsed.records) {
      const first = all.records.find((x) => x.key === r.key);
      if (first) all.skipped.push({ source: label, reason: `${r.key.replace(/^user::/, '')} appears twice; the one in ${first.source} is used` });
      else all.records.push(r);
    }
    all.skipped.push(...parsed.skipped);
  }
  return { ...all, files };
}

export interface RunResult {
  status: number | null;
  output: string;
  /** Set when the command could not start at all */
  error?: string;
}

export interface ImportDeps {
  log(line: string): void;
  hasBinary(name: string): boolean;
  /** Run a command with `input` on its stdin and `env` added to the environment */
  run(bin: string, args: string[], input: string, env: Record<string, string>): RunResult;
}

export function realImportDeps(): ImportDeps {
  const win = platform() === 'win32';
  return {
    log: (line) => console.log(line),
    hasBinary: (name) => onPath(name),
    run: (bin, args, input, extra) => {
      const env = { ...process.env, ...extra };
      const r = win
        ? spawnSync(quoteForCmd(bin), args.map(quoteForCmd), { input, encoding: 'utf-8', timeout: WRITE_TIMEOUT_MS, shell: true, env })
        : spawnSync(bin, args, { input, encoding: 'utf-8', timeout: WRITE_TIMEOUT_MS, env });
      return { status: r.status, output: `${r.stdout ?? ''}${r.stderr ?? ''}`, error: r.error?.message };
    },
  };
}

/** The arguments of one create-only `lorekit write` for a record (its value goes in on stdin) */
export function writeArgs(record: NoteRecord, local: boolean): string[] {
  return ['write', '--scope', SCOPE, '--key', record.key, '--tags', record.tags.join(','), '--expected-version', '0', '--source-agent', 'reaper-mcp-import', ...(local ? ['--local'] : [])];
}

const USAGE = 'Usage: reaper-mcp knowledge import <file|folder> [--local] [--yes]';

/** `reaper-mcp knowledge …`: the exit code */
export function knowledgeCommand(args: string[], deps: ImportDeps = realImportDeps()): number {
  const ui = createUi();
  const flags = args.filter((a) => a.startsWith('-'));
  const [sub, ...rest] = args.filter((a) => !a.startsWith('-'));
  const bad = flags.filter((f) => f !== '--local' && f !== '--yes');
  if (sub !== 'import' || bad.length) {
    deps.log(bad.length ? `Unknown option: ${bad.join(' ')}\n${USAGE}` : USAGE);
    return 1;
  }
  const path = rest[0];
  if (!path || rest.length > 1) {
    deps.log(USAGE);
    return 1;
  }
  const local = flags.includes('--local');
  const apply = flags.includes('--yes');

  let notes: ReturnType<typeof readNotes>;
  try {
    notes = readNotes(path);
  } catch (err) {
    deps.log(`${ui.mark('fail')} Could not read ${path}: ${err instanceof Error ? err.message : String(err)}`);
    return 1;
  }
  deps.log(`Read ${notes.records.length} note${notes.records.length === 1 ? '' : 's'} from ${notes.files} file${notes.files === 1 ? '' : 's'}.`);
  for (const r of notes.records) deps.log(`  ${ui.mark('ok')} ${r.key}  ${ui.dim(`(${r.source})`)}`);
  for (const s of notes.skipped) deps.log(`  ${ui.mark('warn')} Skipped ${s.source}: ${s.reason}`);
  if (!notes.records.length) {
    deps.log(`${ui.mark('fail')} Nothing to import.`);
    return 1;
  }

  const where = local ? 'on this computer' : 'in your hosted LoreKit when it is connected, otherwise on this computer (add --local to keep them here)';
  if (!apply) {
    deps.log(`\nDry run: nothing was written. Run it again with ${ui.cmd('--yes')} to add these as your own notes, ${where}.`);
    return 0;
  }

  const cli = lorekitCli(deps.hasBinary);
  let written = 0;
  let existing = 0;
  let failed = 0;
  for (const r of notes.records) {
    const result = deps.run(cli.bin, [...cli.args, ...writeArgs(r, local)], r.value, { LOREKIT_STORE: join(homedir(), '.lorekit') });
    const name = r.key.replace(/^user::/, '');
    if (result.error) {
      deps.log(`${ui.mark('fail')} Could not start LoreKit (${result.error}). Install it with ${ui.cmd('npm install -g @lorekit/cli')} and run this again.`);
      return 1;
    }
    if (result.status === 0) {
      written++;
      deps.log(`  ${ui.mark('ok')} Added ${name}`);
    } else if (/version conflict/i.test(result.output)) {
      existing++;
      deps.log(`  ${ui.mark('info')} ${name} is already in LoreKit; left as it is`);
    } else {
      failed++;
      deps.log(`  ${ui.mark('fail')} ${name}: ${result.output.trim().split('\n')[0] || `lorekit write exited with ${result.status}`}`);
    }
  }
  deps.log(`\nAdded ${written}, left ${existing} that were already there${failed ? `, ${failed} failed` : ''}. See them with ${ui.cmd(`lorekit list --scope ${SCOPE}`)}.`);
  return failed ? 1 : 0;
}
