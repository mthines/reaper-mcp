/**
 * Python sidecar client — subprocess lifecycle + JSON-RPC 2.0 over stdio
 *
 * The sidecar is a long-lived Python process that loads the Audiobox Aesthetics
 * model once and accepts newline-delimited JSON-RPC requests on stdin.
 * It is spawned lazily on the first call to analyze().
 *
 * Exports a singleton SidecarClient via getSidecarClient().
 */

import { spawn, ChildProcess } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { homedir, platform } from 'node:os';
import { SpanKind, SpanStatusCode } from '@opentelemetry/api';
import { getTracer, emitLog, getSidecarDurationHistogram, redactHome } from './telemetry.js';
import { copySidecarScript } from './setup-sidecar.js';
import { SETUP_SIDECAR_HINT } from './sidecar-hint.js';
import { noteLoggedFailure } from './call-outcome.js';

// ---------------------------------------------------------------------------
// Paths (must match setup-sidecar.ts constants)
// ---------------------------------------------------------------------------

// Venv binary layout differs by OS: POSIX uses bin/, Windows uses Scripts\
const VENV_BIN = platform() === 'win32' ? 'Scripts' : 'bin';
const VENV_PYTHON_NAME = platform() === 'win32' ? 'python.exe' : 'python';

const SIDECAR_VENV_PATH = join(homedir(), '.reaper-mcp', 'sidecar-venv');
const SIDECAR_SCRIPT_PATH = join(homedir(), '.reaper-mcp', 'sidecar', 'server.py');
const VENV_PYTHON = join(SIDECAR_VENV_PATH, VENV_BIN, VENV_PYTHON_NAME);

/** Per-request timeout for analyze() in milliseconds. Default 60s — generous for
 * cold model load + inference, tight enough to fail fast on a hung process.
 * Override with REAPER_MCP_SIDECAR_TIMEOUT_MS (must be a positive integer ≥ 1000).
 * Values ≤ 0 or non-numeric are ignored and the default is used. */
const _rawTimeout = Number(process.env['REAPER_MCP_SIDECAR_TIMEOUT_MS']);
const ANALYZE_TIMEOUT_MS = Number.isFinite(_rawTimeout) && _rawTimeout > 0 ? _rawTimeout : 60_000;
/** Longest a request waits behind earlier ones (a long separation) before it is refused as busy. */
export const QUEUE_WAIT_MS = 5 * 60_000;

// ---------------------------------------------------------------------------
// Failure classification
// ---------------------------------------------------------------------------

/** A JSON-RPC error response from server.py, with its code. */
export class SidecarRpcError extends Error {
  // No `name` override: a tool that lets this escape reports `error.type` from the name, which stays `Error`.
  constructor(message: string, readonly code: number) {
    super(message);
  }
}

/** Bounded `error.type` values for sidecar requests (metric + span attribute). */
export type SidecarErrorType = 'timeout' | 'busy' | 'not_installed' | 'sidecar_rejected' | 'sidecar_error';

/** JSON-RPC "Invalid params": server.py's answer to a missing or out-of-range parameter (its ValueErrors). */
const INVALID_PARAMS = -32602;

/** What server.py answers (code -32000) when the audio it was given cannot be analysed: bad input, not a fault. */
const REJECTED_INPUT = /^(Audio file not found|Audio file unreadable|Audio too short|Sample rates differ)\b/;

/**
 * A component `setup-sidecar` leaves out unless asked: this client's own check, or server.py's answer for the
 * aesthetics model (server.py), stem separation (separation.py) and the voice preview's FluidSynth (voice_render.py,
 * which server.py wraps as "Voice arrangement preview failed: …", so the phrase may not start the message).
 */
const NOT_INSTALLED =
  /^Audio understanding sidecar not installed|\b(audiobox-aesthetics not installed|Stem separation is not installed|FluidSynth native library is not installed)\b/;

