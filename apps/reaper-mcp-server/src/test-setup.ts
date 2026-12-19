import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll } from 'vitest';

// A test that reaches sendCommand() unmocked would otherwise write into the bridge of a REAPER the
// contributor has open (the page then shows entries no tool made). Point every test file at an empty
// resource folder; the live suites (MODE=live) are meant to reach the real bridge.
if (process.env['MODE'] !== 'live') {
  const root = mkdtempSync(join(tmpdir(), 'reaper-mcp-test-resource-'));
  process.env['REAPER_RESOURCE_PATH'] = root;
  afterAll(() => rmSync(root, { recursive: true, force: true }));
}
