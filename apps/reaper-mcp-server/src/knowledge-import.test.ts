import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { homedir, tmpdir } from 'node:os';
import { knowledgeCommand, parseNotes, readNotes, type ImportDeps, type RunResult } from './knowledge-import.js';

const record = (key: string, tags: string[], body = '# A plugin\n\nNotes.') => `<!-- lorekit-record\nkey: ${key}\ntags: ${JSON.stringify(tags)}\n-->\n${body}\n`;

describe('parseNotes', () => {
  it("maps a note to the user's own record: user:: key, layer tags replaced, plugin-knowledge kept", () => {
    const { records, skipped } = parseNotes(
      record('plugins::fabfilter/pro-q-3', ['plugin-knowledge', 'layer::built-in', 'category::eq', 'fx::VST3: Pro-Q 3 (FabFilter)', 'category::eq']),
      'a.md',
    );
    expect(skipped).toEqual([]);
    expect(records).toEqual([
      {
        key: 'user::plugins::fabfilter/pro-q-3',
        tags: ['plugin-knowledge', 'layer::user', 'category::eq', 'fx::VST3: Pro-Q 3 (FabFilter)'],
        value: '# A plugin\n\nNotes.',
        source: 'a.md',
      },
    ]);
  });

  it('adds plugin-knowledge when the note forgot it and accepts a key that already starts with user::', () => {
    const { records } = parseNotes(record('user::plugins::waves/cla-2a', ['category::compressor', 'layer::user']), 'a.md');
    expect(records[0]).toMatchObject({ key: 'user::plugins::waves/cla-2a', tags: ['plugin-knowledge', 'layer::user', 'category::compressor'] });
  });

  it('keeps the good records of a file and names each bad one with its reason', () => {
    const text = [
      record('plugins::ok/one', ['plugin-knowledge']),
      record('mixing-lessons::drums', ['loop::mixing-lessons']),
      record('plugins::Bad Key', ['plugin-knowledge']),
      `<!-- lorekit-record\nkey: plugins::ok/two\ntags: not json\n-->\n# Two\n`,
      record('plugins::ok/three', ['fx::Plugin (A, B)']),
      record('plugins::ok/four', ['plugin-knowledge'], ''),
      record('plugins::ok/five', ['plugin-knowledge'], `# Big\n${'x'.repeat(20_001)}`),
      '<!-- lorekit-record\nkey: plugins::ok/six\n',
    ].join('\n');
    const { records, skipped } = parseNotes(text, 'm.md');
    expect(records.map((r) => r.key)).toEqual(['user::plugins::ok/one']);
    const reasons = skipped.map((s) => s.reason).join('\n');
    expect(reasons).toMatch(/mixing-lessons::drums: only keys like plugins::/);
    expect(reasons).toMatch(/Bad Key: only keys like plugins::/);
    expect(reasons).toMatch(/plugins::ok\/two: tags must be a JSON array/);
    expect(reasons).toMatch(/plugins::ok\/three: the tag "fx::Plugin \(A, B\)" holds a comma/);
    expect(reasons).toMatch(/plugins::ok\/four: the record is empty/);
    expect(reasons).toMatch(/plugins::ok\/five: the record is over 20000 characters/);
    expect(reasons).toMatch(/not closed with "-->"/);
    expect(skipped).toHaveLength(7);
  });

  it('says so when a file holds no record at all', () => {
    expect(parseNotes('# Just notes\n', 'x.md')).toEqual({ records: [], skipped: [{ source: 'x.md', reason: expect.stringMatching(/holds no record/) }] });
  });

  it('reads CRLF files and a leading byte order mark', () => {
    const text = `\uFEFF${record('plugins::ok/one', ['plugin-knowledge'])}`.replace(/\n/g, '\r\n');
    expect(parseNotes(text, 'w.md').records.map((r) => r.key)).toEqual(['user::plugins::ok/one']);
  });
});