/** Classify a failed sidecar request by the errors sidecar.ts and server.py raise. */
export function classifySidecarError(err: unknown): SidecarErrorType {
  const message = err instanceof Error ? err.message : String(err);
  if (message.startsWith('Sidecar timeout')) return 'timeout';
  if (message.startsWith('Sidecar busy')) return 'busy';
  if (NOT_INSTALLED.test(message)) return 'not_installed';
  if ((err instanceof SidecarRpcError && err.code === INVALID_PARAMS) || REJECTED_INPUT.test(message)) return 'sidecar_rejected';
  // "… failed: <exception>", internal, parse and unknown-method errors, a crash or a restart
  return 'sidecar_error';
}

/**
 * A fault in the sidecar (a crash, an inference that raised, a hung request), as opposed to a sidecar the user
 * has not installed, one busy with an earlier request, or input it rejected: those are expected, logged as a
 * warning, and keep the span status unset, like the bridge's refused requests.
 */
export function isSidecarRegression(type: SidecarErrorType): boolean {
  return type === 'timeout' || type === 'sidecar_error';
}

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface AnalyzeOptions {
  /** Scale the clip to this integrated loudness (LUFS) before scoring; null/undefined = as rendered. */
  normalizeLufs?: number | null;
}

export interface AestheticsRawResult {
  CE: number;
  CU: number;
  PC: number;
  PQ: number;
  durationSeconds: number;
  modelVersion: string;
  normalizeLufs?: number | null;
  inputLufs?: number | null;
  gainDb?: number;
}

/** Params of the sidecar's analyze_audio method (no model load). */
export interface AnalyzeAudioParams {
  path: string;
  startTime?: number;
  endTime?: number;
  sectionSeconds?: number;
  referencePath?: string;
  referenceStartTime?: number;
  referenceEndTime?: number;
}

/** Params of the sidecar's align method. */
export interface AlignParams {
  referencePath: string;
  path: string;
  maxLagMs?: number;
}

/** Params of the sidecar's verify_edit method. */
export interface VerifyEditParams {
  /** Audio from before the edit */
  referencePath: string;
  /** Audio after the edit */
  path: string;
  /** "identical": only level, delay and polarity may differ; "changed": report the residual without a verdict */
  expect?: 'identical' | 'changed';
  /** 1 = the edit kept the timing; anything else skips the waveform null */
  timeScale?: number;
  maxLagMs?: number;
}

/** Params of the sidecar's chroma method (pitch-class energy, for detect_key and detect_chords). */
export interface ChromaParams {
  path: string;
  /** Seconds into the file */
  startTime?: number;
  endTime?: number;
  /** [start, end] in seconds from startTime: each segment's chroma too (detect_chords) */
  segments?: [number, number][];
}

export interface ChromaResult {
  chroma: number[];
  durationSeconds: number;
  frames: number;
  /** One 12-bin chroma per requested segment (12 zeros for a silent one) */
  segments?: number[][];
}

/** Params of the sidecar's transients method. */
export interface TransientsParams {
  path: string;
  startTime?: number;
  endTime?: number;
  band?: 'full' | 'low' | 'mid' | 'high';
  sensitivity?: number;
  minGapMs?: number;
}

/** Params of the sidecar's detect_pitch method. */
export interface DetectPitchParams {
  path: string;
  startTime?: number;
  endTime?: number;
  key?: string;
  scale?: string;
  strength?: number;
  maxShiftCents?: number;
  engine?: 'auto' | 'swiftf0' | 'yin';
  minNoteMs?: number;
  splitCents?: number;
  /** Also return the voiced pitch frames, one per 24 ms: [time s, fractional MIDI]. */
  withContour?: boolean;
}

/** Params of the sidecar's loudness_curve method. */
export interface LoudnessCurveParams {
  path: string;
  startTime?: number;
  endTime?: number;
  targetLufs?: number;
  toleranceLu?: number;
}

/** Params of the sidecar's stereo_bands method. */
export interface StereoBandsParams {
  path: string;
  startTime?: number;
  endTime?: number;
}

/** Params of the sidecar's masking method: renders of the same range, 2-8 of them. */
export interface MaskingParams {
  tracks: { name: string; path: string }[];
}

/** Params of the sidecar's separate method (Demucs, opt-in). */
export interface SeparateParams {
  path: string;
  outDir: string;
  model?: 'htdemucs' | 'htdemucs_6s';
  stems?: string[];
  startTime?: number;
  endTime?: number;
  /** Refuse audio longer than this (seconds) before loading the model */
  maxSeconds?: number;
}

