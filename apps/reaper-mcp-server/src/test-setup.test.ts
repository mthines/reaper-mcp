import { existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { describe, expect, it } from 'vitest';
import { getReaperResourcePath } from './bridge.js';

// Issue 295: a test that reaches sendCommand() unmocked wrote into the bridge of the REAPER a
// contributor had open. test-setup.ts keeps every suite away from it; the live suites opt out.
describe.skipIf(process.env['MODE'] === 'live')('test resource folder', () => {
  it('points the bridge at an empty temp folder, never the REAPER on this machine', () => {
    const folder = getReaperResourcePath();

    expect(folder.startsWith(tmpdir())).toBe(true);
    expect(existsSync(`${folder}/Scripts/mcp_bridge_data/heartbeat.json`)).toBe(false);
  });
});
