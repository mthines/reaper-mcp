import { spawn } from 'node:child_process';
import { copyFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';

// Folders as Windows sees them: the real path and the id of the folder on its disk. A null real path is one Windows
// cannot resolve now, such as a mapped drive in an elevated setup. Other paths go to the real disk.
const folders = vi.hoisted((): Record<string, { real: string; id: bigint } | null> => ({
  'c:\\users\\me\\appdata\\roaming\\reaper': { real: 'C:\\Users\\me\\AppData\\Roaming\\REAPER', id: 1n },
  'c:\\users\\me\\appdata\\roaming\\reaper2': { real: 'C:\\Users\\me\\AppData\\Roaming\\REAPER2', id: 2n },
  'd:\\inst': { real: 'D:\\inst', id: 3n },
  'd:\\inst\\reaper': { real: 'D:\\inst\\REAPER', id: 4n },
  'd:\\inst 2': { real: 'D:\\inst 2', id: 5n },
  '\\\\studio\\share\\reaper': { real: '\\\\studio\\share\\REAPER', id: 6n },
  'z:\\reaper': null, // \\studio\share, mapped
  '\\\\localhost\\c$\\users\\me\\appdata\\roaming\\reaper': { real: '\\\\localhost\\C$\\Users\\me\\AppData\\Roaming\\REAPER', id: 1n },
}));
vi.mock('node:fs', async (original) => {
  const fs = await original<typeof import('node:fs')>();
  const known = (path: unknown) => folders[String(path).replace(/\//g, '\\').toLowerCase()];
  const look = (path: unknown) => {
    const folder = known(path);
    if (folder === null) throw Object.assign(new Error(`ENOENT: no such file or directory, '${String(path)}'`), { code: 'ENOENT' });
    return folder;
  };
  return {
    ...fs,
    realpathSync: Object.assign((...a: Parameters<typeof fs.realpathSync>) => fs.realpathSync(...a), {
      native: (path: string) => look(path)?.real ?? fs.realpathSync.native(path),
    }),
    statSync: (path: string, options?: { bigint: true }) => {
      const folder = look(path);
      return folder ? { dev: 1n, ino: folder.id } : fs.statSync(path, options);
    },
  };
});

import { isReaperUsing, listReaperCommandLines, usesOtherResourcePath } from './setup-health.js';

const EXE = '"C:\\Program Files\\REAPER (x64)\\reaper.exe"';
const MINE = 'C:\\Users\\me\\AppData\\Roaming\\REAPER';

describe('usesOtherResourcePath', () => {
  it.each([
    ['another profile', `${EXE} -newinst -cfgfile D:\\inst\\REAPER\\reaper.ini`, true],
    ['another profile, quoted as REAPER starts its plug-in scan', `${EXE} "-cfgfile" "D:\\inst 2\\reaper.ini" "-__vst_scan__"`, true],
    ['a folder that only starts like this one', `${EXE} -cfgfile "${MINE}2\\reaper.ini"`, true],
    ['this profile by name', `${EXE} -cfgfile "${MINE.toUpperCase()}\\reaper.ini"`, false],
    ['this profile with forward slashes', `${EXE} -cfgfile ${MINE.replace(/\\/g, '/')}/reaper.ini`, false],
    ['no profile on the command line', EXE, false],
    ['a path without its drive, which depends on where REAPER was started', `${EXE} -cfgfile \\other\\reaper.ini`, false],
    ['an unquoted path with a space', `${EXE} -cfgfile D:\\my inst\\reaper.ini`, false],
    ['a relative profile', `${EXE} -cfgfile other.ini`, false],
    ['a command line Windows does not show', '', false],
  ])('%s', (_what, commandLine, expected) => {
    expect(usesOtherResourcePath(commandLine, MINE)).toBe(expected);
  });

  // Setup must not edit the ini files of a REAPER that may be running from this very folder
  it.each([
    ['a mapped drive that is gone here, setup uses its network path', 'Z:\\REAPER', '\\\\studio\\share\\REAPER'],
    ['the network path, setup uses a mapped drive that is gone here', '\\\\studio\\share\\REAPER', 'Z:\\REAPER'],
    ['a folder that is not there', 'D:\\deleted', MINE],
    ['this computer by its network name, which keeps its own real path', '\\\\localhost\\C$\\Users\\me\\AppData\\Roaming\\REAPER', MINE],
  ])('may be this folder: %s', (_what, running, resourcePath) => {
    expect(usesOtherResourcePath(`${EXE} -cfgfile "${running}\\reaper.ini"`, resourcePath)).toBe(false);
  });

  it('is another folder when both network paths resolve and differ', () => {
    expect(usesOtherResourcePath(`${EXE} -cfgfile "\\\\studio\\share\\REAPER\\reaper.ini"`, MINE)).toBe(true);
  });
});

describe.runIf(process.platform === 'win32')('isReaperUsing on Windows', () => {
  const using = (lines: string[]) => isReaperUsing(MINE, 2000, async () => lines);
  const other = `${EXE} -cfgfile D:\\inst\\reaper.ini`;

  it('counts only REAPERs that may use the folder', async () => {
    expect(await using([])).toBe(false);
    expect(await using([other])).toBe(false);
    expect(await using([other, EXE])).toBe(true);
    expect(await using([other, ''])).toBe(true); // a command line Windows hides from us
  });

  it('reads a path with letters outside ASCII as it is', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'reaper-Jüri-'));
    const exe = join(dir, 'reaper.exe');
    copyFileSync(join(process.env['SystemRoot'] ?? 'C:\\Windows', 'System32', 'cmd.exe'), exe);
    // Waits on its stdin, so it lives until the test ends it
    const child = spawn(exe, ['/k', 'rem', '-cfgfile', join(dir, 'reaper.ini')], { stdio: ['pipe', 'ignore', 'ignore'] });
    try {
      await new Promise((resolve) => child.once('spawn', resolve));
      const lines = await listReaperCommandLines(20_000);
      expect(lines?.some((l) => l.includes(join(dir, 'reaper.ini')))).toBe(true);
      expect(await isReaperUsing(dir, 20_000)).toBe(true);
      expect(await isReaperUsing(dir, 20_000, async () => undefined)).toBe(true);
    } finally {
      const gone = new Promise((resolve) => child.once('exit', resolve));
      child.kill();
      await gone;
      rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
    }
  }, 60_000);
});