/** Params of the sidecar's chords method (lv-chordia, opt-in). */
export interface ChordsParams {
  path: string;
  /** Seconds into the file */
  startTime?: number;
  endTime?: number;
  /** Chord vocabulary: submission (default, sevenths and inversions), ismir2017, full */
  vocabulary?: 'submission' | 'ismir2017' | 'full';
}

/** Chord segments from the model: Harte labels ("C:maj", "A:min7", "C:maj/3", "N"), seconds into the file. */
export interface ChordsResult {
  segments: { start: number; end: number; label: string }[];
  durationSeconds: number;
  vocabulary: string;
  seconds: number;
}

export interface VoiceSketchParams {
  path: string;
  startTime?: number;
  endTime?: number;
  mode?: 'auto' | 'melody' | 'drums';
  bpm?: number;
  grid?: number;
  pitchMin?: number;
  pitchMax?: number;
  minNoteMs?: number;
  tempoChangeThreshold?: number;
}

export interface VoiceSketchNote {
  /** Original file seconds, before timing correction. */
  time: number;
  duration: number;
  pitch: number;
  velocity: number;
  confidence: number;
  label?: string;
  /** Quantized quarter notes, relative to tempo.originSeconds. */
  beat: number;
  lengthBeats: number;
}

export interface VoiceSketchResult {
  durationSeconds: number;
  startTime: number;
  mode: string;
  grid: number;
  tempo: {
    bpm: number;
    detectedBpm: number | null;
    confidence: number | null;
    source: 'manual' | 'estimated';
    originSeconds: number;
    alternatives: number[];
    segments: { time: number; beat: number; bpm: number }[];
  };
  chroma: number[];
  melody: VoiceSketchNote[];
  drums: VoiceSketchNote[];
  warnings: string[];
  patterns: { bars: number[]; hits: { beat: number; pitch: number }[] }[];
}

export interface VoiceRenderParams {
  soundfontPath: string;
  outDir: string;
  durationSeconds: number;
  tracks: { name: string; channel: number; program: number; gain: number;
    notes: { time: number; duration: number; pitch: number; velocity: number }[] }[];
}

export interface VoiceRenderResult {
  engine: string;
  sampleRate: number;
  durationSeconds: number;
  gain: number;
  peakDb: number | null;
  soundfontPath: string;
  mixPath: string;
  stems: { name: string; path: string }[];
}

export interface SidecarClient {
  /** True if the sidecar is installed (script + venv exist). Does NOT guarantee it's running. */
  isAvailable(): boolean;
  /** Send an analyze request to the sidecar. Spawns the process if not already running. */
  analyze(wavPath: string, startTime: number, endTime: number, options?: AnalyzeOptions): Promise<AestheticsRawResult>;
  /** Loudness, spectrum and optional reference comparison of a file (no model load). */
  analyzeAudio(params: AnalyzeAudioParams): Promise<Record<string, unknown>>;
  /** Delay and polarity of one file relative to another. */
  align(params: AlignParams): Promise<Record<string, unknown>>;
  /** Checks on an edit's result: compensated null and discontinuity against the audio from before. */
  verifyEdit(params: VerifyEditParams): Promise<Record<string, unknown>>;
  /** Transient (onset) times with strength, dominant band and a tempo estimate. */
  transients(params: TransientsParams): Promise<Record<string, unknown>>;
  /** Sung notes with the shift (cents) that puts each in key. */
  detectPitch(params: DetectPitchParams): Promise<Record<string, unknown>>;
  /** Short-term and momentary loudness over time, loudest/quietest windows, spans over a target. */
  loudnessCurve(params: LoudnessCurveParams): Promise<Record<string, unknown>>;
  /** Stereo correlation and width per frequency band. */
  stereoBands(params: StereoBandsParams): Promise<Record<string, unknown>>;
  /** Where tracks compete for the same third-octave bands. */
  masking(params: MaskingParams): Promise<Record<string, unknown>>;
  /** Whether Demucs is installed (setup-sidecar --with-separation), with the install hint. */
  separationStatus(): Promise<{ installed: boolean; message: string }>;
  /** Split a file into stems (Demucs). Runs for minutes on long audio: pass a timeout. */
  separate(params: SeparateParams, timeoutMs: number): Promise<Record<string, unknown>>;
  /** Numbers about the user's recording; audio made from it is deleted before the answer. */
  measureReference(params: Record<string, unknown>, timeoutMs: number): Promise<Record<string, unknown>>;
  /** 12 pitch-class energies, C first, normalized so the largest is 1. */
  chroma(params: ChromaParams): Promise<ChromaResult>;
  /** Whether the chord model is installed (setup-sidecar --with-chords), with the install hint. */
  chordsStatus(): Promise<{ installed: boolean; message: string }>;
  /** Chord segments of a file (lv-chordia, 2-5x real time on a CPU): pass a timeout. */
  chords(params: ChordsParams, timeoutMs: number): Promise<ChordsResult>;
  /** Local monophonic melody + tentative drums from a voice sketch, up to 120 s. */
  transcribeVoiceSketch(params: VoiceSketchParams): Promise<VoiceSketchResult>;
  /** Offline sampled preview + stems. Requires a local GM SoundFont and FluidSynth library. */
  renderVoiceArrangement(params: VoiceRenderParams): Promise<VoiceRenderResult>;
  /** Terminate the sidecar process. Safe to call even if not running. */
  shutdown(): void;
}