describe('readNotes', () => {
  let dir: string;
  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'reaper-mcp-notes-'));
  });
  afterEach(() => rmSync(dir, { recursive: true, force: true }));

  it('reads the .md files of a folder in name order, not its subfolders or other files, and skips a README with no record', () => {
    writeFileSync(join(dir, 'b.md'), record('plugins::v/b', ['plugin-knowledge']));
    writeFileSync(join(dir, 'a.md'), record('plugins::v/a', ['plugin-knowledge']));
    writeFileSync(join(dir, 'README.md'), '# About these notes\n');
    writeFileSync(join(dir, 'notes.txt'), record('plugins::v/txt', ['plugin-knowledge']));
    mkdirSync(join(dir, 'sub'));
    writeFileSync(join(dir, 'sub', 'c.md'), record('plugins::v/c', ['plugin-knowledge']));
    const r = readNotes(dir);
    expect(r.records.map((x) => [x.key, x.source])).toEqual([
      ['user::plugins::v/a', 'a.md'],
      ['user::plugins::v/b', 'b.md'],
    ]);
    expect(r.skipped).toEqual([]);
    expect(r.files).toBe(3);
  });

  it('uses the first of two records with the same key, and names the second', () => {
    writeFileSync(join(dir, 'a.md'), record('plugins::v/a', ['plugin-knowledge'], '# First'));
    writeFileSync(join(dir, 'b.md'), record('plugins::v/a', ['plugin-knowledge'], '# Second'));
    const r = readNotes(dir);
    expect(r.records.map((x) => x.value)).toEqual(['# First']);
    expect(r.skipped).toEqual([{ source: 'b.md', reason: 'plugins::v/a appears twice; the one in a.md is used' }]);
  });
});

