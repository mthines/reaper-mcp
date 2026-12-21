import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// A busy disk: a file exists, empty, for a while before its content arrives through the same open file, so what is
// written after the bridge deleted it is lost. `notifyBusy` is Windows refusing to open the notify file while the
// bridge deletes it. `answerBusy` and `renameBusy` are how many times Windows refuses to delete an answer or to rename
// a file that another program has open, with `code`.
const disk = vi.hoisted(() => ({ notifyBusy: false, answerBusy: 0, renameBusy: 0, code: 'EBUSY' }));
vi.mock('node:fs/promises', async (original) => {
  const fs = await original<typeof import('node:fs/promises')>();
  return {
    ...fs,
    writeFile: async (path: string, data: string) => {
      const file = await fs.open(path, 'w');
      await new Promise((r) => setTimeout(r, 60));
      await file.writeFile(data);
      await file.close();
    },
    rename: async (from: string, to: string) => {
      if (disk.renameBusy-- > 0) throw Object.assign(new Error(`${disk.code}: cannot rename '${from}'`), { code: disk.code });
      await fs.rename(from, to);
    },
    appendFile: async (path: string, data: string) => {
      if (disk.notifyBusy) throw Object.assign(new Error(`EPERM: operation not permitted, open '${path}'`), { code: 'EPERM' });
      await fs.appendFile(path, data);
    },
    unlink: async (path: string) => {
      if (path.includes('response_') && disk.answerBusy-- > 0) throw Object.assign(new Error(`EBUSY: resource busy or locked, unlink '${path}'`), { code: 'EBUSY' });
      await fs.unlink(path);
    },
  };
});

import { sendCommand } from './bridge.js';

let resource: string;
let dir: string;
let loop: ReturnType<typeof setInterval>;

/** mcp_bridge.lua's polling: the notified files, else whatever the folder lists; a file it can't parse is deleted */
function pollLikeTheBridge(): void {
  const notify = join(dir, '_notify');
  const ids = existsSync(notify) ? readFileSync(notify, 'utf-8').split('\n').filter(Boolean).map((id) => `command_${id}.json`) : null;
  rmSync(notify, { force: true });
  for (const file of ids ?? readdirSync(dir).filter((f) => f.startsWith('command_'))) {
    const path = join(dir, file);
    if (!existsSync(path)) continue;
    try {
      const { id } = JSON.parse(readFileSync(path, 'utf-8')) as { id: string };
      writeFileSync(join(dir, `response_${id}.json`), JSON.stringify({ id, success: true, data: { tempo: 120 }, timestamp: Date.now() }));
    } catch {
      // not JSON: an invalid command
    }
    rmSync(path, { force: true });
  }
}

// `_notify` is the bridge's shared wake-up hint: it is appended after the command is published and consumed on the
// bridge's next poll, so it can legitimately exist for a moment after a call returned. It is not a leftover of the call.
const leftBehind = () => readdirSync(dir).filter((f) => f !== 'heartbeat.json' && f !== '_notify');

beforeEach(() => {
  Object.assign(disk, { notifyBusy: false, answerBusy: 0, renameBusy: 0, code: 'EBUSY' });
  resource = mkdtempSync(join(tmpdir(), 'reaper-mcp-bridge-'));
  dir = join(resource, 'Scripts', 'mcp_bridge_data');
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'heartbeat.json'), '{}');
  process.env['REAPER_RESOURCE_PATH'] = resource;
  loop = setInterval(pollLikeTheBridge, 5);
});

afterEach(() => {
  clearInterval(loop);
  delete process.env['REAPER_RESOURCE_PATH'];
  rmSync(resource, { recursive: true, force: true });
});

describe('a command sent while the disk is busy', () => {
  it('is answered even when the bridge looks while the file is still being written', async () => {
    expect(await sendCommand('get_project_info', {}, 1500)).toMatchObject({ success: true, data: { tempo: 120 } });
  });

  it('is answered even when the notify file cannot be written', async () => {
    disk.notifyBusy = true;
    expect(await sendCommand('get_project_info', {}, 1500)).toMatchObject({ success: true });
  });

  it('leaves no files behind, also when the answer cannot be deleted at once', async () => {
    disk.answerBusy = 3;
    await sendCommand('get_project_info', {}, 1500);
    expect(leftBehind()).toEqual([]);
  });

  it.each(['EPERM', 'EACCES', 'EBUSY'])('is answered when Windows refuses the rename a few times (%s)', async (code) => {
    Object.assign(disk, { renameBusy: 20, code });
    expect(await sendCommand('get_project_info', {}, 1500)).toMatchObject({ success: true, data: { tempo: 120 } });
    expect(leftBehind()).toEqual([]);
  });

  it.each([
    ['for good', 'EPERM'],
    ['for a reason that waiting does not fix', 'ENOSPC'],
  ])('fails with the reason and leaves no draft when the rename is refused %s', async (_what, code) => {
    Object.assign(disk, { renameBusy: Infinity, code });
    await expect(sendCommand('get_project_info', {}, 60_000)).rejects.toThrow(code);
    expect(leftBehind()).toEqual([]);
  });
});