interface PendingRequest {
  resolve: (result: unknown) => void;
  reject: (err: Error) => void;
}

interface JsonRpcResponse {
  jsonrpc: string;
  id: number;
  result?: unknown;
  error?: { code: number; message: string };
}

// ---------------------------------------------------------------------------
// Singleton implementation
// ---------------------------------------------------------------------------

class SidecarClientImpl implements SidecarClient {
  private process: ChildProcess | null = null;
  private pending = new Map<number, PendingRequest>();
  private nextId = 1;
  private lineBuffer = '';
  private restarting = false;
  private restartAttempted = false;
  /** Cached spawn promise — prevents double-spawn on concurrent cold-start calls. */
  private spawnPromise: Promise<void> | null = null;
  /**
   * The sidecar answers one request at a time, so requests are sent one at a time too:
   * a request's timeout then counts its own work, never a long separation queued ahead of it.
   * Waiting is capped by QUEUE_WAIT_MS, so a quick call never hangs for a whole separation.
   */
  private queue: Promise<unknown> = Promise.resolve();
  private activeMethod = '';

  isAvailable(): boolean {
    return existsSync(SIDECAR_SCRIPT_PATH) && existsSync(VENV_PYTHON);
  }

  analyze(wavPath: string, startTime: number, endTime: number, options: AnalyzeOptions = {}): Promise<AestheticsRawResult> {
    const params: Record<string, unknown> = { path: wavPath, startTime, endTime };
    if (options.normalizeLufs != null) params['normalizeLufs'] = options.normalizeLufs;
    return this.call('analyze', params) as Promise<AestheticsRawResult>;
  }

  analyzeAudio(params: AnalyzeAudioParams): Promise<Record<string, unknown>> {
    return this.call('analyze_audio', { ...params }) as Promise<Record<string, unknown>>;
  }

  align(params: AlignParams): Promise<Record<string, unknown>> {
    return this.call('align', { ...params }) as Promise<Record<string, unknown>>;
  }

  verifyEdit(params: VerifyEditParams): Promise<Record<string, unknown>> {
    return this.call('verify_edit', { ...params }) as Promise<Record<string, unknown>>;
  }

  transients(params: TransientsParams): Promise<Record<string, unknown>> {
    return this.call('transients', { ...params }) as Promise<Record<string, unknown>>;
  }

  detectPitch(params: DetectPitchParams): Promise<Record<string, unknown>> {
    return this.call('detect_pitch', { ...params }) as Promise<Record<string, unknown>>;
  }

  loudnessCurve(params: LoudnessCurveParams): Promise<Record<string, unknown>> {
    return this.call('loudness_curve', { ...params }) as Promise<Record<string, unknown>>;
  }

  stereoBands(params: StereoBandsParams): Promise<Record<string, unknown>> {
    return this.call('stereo_bands', { ...params }) as Promise<Record<string, unknown>>;
  }

