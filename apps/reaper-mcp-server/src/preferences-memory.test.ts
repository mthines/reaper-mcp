import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

// The user-preference list is read by prompts, not code: if a skill's read call drifts from the protocol's
// (tag, scope, cap), the skill silently loads nothing. These checks keep every reader and the writer in step.
const ROOT = join(__dirname, '../../..');
const read = (p: string) => readFileSync(join(ROOT, p), 'utf8');
const PROTOCOL = read('knowledge/reference/memory-protocol.md');
const READ_CALL = 'memory.list { scope: "project::reaper-mcp", tags: ["user-preference"], order: "rank", limit: 8 }';

describe('user preference memory', () => {
  it('has one read call, and the protocol tells every task to run it first', () => {
    expect(PROTOCOL).toContain(READ_CALL);
    const lessons = PROTOCOL.search(/memory\.list\s+\{ scope: "project::reaper-mcp", tags: \["loop::mixing-lessons"\]/);
    expect(lessons).toBeGreaterThan(0);
    expect(PROTOCOL.indexOf(READ_CALL)).toBeLessThan(lessons);
  });

  it.each(['mixer', 'mastering', 'critique', 'editing', 'make-plugin'])('%s reads the same list at the start of a task', (skill) => {
    const text = read(`.claude/skills/${skill}/SKILL.md`);
    expect(text).toContain(READ_CALL);
    expect(text).toContain('user::preferences::');
  });

  it('stores preferences only under a user:: key, with the tag the readers filter on', () => {
    const write = PROTOCOL.slice(PROTOCOL.indexOf('key:   "user::preferences::<slug>"'));
    expect(write).toContain('tags:  ["user-preference", "layer::user"');
    expect(PROTOCOL).not.toMatch(/key:\s+"preferences::/);
  });

  it('can be listed, added, edited and removed with /mix-memory prefs', () => {
    const skill = read('.claude/skills/mix-memory/SKILL.md');
    for (const op of ['prefs add', 'prefs remove', 'prefs edit']) expect(skill).toContain(op);
    expect(skill).toContain('user-preference');
  });
});
