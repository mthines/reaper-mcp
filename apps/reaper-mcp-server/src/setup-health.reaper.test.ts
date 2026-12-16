import { spawn } from 'node:child_process';
import { copyFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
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
    } finally {
      const gone = new Promise((resolve) => child.once('exit', resolve));
      child.kill();
      await gone;
      rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
    }
  }, 60_000);
});