  masking(params: MaskingParams): Promise<Record<string, unknown>> {
    return this.call('masking', { ...params }) as Promise<Record<string, unknown>>;
  }

  separationStatus(): Promise<{ installed: boolean; message: string }> {
    return this.call('separation_status', {}) as Promise<{ installed: boolean; message: string }>;
  }

  measureReference(params: Record<string, unknown>, timeoutMs: number): Promise<Record<string, unknown>> {
    return this.call('measure_reference', params, Math.max(timeoutMs, ANALYZE_TIMEOUT_MS)) as Promise<Record<string, unknown>>;
  }

  separate(params: SeparateParams, timeoutMs: number): Promise<Record<string, unknown>> {
    return this.call('separate', { ...params }, Math.max(timeoutMs, ANALYZE_TIMEOUT_MS)) as Promise<Record<string, unknown>>;
  }

  chroma(params: ChromaParams): Promise<ChromaResult> {
    return this.call('chroma', { ...params }) as Promise<ChromaResult>;
  }

  chordsStatus(): Promise<{ installed: boolean; message: string }> {
    return this.call('chords_status', {}) as Promise<{ installed: boolean; message: string }>;
  }

  chords(params: ChordsParams, timeoutMs: number): Promise<ChordsResult> {
    return this.call('chords', { ...params }, Math.max(timeoutMs, ANALYZE_TIMEOUT_MS)) as Promise<ChordsResult>;
  }

  transcribeVoiceSketch(params: VoiceSketchParams): Promise<VoiceSketchResult> {
    return this.call('transcribe_voice_sketch', { ...params }, Math.max(120_000, ANALYZE_TIMEOUT_MS)) as Promise<VoiceSketchResult>;
  }

  renderVoiceArrangement(params: VoiceRenderParams): Promise<VoiceRenderResult> {
    return this.call('render_voice_arrangement', { ...params }, Math.max(120_000, params.durationSeconds * 1000)) as Promise<VoiceRenderResult>;
  }

  /**
   * CLIENT span `sidecar/<method>` (JSON-RPC conventions) around the request,
   * plus `reaper.sidecar.request.duration` by `rpc.method` and `error.type`.
   */
  private call(method: string, params: Record<string, unknown>, timeoutMs = ANALYZE_TIMEOUT_MS): Promise<unknown> {
    const startMs = Date.now();
    return getTracer().startActiveSpan(
      `sidecar/${method}`,
      {
        kind: SpanKind.CLIENT,
        attributes: { 'rpc.system': 'jsonrpc', 'rpc.service': 'sidecar', 'rpc.method': method, 'peer.service': 'reaper-mcp-sidecar' },
      },
      async (span) => {
        const metricAttrs: Record<string, string> = { 'rpc.method': method };
        try {
          const result = await this.callUntraced(method, params, timeoutMs);
          const modelVersion = (result as { modelVersion?: unknown } | null)?.modelVersion;
          if (typeof modelVersion === 'string') span.setAttribute('reaper.sidecar.model.version', modelVersion);
          return result;
        } catch (err) {
          const message = err instanceof Error ? err.message : String(err);
          const errorType = classifySidecarError(err);
          const regression = isSidecarRegression(errorType);
          metricAttrs['error.type'] = errorType;
          span.setAttribute('error.type', errorType);
          if (regression) span.setStatus({ code: SpanStatusCode.ERROR, message: redactHome(message) });
          emitLog(regression ? 'error' : 'warn', `Sidecar ${method} failed: ${message}`, {
            'rpc.method': method,
            'error.type': errorType,
          }, { eventName: 'reaper.sidecar.request.failed' });
          noteLoggedFailure(regression);
          throw err;
        } finally {
          span.end();
          getSidecarDurationHistogram().record((Date.now() - startMs) / 1000, metricAttrs);
        }
      },
    );
  }

  private callUntraced(method: string, params: Record<string, unknown>, timeoutMs: number): Promise<unknown> {
    let gaveUp = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const busy = new Promise<never>((_, reject) => {
      timer = setTimeout(() => {
        gaveUp = true;
        reject(new Error(`Sidecar busy: waited ${QUEUE_WAIT_MS / 1000} s behind ${this.activeMethod || 'an earlier request'} — retry when it finishes`));
      }, QUEUE_WAIT_MS);
      timer.unref?.();
    });
    const run = this.queue.then(async () => {
      clearTimeout(timer);
      if (gaveUp) return undefined;
      this.activeMethod = method;
      return this.send(method, params, timeoutMs);
    });
    this.queue = run.catch(() => undefined);
    return Promise.race([run, busy]);
  }