describe('knowledge import', () => {
  let dir: string;
  let lines: string[];
  let calls: { bin: string; args: string[]; input: string; env: Record<string, string> }[];
  let respond: (args: string[]) => RunResult;
  let installed: Set<string>;

  const deps = (): ImportDeps => ({
    log: (l) => lines.push(l),
    hasBinary: (n) => installed.has(n),
    run: (bin, args, input, env) => {
      calls.push({ bin, args, input, env });
      return respond(args);
    },
  });
  const out = () => lines.join('\n');
  const valueOf = (args: string[], flag: string) => args[args.indexOf(flag) + 1];

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'reaper-mcp-import-'));
    writeFileSync(
      join(dir, 'notes.md'),
      [record('plugins::fabfilter/pro-q-3', ['plugin-knowledge', 'layer::built-in', 'fx::Pro-Q 3'], '# Pro-Q 3\n\nSettings.'), record('plugins::waves/cla-2a', ['plugin-knowledge', 'category::compressor'], '# CLA-2A'), record('lessons::x', [])].join('\n'),
    );
    lines = [];
    calls = [];
    installed = new Set(['lorekit']);
    respond = () => ({ status: 0, output: '' });
  });
  afterEach(() => rmSync(dir, { recursive: true, force: true }));

  it('lists the notes and writes nothing without --yes', () => {
    expect(knowledgeCommand(['import', dir], deps())).toBe(0);
    expect(calls).toEqual([]);
    expect(out()).toMatch(/Read 2 notes from 1 file/);
    expect(out()).toContain('user::plugins::fabfilter/pro-q-3');
    expect(out()).toMatch(/Skipped notes\.md: lessons::x/);
    expect(out()).toMatch(/Dry run: nothing was written/);
  });

  it('writes each good note through lorekit as a create-only write into the user layer, value on stdin', () => {
    expect(knowledgeCommand(['import', dir, '--yes'], deps())).toBe(0);
    expect(calls.map((c) => c.bin)).toEqual(['lorekit', 'lorekit']);
    const first = calls[0];
    expect(first.args[0]).toBe('write');
    expect(valueOf(first.args, '--scope')).toBe('project::reaper-mcp');
    expect(valueOf(first.args, '--key')).toBe('user::plugins::fabfilter/pro-q-3');
    expect(valueOf(first.args, '--tags')).toBe('plugin-knowledge,layer::user,fx::Pro-Q 3');
    expect(valueOf(first.args, '--expected-version')).toBe('0');
    expect(first.input).toBe('# Pro-Q 3\n\nSettings.');
    expect(out()).toMatch(/Added 2, left 0 that were already there/);
  });

  it('never writes a built-in key, an org, or a built-in tag, whatever the notes say', () => {
    writeFileSync(join(dir, 'sneaky.md'), record('plugins::x/y', ['layer::built-in', 'plugin-knowledge']));
    knowledgeCommand(['import', dir, '--yes'], deps());
    expect(calls.length).toBeGreaterThan(0);
    for (const c of calls) {
      expect(valueOf(c.args, '--key')).toMatch(/^user::plugins::/);
      expect(c.args).not.toContain('--org');
      expect(valueOf(c.args, '--tags').split(',')).not.toContain('layer::built-in');
      expect(valueOf(c.args, '--tags').split(',')).toContain('layer::user');
    }
  });

  it('pins the store to ~/.lorekit so a note never lands in the .lorekit of the folder it runs in', () => {
    knowledgeCommand(['import', dir, '--yes'], deps());
    expect(calls.length).toBeGreaterThan(0);
    for (const c of calls) expect(c.env).toEqual({ LOREKIT_STORE: join(homedir(), '.lorekit') });
  });

  it('passes --local to lorekit only when asked', () => {
    knowledgeCommand(['import', dir, '--yes'], deps());
    expect(calls[0].args).not.toContain('--local');
    calls = [];
    knowledgeCommand(['import', dir, '--yes', '--local'], deps());
    expect(calls[0].args).toContain('--local');
  });

  it('uses npx when lorekit is not installed', () => {
    installed.clear();
    knowledgeCommand(['import', dir, '--yes'], deps());
    expect(calls[0].bin).toBe('npx');
    expect(calls[0].args.slice(0, 3)).toEqual(['-y', '@lorekit/cli', 'write']);
  });

  it('leaves a note that is already in LoreKit alone, and still imports the others', () => {
    respond = (args) => (valueOf(args, '--key').endsWith('pro-q-3') ? { status: 1, output: 'Error: version conflict — x is at version 1, not 0. Nothing was written.' } : { status: 0, output: '' });
    expect(knowledgeCommand(['import', dir, '--yes'], deps())).toBe(0);
    expect(out()).toMatch(/plugins::fabfilter\/pro-q-3 is already in LoreKit; left as it is/);
    expect(out()).toMatch(/Added 1, left 1 that were already there/);
  });

  it('exits 1 after a failed write but still tries the other notes', () => {
    respond = (args) => (valueOf(args, '--key').endsWith('pro-q-3') ? { status: 1, output: 'Error: remote store is not configured\nmore' } : { status: 0, output: '' });
    expect(knowledgeCommand(['import', dir, '--yes'], deps())).toBe(1);
    expect(calls).toHaveLength(2);
    expect(out()).toMatch(/plugins::fabfilter\/pro-q-3: Error: remote store is not configured/);
    expect(out()).toMatch(/Added 1, left 0 that were already there, 1 failed/);
  });

  it('stops and says how to install LoreKit when the command cannot start', () => {
    respond = () => ({ status: null, output: '', error: 'spawn npx ENOENT' });
    expect(knowledgeCommand(['import', dir, '--yes'], deps())).toBe(1);
    expect(calls).toHaveLength(1);
    expect(out()).toMatch(/npm install -g @lorekit\/cli/);
  });

  it('exits 1 when nothing could be read, or the path or options are wrong', () => {
    writeFileSync(join(dir, 'notes.md'), '# nothing here\n');
    expect(knowledgeCommand(['import', dir], deps())).toBe(1);
    expect(out()).toMatch(/Nothing to import/);
    expect(knowledgeCommand(['import', join(dir, 'missing')], deps())).toBe(1);
    expect(knowledgeCommand(['import'], deps())).toBe(1);
    expect(knowledgeCommand(['import', dir, '--overwrite'], deps())).toBe(1);
    expect(knowledgeCommand(['export', dir], deps())).toBe(1);
    expect(calls).toEqual([]);
  });
});
