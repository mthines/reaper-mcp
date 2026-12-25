/**
 * Vitest unit tests for setup-sidecar.ts
 *
 * Mock strategy: vi.mock('node:child_process') + vi.mock('node:fs') for execFile/filesystem calls.
 * Tests run without Python or a real filesystem.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';

// ---------------------------------------------------------------------------
// Module mocks — must be hoisted before imports
// ---------------------------------------------------------------------------

vi.mock('node:child_process', () => ({
  execFile: vi.fn(),
}));

vi.mock('node:fs', () => ({
  existsSync: vi.fn(),
  mkdirSync: vi.fn(),
  copyFileSync: vi.fn(),
}));

// ---------------------------------------------------------------------------
// Imports (after mocks)
// ---------------------------------------------------------------------------

import { execFile as execFileCb } from 'node:child_process';
import { join } from 'node:path';
import { existsSync, copyFileSync } from 'node:fs';
import {
  parsePythonVersion,
  getPythonBin,
  resolvePythonBin,
  pipUpgradeCommand,
  installDeps,
  checkPython,
  createVenv,
  copySidecarScript,
  downloadModelWeights,
  installSeparation,
  installChords,
  installPitch,
  parseSetupArgs,
  resolveSelection,
  planSetup,
  applyToggles,
  renderComponents,
  detectInstalled,
  SIDECAR_DIR,
  SIDECAR_VENV_PATH,
  MIN_PYTHON_MAJOR,
  MIN_PYTHON_MINOR,
} from './setup-sidecar.js';

const execFileMock = execFileCb as unknown as ReturnType<typeof vi.fn>;

type ExecFileCb = (err: Error | null, stdout?: string, stderr?: string) => void;

function execFileCallback(args: unknown[]): ExecFileCb {
  const cb = args[args.length - 1];
  if (typeof cb !== 'function') throw new Error('execFile mock expected a callback');
  return cb as ExecFileCb;
}

function lastCall(): { file: string; args: string[] } {
  const call = execFileMock.mock.calls.at(-1);
  if (!call) throw new Error('execFile was not called');
  return { file: String(call[0]), args: call[1] as string[] };
}

// Helper: make execFile invoke the callback with success (callback-style mock)
function mockExecSuccess(stdout: string, stderr = ''): void {
  execFileMock.mockImplementationOnce((...args: unknown[]) => {
    execFileCallback(args)(null, stdout, stderr);
  });
}

// Helper: make execFile invoke the callback with an error
function mockExecFailure(message = 'command not found'): void {
  execFileMock.mockImplementationOnce((...args: unknown[]) => {
    execFileCallback(args)(new Error(message));
  });
}

// ---------------------------------------------------------------------------
// parsePythonVersion
// ---------------------------------------------------------------------------

describe('parsePythonVersion', () => {
  it('parses "Python 3.11.9"', () => {
    expect(parsePythonVersion('Python 3.11.9')).toEqual([3, 11, 9]);
  });

  it('parses "Python 3.10.0"', () => {
    expect(parsePythonVersion('Python 3.10.0')).toEqual([3, 10, 0]);
  });

  it('returns null for empty string', () => {
    expect(parsePythonVersion('')).toBeNull();
  });

  it('returns null for unrecognised format', () => {
    expect(parsePythonVersion('cpython 3.11')).toBeNull();
  });

  it('is case-insensitive', () => {
    expect(parsePythonVersion('python 3.12.1')).toEqual([3, 12, 1]);
  });
});

// ---------------------------------------------------------------------------
// getPythonBin
// ---------------------------------------------------------------------------

describe('getPythonBin', () => {
  it('returns python3 by default', () => {
    delete process.env['PYTHON_BIN'];
    expect(getPythonBin()).toBe('python3');
  });

  it('returns PYTHON_BIN when set', () => {
    process.env['PYTHON_BIN'] = '/usr/local/bin/python3.11';
    expect(getPythonBin()).toBe('/usr/local/bin/python3.11');
    delete process.env['PYTHON_BIN'];
  });
});

describe('resolvePythonBin', () => {
  beforeEach(() => {
    execFileMock.mockReset();
    delete process.env['PYTHON_BIN'];
  });

  it('keeps python3 off Windows without probing', async () => {
    expect(await resolvePythonBin(false)).toBe('python3');
    expect(execFileMock).not.toHaveBeenCalled();
  });

  it('lets PYTHON_BIN win on Windows without probing', async () => {
    process.env['PYTHON_BIN'] = 'C:\\Python\\python.exe';
    expect(await resolvePythonBin(true)).toBe('C:\\Python\\python.exe');
    expect(execFileMock).not.toHaveBeenCalled();
    delete process.env['PYTHON_BIN'];
  });

  it('falls back past the Microsoft Store python3 stub to python on Windows', async () => {
    mockExecFailure('python3: exit 9009');
    mockExecSuccess('Python 3.14.10');
    expect(await resolvePythonBin(true)).toBe('python');
  });

  it('falls back to the py launcher when python3 and python are unusable', async () => {
    mockExecFailure();
    mockExecFailure();
    mockExecSuccess('Python 3.12.1');
    expect(await resolvePythonBin(true)).toBe('py');
  });

  it('returns the too-old candidate, so the error names the version instead of "not found"', async () => {
    mockExecFailure('python3: exit 9009');
    mockExecSuccess('Python 3.9.7');
    mockExecFailure();
    expect(await resolvePythonBin(true)).toBe('python');
  });

  it('returns python3 when no Windows candidate works, so the usual error is shown', async () => {
    mockExecFailure();
    mockExecFailure();
    mockExecFailure();
    expect(await resolvePythonBin(true)).toBe('python3');
  });
});

describe('pipUpgradeCommand / installDeps', () => {
  beforeEach(() => execFileMock.mockReset());

  it('upgrades pip through the venv python (-m pip), not pip itself', () => {
    const cmd = pipUpgradeCommand();
    expect(cmd.file).toContain(SIDECAR_VENV_PATH);
    expect(cmd.file).toMatch(/python(\.exe)?$/);
    expect(cmd.args).toEqual(['-m', 'pip', 'install', '--upgrade', 'pip']);
    expect(cmd.file).not.toMatch(/pip(\.exe)?$/);
  });

  it('runs the -m pip upgrade first, then installs requirements with pip', async () => {
    mockExecSuccess('');
    mockExecSuccess('');
    await installDeps('/fake/requirements.txt');
    const upgrade = pipUpgradeCommand();
    expect(execFileMock.mock.calls[0][0]).toBe(upgrade.file);
    expect(execFileMock.mock.calls[0][1]).toEqual(upgrade.args);
    expect(execFileMock.mock.calls[1][1]).toEqual(['install', '-r', '/fake/requirements.txt']);
  });

  it('passes a requirements path with spaces as one argument', async () => {
    mockExecSuccess('');
    mockExecSuccess('');
    await installDeps('/fake/my reqs/requirements.txt');
    expect(execFileMock.mock.calls[1][1]).toEqual(['install', '-r', '/fake/my reqs/requirements.txt']);
  });
});

// ---------------------------------------------------------------------------
// checkPython
// ---------------------------------------------------------------------------

describe('checkPython', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('accepts Python 3.11.9', async () => {
    mockExecSuccess('Python 3.11.9\n');
    const version = await checkPython('python3');
    expect(version).toBe('3.11.9');
  });

  it('accepts Python 3.10.0 (minimum)', async () => {
    mockExecSuccess('Python 3.10.0\n');
    const version = await checkPython('python3');
    expect(version).toBe('3.10.0');
  });

  it('rejects Python 3.9.1 with actionable error', async () => {
    mockExecSuccess('Python 3.9.1\n');
    await expect(checkPython('python3')).rejects.toThrow(/3\.10\+|too old|required/i);
  });

  it('rejects Python 2.7 with actionable error', async () => {
    mockExecSuccess('Python 2.7.18\n');
    await expect(checkPython('python3')).rejects.toThrow(/3\.10\+|required/i);
  });

  it('throws with install URL when python not found', async () => {
    mockExecFailure('python3: command not found');
    await expect(checkPython('python3')).rejects.toThrow(/https:\/\/python\.org/);
  });

  it('points a pyenv-win user at the real python.exe, on Windows only', async () => {
    mockExecFailure('spawn python3 ENOENT');
    await expect(checkPython('python3', true)).rejects.toThrow(/\.bat or \.cmd shim .*python\.exe/);
    mockExecFailure('spawn python3 ENOENT');
    await expect(checkPython('python3', false)).rejects.toThrow(/^(?![\s\S]*shim)/);
  });

  it('uses PYTHON_BIN interpreter when provided', async () => {
    const customBin = '/usr/local/bin/python3.11';
    mockExecSuccess('Python 3.11.9\n');
    await checkPython(customBin);
    expect(execFileMock).toHaveBeenCalledWith(customBin, ['--version'], { windowsHide: true }, expect.any(Function));
  });

  it('passes PYTHON_BIN with spaces and shell metacharacters as the executable, not a shell string', async () => {
    const customBin = '/tmp/my python/python3"; touch /tmp/pwned; echo "';
    mockExecSuccess('Python 3.11.9\n');
    await checkPython(customBin);
    expect(lastCall()).toEqual({ file: customBin, args: ['--version'] });
    expect(execFileMock.mock.calls[0][0]).not.toMatch(/^"/);
  });
});

describe('createVenv', () => {
  beforeEach(() => execFileMock.mockReset());

  it('creates the venv with argument arrays so PYTHON_BIN is not shell-interpolated', async () => {
    mockExecSuccess('');
    const bin = '/opt/Python 3.11/bin/python3';
    await createVenv(bin);
    expect(lastCall()).toEqual({ file: bin, args: ['-m', 'venv', '--clear', SIDECAR_VENV_PATH] });
  });
});

// ---------------------------------------------------------------------------
// SIDECAR_VENV_PATH
// ---------------------------------------------------------------------------

describe('SIDECAR_VENV_PATH', () => {
  it('includes .reaper-mcp/sidecar-venv', () => {
    expect(SIDECAR_VENV_PATH).toContain('.reaper-mcp');
    expect(SIDECAR_VENV_PATH).toContain('sidecar-venv');
  });
});

// ---------------------------------------------------------------------------
// MIN_PYTHON_MAJOR / MIN_PYTHON_MINOR
// ---------------------------------------------------------------------------

describe('minimum Python version constants', () => {
  it('MIN_PYTHON_MAJOR is 3', () => {
    expect(MIN_PYTHON_MAJOR).toBe(3);
  });

  it('MIN_PYTHON_MINOR is 10', () => {
    expect(MIN_PYTHON_MINOR).toBe(10);
  });
});

// ---------------------------------------------------------------------------
// downloadModelWeights
// ---------------------------------------------------------------------------

describe('downloadModelWeights', () => {
  beforeEach(() => execFileMock.mockReset());

  it('runs the venv python with the download script as a -c argument', async () => {
    mockExecSuccess('');
    await downloadModelWeights();
    const { file, args } = lastCall();
    expect(file).toContain(SIDECAR_VENV_PATH);
    expect(args[0]).toBe('-c');
    expect(args[1]).toContain('snapshot_download');
  });
});

// ---------------------------------------------------------------------------
// copySidecarScript
// ---------------------------------------------------------------------------

describe('copySidecarScript', () => {
  it('installs analysis.py next to server.py', () => {
    vi.mocked(existsSync).mockReturnValue(true);
    copySidecarScript('/fake/dist');
    const dests = vi.mocked(copyFileSync).mock.calls.map((c) => String(c[1]));
    expect(dests).toContain(join(SIDECAR_DIR, 'server.py'));
    expect(dests).toContain(join(SIDECAR_DIR, 'analysis.py'));
  });

  it('installs the mix-check and separation modules too', () => {
    vi.mocked(existsSync).mockReturnValue(true);
    copySidecarScript('/fake/dist');
    const dests = vi.mocked(copyFileSync).mock.calls.map((c) => String(c[1]));
    expect(dests).toContain(join(SIDECAR_DIR, 'mixcheck.py'));
    expect(dests).toContain(join(SIDECAR_DIR, 'separation.py'));
    expect(dests).toContain(join(SIDECAR_DIR, 'chords.py'));
  });
});

// ---------------------------------------------------------------------------
// installSeparation (--with-separation)
// ---------------------------------------------------------------------------

describe('installSeparation', () => {
  beforeEach(() => execFileMock.mockReset());

  it('installs Demucs from its own requirements file into the venv, then fetches the htdemucs model', async () => {
    vi.mocked(existsSync).mockReturnValue(true);
    mockExecSuccess('');
    mockExecSuccess('Model htdemucs ready.');
    await installSeparation('/fake/dist');
    const [installCall, fetchCall] = execFileMock.mock.calls;
    expect(String(installCall[0])).toContain(SIDECAR_VENV_PATH);
    expect(installCall[1]).toEqual(['install', '-r', expect.stringMatching(/requirements-separation\.txt$/)]);
    expect(fetchCall[1][0]).toBe('-c');
    expect(String(fetchCall[1][1])).toContain("get_model('htdemucs')");
  });

  it('refuses before running pip when the requirements file is missing', async () => {
    vi.mocked(existsSync).mockReturnValue(false);
    await expect(installSeparation('/fake/dist')).rejects.toThrow(/requirements-separation\.txt not found/);
    expect(execFileMock).not.toHaveBeenCalled();
  });
});

// ---------------------------------------------------------------------------
// installChords (--with-chords)
// ---------------------------------------------------------------------------

describe('installChords', () => {
  beforeEach(() => execFileMock.mockReset());

  it('installs lv-chordia from its own requirements file into the venv, then checks it imports', async () => {
    vi.mocked(existsSync).mockReturnValue(true);
    mockExecSuccess('');
    mockExecSuccess('Chord model ready.');
    await installChords('/fake/dist');
    const [installCall, checkCall] = execFileMock.mock.calls;
    expect(installCall[1]).toEqual(['install', '-r', expect.stringMatching(/requirements-chords\.txt$/)]);
    expect(checkCall[1]).toEqual(['-c', expect.stringContaining('import lv_chordia')]);
  });

  it('refuses before running pip when the requirements file is missing', async () => {
    vi.mocked(existsSync).mockReturnValue(false);
    await expect(installChords('/fake/dist')).rejects.toThrow(/requirements-chords\.txt not found/);
    expect(execFileMock).not.toHaveBeenCalled();
  });
});

// ---------------------------------------------------------------------------
// installPitch (--with-pitch)
// ---------------------------------------------------------------------------

describe('installPitch', () => {
  beforeEach(() => execFileMock.mockReset());

  it('installs SwiftF0 from its own requirements file into the venv, then checks it imports', async () => {
    vi.mocked(existsSync).mockReturnValue(true);
    mockExecSuccess('');
    mockExecSuccess('Pitch tracker ready.');
    await installPitch('/fake/dist');
    const [installCall, checkCall] = execFileMock.mock.calls;
    expect(String(installCall[0])).toContain(SIDECAR_VENV_PATH);
    expect(installCall[1]).toEqual(['install', '-r', expect.stringMatching(/requirements-pitch\.txt$/)]);
    expect(checkCall[1]).toEqual(['-c', expect.stringContaining('from swift_f0 import SwiftF0')]);
  });

  it('refuses before running pip when the requirements file is missing', async () => {
    vi.mocked(existsSync).mockReturnValue(false);
    await expect(installPitch('/fake/dist')).rejects.toThrow(/requirements-pitch\.txt not found/);
    expect(execFileMock).not.toHaveBeenCalled();
  });
});

// ---------------------------------------------------------------------------
// Picking components: a picker in a terminal, flags for agents and CI
// ---------------------------------------------------------------------------

describe('setup-sidecar options', () => {
  const none = { core: false, aesthetics: false, separation: false, chords: false, pitch: false };

  it('asks in a terminal without flags, and never without a terminal, in CI, with --yes or with a component flag', () => {
    expect(parseSetupArgs([], {}, true).interactive).toBe(true);
    expect(parseSetupArgs([], {}, false).interactive).toBe(false);
    expect(parseSetupArgs([], { CI: 'true' }, true).interactive).toBe(false);
    expect(parseSetupArgs(['--yes'], {}, true).interactive).toBe(false);
    expect(parseSetupArgs(['-y'], {}, true).interactive).toBe(false);
    expect(parseSetupArgs(['--with-chords'], {}, true).interactive).toBe(false);
    expect(parseSetupArgs(['--with-pitch'], {}, true)).toMatchObject({ interactive: false, unknown: [] });
    expect(parseSetupArgs(['--list', '--json'], {}, true)).toMatchObject({ interactive: false, list: true, json: true });
    expect(parseSetupArgs(['--with-chrods'], {}, false).unknown).toEqual(['--with-chrods']);
  });

  it('installs the core and the aesthetics weights by default, add-ons only when asked', () => {
    expect(resolveSelection(parseSetupArgs(['--yes'], {}, false).picks)).toEqual({ core: true, aesthetics: true, separation: false, chords: false, pitch: false });
    expect(resolveSelection(parseSetupArgs(['--with-chords', '--without-aesthetics'], {}, false).picks))
      .toEqual({ core: true, aesthetics: false, separation: false, chords: true, pitch: false });
    expect(resolveSelection(parseSetupArgs(['--with-pitch'], {}, false).picks))
      .toEqual({ core: true, aesthetics: true, separation: false, chords: false, pitch: true });
    expect(resolveSelection(parseSetupArgs(['--all'], {}, false).picks)).toEqual({ core: true, aesthetics: true, separation: true, chords: true, pitch: true });
  });

  it('adds only what is missing to an existing install', () => {
    const installed = { core: true, aesthetics: true, separation: true, chords: false, pitch: false };
    expect(planSetup(resolveSelection({ chords: true, separation: true }), installed)).toEqual(['chords']);
    expect(planSetup(resolveSelection({}), installed)).toEqual([]);
    expect(planSetup(resolveSelection({ separation: true }), none)).toEqual(['core', 'aesthetics', 'separation']);
  });

  it('reinstalls the venv add-ons when the venv itself is rebuilt, but keeps the cached weights', () => {
    const broken = { core: false, aesthetics: true, separation: true, chords: false, pitch: false };
    expect(planSetup(resolveSelection({ separation: true, pitch: true }), broken)).toEqual(['core', 'separation', 'pitch']);
  });

  it('toggles components by number in the picker; the core and installed ones stay', () => {
    const installed = { ...none, separation: true };
    const start = resolveSelection({});
    expect(applyToggles('2 4', start, installed)).toMatchObject({ aesthetics: false, chords: true });
    expect(applyToggles('1 3', start, installed)).toMatchObject({ core: true, separation: false });
    expect(applyToggles('a', start, installed)).toMatchObject({ chords: true, separation: true });
    expect(applyToggles('9 x', start, installed)).toEqual(start);
  });

  it('shows what each component enables, why, and its size', () => {
    const text = renderComponents(resolveSelection({}), { ...none, separation: true });
    expect(text).toMatch(/1\. \[x\] Audio analysis \(required\)/);
    expect(text).toMatch(/3\. \[installed\] Stem separation/);
    expect(text).toMatch(/4\. \[ \] Chord recognition model/);
    expect(text).toMatch(/5\. \[ \] Vocal pitch tracker \(SwiftF0\)/);
    expect(text).toContain('831 MB');
    expect(text).toContain('separate_stems');
  });

  it('counts a chord model that is in the venv but fails to import as not installed, so setup repairs it', async () => {
    execFileMock.mockReset();
    vi.mocked(existsSync).mockReturnValue(true);
    mockExecSuccess('{"core": true, "separation": false, "chords": true}\n');
    mockExecFailure("ModuleNotFoundError: No module named 'pyaudioop'");
    const installed = await detectInstalled();
    expect(installed.chords).toBe(false);
    expect(planSetup(resolveSelection({ chords: true }), installed)).toContain('chords');
  });

  it('reads the installed add-ons from the venv', async () => {
    execFileMock.mockReset();
    vi.mocked(existsSync).mockReturnValue(true);
    mockExecSuccess('{"core": true, "separation": false, "chords": true, "pitch": true}\n');
    mockExecSuccess('');
    expect(await detectInstalled()).toEqual({ core: true, aesthetics: true, separation: false, chords: true, pitch: true });
    vi.mocked(existsSync).mockReturnValue(false);
    expect(await detectInstalled()).toEqual(none);
  });
});