  private async send(method: string, params: Record<string, unknown>, timeoutMs: number): Promise<unknown> {
    if (!this.isAvailable()) {
      throw new Error(
        `Audio understanding sidecar not installed. ${SETUP_SIDECAR_HINT}`
      );
    }

    await this.ensureRunning();

    return new Promise<unknown>((resolve, reject) => {
      const id = this.nextId++;
      // Method names must match keys in the METHODS dict in sidecar/server.py.
      const request = { jsonrpc: '2.0', id, method, params };

      // Timeout watchdog: a hung Python inference (OOM, model corruption,
      // deadlock) must not block the caller forever. On timeout, reject the
      // request and kill the process so the next call gets a fresh sidecar.
      const timer = setTimeout(() => {
        if (this.pending.delete(id)) {
          emitLog('error', `Sidecar ${method}() timed out after ${timeoutMs}ms — killing process`, {
            'reaper.sidecar.timeout_ms': timeoutMs,
          }, { eventName: 'reaper.sidecar.timeout' });
          if (this.process) {
            this.process.kill('SIGKILL');
            this.process = null;
          }
          reject(new Error(
            `Sidecar timeout after ${timeoutMs}ms. Override with REAPER_MCP_SIDECAR_TIMEOUT_MS env var.`
          ));
        }
      }, timeoutMs);

      this.pending.set(id, {
        resolve: (r) => { clearTimeout(timer); resolve(r); },
        reject: (e) => { clearTimeout(timer); reject(e); },
      });

      const line = JSON.stringify(request) + '\n';
      try {
        const proc = this.process;
        if (!proc || !proc.stdin) {
          throw new Error('Sidecar process not running');
        }
        proc.stdin.write(line);
      } catch (err) {
        clearTimeout(timer);
        this.pending.delete(id);
        reject(new Error(`Failed to write to sidecar stdin: ${err instanceof Error ? err.message : String(err)}`));
      }
    });
  }

  shutdown(): void {
    if (this.process) {
      this.process.kill('SIGTERM');
      this.process = null;
    }
    // Reject all pending requests
    for (const [id, { reject }] of this.pending.entries()) {
      reject(new Error('Sidecar shut down'));
      this.pending.delete(id);
    }
  }

  // -------------------------------------------------------------------------
  // Private
  // -------------------------------------------------------------------------

  private async ensureRunning(): Promise<void> {
    if (this.process && !this.process.killed) return;
    // Deduplicate concurrent spawn calls — only one Python process is ever started.
    if (!this.spawnPromise) {
      this.spawnPromise = this.spawn().finally(() => {
        this.spawnPromise = null;
      });
    }
    await this.spawnPromise;
  }

  private async spawn(): Promise<void> {
    // The installed scripts only change when setup-sidecar runs; refresh them from
    // this build so an update never runs an old server.py without its new methods.
    try {
      copySidecarScript(dirname(fileURLToPath(import.meta.url)));
    } catch {
      // No bundled sidecar next to this build: keep the installed copy
    }
    const child = spawn(VENV_PYTHON, [SIDECAR_SCRIPT_PATH], {
      stdio: ['pipe', 'pipe', 'pipe'],
      // Requests and responses are UTF-8; on Windows Python would otherwise use cp1252 and garble
      // non-ASCII paths. PYTHONUTF8 also covers any process the sidecar starts.
      env: { ...process.env, PYTHONUTF8: '1', PYTHONIOENCODING: 'utf-8' },
    });

    if (child.stdout) {
      child.stdout.setEncoding('utf8');
      child.stdout.on('data', (chunk: string) => this.onStdout(chunk));
    }

    if (child.stderr) {
      child.stderr.setEncoding('utf8');
      child.stderr.on('data', (data: string) => {
        process.stderr.write(`[reaper-mcp-sidecar] ${data}`);
      });
    }

    child.on('exit', (code) => {
      // Exit while requests are pending is a crash; otherwise an expected shutdown.
      emitLog(this.pending.size > 0 ? 'error' : 'info', `Sidecar process exited (code ${code})`, {
        'process.exit.code': code ?? -1,
        'reaper.sidecar.pending_requests': this.pending.size,
      }, { eventName: 'reaper.sidecar.exit' });
      this.process = null;
      this.handleProcessDeath();
    });

    child.on('error', (err) => {
      emitLog('error', `Sidecar spawn error: ${err.message}`, {
        'error.type': (err as NodeJS.ErrnoException).code ?? err.name,
        'exception.message': err.message,
      }, { eventName: 'reaper.sidecar.spawn_error' });
      this.process = null;
      this.handleProcessDeath();
    });

    this.process = child;
    this.lineBuffer = '';
    this.restarting = false;
    // Reset the one-shot restart flag so a future crash (after successful calls)
    // can also be retried once rather than failing immediately.
    this.restartAttempted = false;
  }

