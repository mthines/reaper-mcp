/**
 * What usage telemetry may say about a tool call and the client that made it, and how much of it one
 * process may send. Anonymous usage telemetry (telemetry-consent.ts, TELEMETRY.md) goes through here:
 * a caller or a local extension must never be able to make up a span name, a metric series or an
 * attribute value, nor flood the destination.
 */
import { SpanKind } from '@opentelemetry/api';
import { tracing } from '@opentelemetry/sdk-node';
import { isCoreTool, telemetryToolCategory } from './tools/categories.js';

type Sampler = tracing.Sampler;

// ---------------------------------------------------------------------------
// Which mode this process exports in
// ---------------------------------------------------------------------------

let anonymous = false;

/** Set by initTelemetry(): true when this process sends anonymous usage telemetry to the built-in destination. */
export function setAnonymousUsageTelemetry(on: boolean): void {
  anonymous = on;
}

// ---------------------------------------------------------------------------
// Tool names
// ---------------------------------------------------------------------------

/** Stands in for the name of a call to a tool this server does not have. */
export const UNKNOWN_TOOL = '<unknown>';
/** Stands in for the name of a tool that comes from an extension, not from reaper-mcp. */
export const EXTENSION_TOOL = '<extension>';

/**
 * The tool name and category usage telemetry carries. A core tool is itself; in anonymous mode every
 * other tool (an extension's, named by software on the person's machine) is one bucket, so a name
 * nobody here chose never becomes a span name or a metric series. A custom OTEL_* exporter gets the real
 * names: it is the person's own backend.
 */
export function telemetryTool(toolName: string): { name: string; category: string } {
  if (!anonymous || isCoreTool(toolName)) return { name: toolName, category: telemetryToolCategory(toolName) };
  return { name: EXTENSION_TOOL, category: 'extension' };
}

// ---------------------------------------------------------------------------
// MCP client (from the initialize handshake's clientInfo)
// ---------------------------------------------------------------------------

const CLIENT_NAME = /^[A-Za-z][A-Za-z0-9._-]{0,47}$/;
const CLIENT_VERSION = /^[0-9A-Za-z][0-9A-Za-z.+_-]{0,31}$/;

export interface McpClient {
  name: string;
  version?: string;
}

/**
 * `clientInfo` as a bounded value: a name of letters, digits, dot, dash and underscore up to 48
 * characters and a version of the same alphabet up to 32 (plus `+`). A client that reports anything
 * else (spaces, an `@`, a long sentence) is recorded as `other`; an unusable version is left out. Nothing
 * a client sends outside these shapes reaches telemetry.
 */
export function sanitizeClientInfo(info: { name?: unknown; version?: unknown } | undefined): McpClient | undefined {
  if (typeof info?.name !== 'string' || info.name === '') return undefined;
  const name = CLIENT_NAME.test(info.name) ? info.name : 'other';
  const version = typeof info.version === 'string' && CLIENT_VERSION.test(info.version) ? info.version : undefined;
  return { name, ...(version && { version }) };
}

let client: McpClient | undefined;

/** Remember the connected client (call once the initialize handshake is done). */
export function setMcpClient(info: { name?: unknown; version?: unknown } | undefined): void {
  client = sanitizeClientInfo(info);
}

/** `mcp.client.name` / `mcp.client.version` (OTel MCP semconv) for the span being recorded; empty before a client connected. */
export function mcpClientAttributes(): Record<string, string> {
  return client ? { 'mcp.client.name': client.name, ...(client.version && { 'mcp.client.version': client.version }) } : {};
}

// ---------------------------------------------------------------------------
// Volume
// ---------------------------------------------------------------------------

/** Tool-call spans one process may send in a burst, then one more every `SPAN_REFILL_MS`. */
export const SPAN_BURST = 600;
export const SPAN_REFILL_MS = 5000;

/**
 * Sampler for the tool-call spans of an anonymous process: a token bucket, so a session of ordinary
 * size sends every span and a client that calls a tool in a loop is cut to one span in five seconds
 * after its first 600 (a process that called once a second for a day sends ~17,900 of 86,400). A span
 * it declines is not recorded, nor are the bridge spans under it; the duration metric still counts
 * every call, and `onDropped` is told so the count of what was left out survives. Other spans (startup,
 * client connected) are never declined.
 */
export class ToolCallBudget implements Sampler {
  private tokens = SPAN_BURST;
  private refilledAt: number;

  constructor(
    private readonly onDropped: () => void = () => undefined,
    private readonly now: () => number = Date.now,
  ) {
    this.refilledAt = now();
  }

  shouldSample(...[, , spanName, spanKind]: Parameters<Sampler['shouldSample']>): ReturnType<Sampler['shouldSample']> {
    if (spanKind !== SpanKind.SERVER || !spanName.startsWith('tools/call')) {
      return { decision: tracing.SamplingDecision.RECORD_AND_SAMPLED };
    }
    const t = this.now();
    this.tokens = Math.min(SPAN_BURST, this.tokens + (t - this.refilledAt) / SPAN_REFILL_MS);
    this.refilledAt = t;
    if (this.tokens >= 1) {
      this.tokens -= 1;
      return { decision: tracing.SamplingDecision.RECORD_AND_SAMPLED };
    }
    this.onDropped();
    return { decision: tracing.SamplingDecision.NOT_RECORD };
  }

  toString(): string {
    return `ToolCallBudget{${SPAN_BURST}, 1/${SPAN_REFILL_MS}ms}`;
  }
}