  private onStdout(chunk: string): void {
    this.lineBuffer += chunk;
    let newlineIdx: number;
    while ((newlineIdx = this.lineBuffer.indexOf('\n')) !== -1) {
      const line = this.lineBuffer.slice(0, newlineIdx).trim();
      this.lineBuffer = this.lineBuffer.slice(newlineIdx + 1);
      if (line) this.onResponse(line);
    }
  }

  private onResponse(line: string): void {
    let response: JsonRpcResponse;
    try {
      response = JSON.parse(line) as JsonRpcResponse;
    } catch {
      emitLog('error', 'Sidecar returned malformed JSON', { 'reaper.sidecar.line': line.slice(0, 512) });
      // Reject all pending with a parse error — we can't tell which request this was for
      for (const [id, { reject }] of this.pending.entries()) {
        reject(new Error(`Sidecar returned malformed JSON: ${line}`));
        this.pending.delete(id);
      }
      return;
    }

    const pending = this.pending.get(response.id);
    if (!pending) {
      emitLog('warn', `Sidecar response for unknown id ${response.id}`);
      return;
    }
    this.pending.delete(response.id);

    if (response.error) {
      pending.reject(new SidecarRpcError(response.error.message, response.error.code));
    } else if (response.result) {
      pending.resolve(response.result);
    } else {
      pending.reject(new Error('Sidecar response missing both result and error fields'));
    }
  }

  private handleProcessDeath(): void {
    if (this.restarting || this.pending.size === 0) {
      // No pending requests — nothing to do
      return;
    }

    if (!this.restartAttempted) {
      // Attempt one restart
      this.restarting = true;
      this.restartAttempted = true;
      emitLog('warn', 'Sidecar crashed; attempting one restart', {}, { eventName: 'reaper.sidecar.restart' });

      this.spawn().then(() => {
        // Replay pending requests on the new process
        for (const [id, { reject }] of this.pending.entries()) {
          // We can't replay them safely — reject and let the caller retry
          reject(new Error('Sidecar restarted; please retry the operation'));
          this.pending.delete(id);
        }
      }).catch((err: Error) => {
        for (const [id, { reject }] of this.pending.entries()) {
          reject(new Error(`Sidecar restart failed: ${err.message}. ${SETUP_SIDECAR_HINT}`));
          this.pending.delete(id);
        }
      });
    } else {
      // Already tried once — fail all pending
      for (const [id, { reject }] of this.pending.entries()) {
        reject(new Error(`Python sidecar unavailable after restart attempt. ${SETUP_SIDECAR_HINT}`));
        this.pending.delete(id);
      }
    }
  }
}

// ---------------------------------------------------------------------------
// Singleton accessor
// ---------------------------------------------------------------------------

let _singleton: SidecarClientImpl | null = null;

/** Returns the singleton sidecar client. Safe to call multiple times. */
export function getSidecarClient(): SidecarClient {
  if (!_singleton) {
    _singleton = new SidecarClientImpl();
  }
  return _singleton;
}

/** Reset the singleton — for testing only. */
export function _resetSidecarClient(): void {
  if (_singleton) {
    _singleton.shutdown();
    _singleton = null;
  }
}
