import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { LoggedTool } from '@reaper-mcp/protocol';
import { logToolResult } from './tool-log.js';
import { isSidecarMissing, sidecarMissingLog } from './sidecar-hint.js';
import { SpanKind, SpanStatusCode } from '@opentelemetry/api';
import { getTracer, emitLog, exceptionAttributes, getToolDurationHistogram, getUnknownToolCounter, redactHome } from './telemetry.js';
import { EXTENSION_TOOL, UNKNOWN_TOOL, mcpClientAttributes, telemetryTool } from './tool-telemetry.js';
import { classifyBridgeError, isSystemError } from './bridge.js';
import { collectPageLinks, withPageLink } from './page-link.js';
import { trackCallOutcome } from './call-outcome.js';
import { withNotices } from './notices.js';
import { registerProjectTools } from './tools/project.js';
import { registerTrackTools } from './tools/tracks.js';
import { registerFxTools } from './tools/fx.js';
import { registerMeterTools } from './tools/meters.js';
import { registerTransportTools } from './tools/transport.js';
import { registerPhoneRemoteTools } from './tools/phone-remote.js';
import { registerDiscoveryTools } from './tools/discovery.js';
import { registerPresetTools } from './tools/presets.js';
import { registerSnapshotTools } from './tools/snapshots.js';
import { registerRoutingTools } from './tools/routing.js';
import { registerStructureTools, registerRoutingSetters } from './tools/structure.js';
import { registerAnalysisTools } from './tools/analysis.js';
import { registerMidiTools } from './tools/midi.js';
import { registerMediaTools } from './tools/media.js';
import { registerSelectionTools } from './tools/selection.js';
import { registerRecordingTools } from './tools/recording.js';
import { registerMarkerTools } from './tools/markers.js';
import { registerTempoTools } from './tools/tempo.js';
import { registerEnvelopeTools } from './tools/envelopes.js';
import { registerBatchTools } from './tools/batch.js';
import { registerPlanTools } from './tools/plan.js';
import { registerActionTools } from './tools/actions.js';
import { registerItemTools } from './tools/items.js';
import { registerArrangeTools } from './tools/arrange.js';
import { registerFxHousekeepingTools } from './tools/fx-housekeeping.js';
import { registerCategoryTools, setVisibleCategories } from './tools/categories.js';
import { blockedTools, resolveProfile, type Profile } from './profile.js';
import { registerAestheticsTools } from './tools/aesthetics.js';
import { registerOfflineTools } from './tools/offline.js';
import { registerTransientTools } from './tools/transients.js';
import { registerPitchTools } from './tools/pitch.js';
import { registerMixcheckTools } from './tools/mixcheck.js';
import { registerMixingTools } from './tools/mixing.js';
import { registerAlignTools } from './tools/align.js';
import { registerCompositionTools } from './tools/composition.js';
import { registerDrumGridTools } from './tools/drum-grid.js';
import { registerNoteGridTools } from './tools/note-grid.js';
import { registerReferenceTools } from './tools/reference.js';
import { registerVoiceSketchTools } from './tools/voice-sketch.js';
import { registerKnowledgeTools } from './tools/knowledge.js';
import { registerPluginResearchTools } from './tools/plugin-research.js';
import { registerJsfxTools } from './tools/jsfx.js';
import { registerPluginBuildTools } from './tools/plugin-build.js';
import { annotateTools } from './tool-annotations.js';

// Cap for free-text error messages on span status (full text goes to the log).
const MAX_STATUS_MESSAGE = 256;

/**
 * The failure message of every failed tool call, as the agent got it (home directory
 * redacted, capped). A refused request leaves the span status unset, which carries no
 * description, so this is the one place its text is on the span. Free text can name
 * tracks, plugins or paths: the anonymized usage telemetry drops it (not in
 * ALLOWED_SPAN_ATTRIBUTES, telemetry-consent.ts); a custom OTEL_* exporter gets it.
 */
const TOOL_ERROR_MESSAGE = 'reaper.tool.error.message';

/**
 * Which missing setup step made a tool call fail, as a closed value usage telemetry keeps
 * (`reaper.tool.error.cause`, in ALLOWED_SPAN_ATTRIBUTES): the Python sidecar is not installed, the
 * bridge is not running, or REAPER runs an older bridge. Undefined for every other failure. A missing
 * sidecar has no span of its own (tools check for it before calling it), so without this it shows only
 * as a bare `tool_error`.
 */
export type ToolErrorCause =
  | 'sidecar_not_installed'
  | 'bridge_not_running'
  | 'bridge_outdated'
  | SaveProjectErrorCause;

/**
 * Why save_project was refused, as a closed value (messages come from M.save in reaper/mcp_project_lib.lua).
 * Safe to export: it names the rule that refused the save, never the path or the project.
 */
export type SaveProjectErrorCause =
  | 'project_never_saved'
  | 'path_not_rpp'
  | 'path_not_absolute'
  | 'directory_missing'
  | 'target_exists'
  | 'file_not_written';

export function saveProjectErrorCause(text: string): SaveProjectErrorCause | undefined {
  const t = text.replace(/^Error:\s*/, '');
  if (t.startsWith('refused: the project was never saved')) return 'project_never_saved';
  if (t.startsWith('path must end in .rpp')) return 'path_not_rpp';
  if (t.startsWith('path must be absolute')) return 'path_not_absolute';
  if (/^directory .* does not exist/.test(t)) return 'directory_missing';
  if (/^refused: .* already exists/.test(t)) return 'target_exists';
  if (t.startsWith('save failed:')) return 'file_not_written';
  return undefined;
}

export function toolErrorCause(text: string, toolName?: string): ToolErrorCause | undefined {
  if (toolName === 'save_project') {
    const saveCause = saveProjectErrorCause(text);
    if (saveCause) return saveCause;
  }
  // Every tool's sidecar check says one of these (SIDECAR_NOT_INSTALLED_MSG, "needs the Python sidecar")
  if (isSidecarMissing(text)) return 'sidecar_not_installed';
  const type = classifyBridgeError(text.replace(/^Error:\s*/, ''));
  return type === 'bridge_not_running' || type === 'bridge_outdated' ? type : undefined;
}

/**
 * Wraps server.tool() so every tool callback runs inside a SERVER span that
 * follows the OTel MCP semantic conventions: `tools/call {tool}` with
 * `mcp.method.name`, `gen_ai.tool.name`, `reaper.tool.category`, `mcp.client.name`/`.version`,
 * `jsonrpc.request.id`, and `error.type`
 * (`tool_error` when the result has `isError`) with the failure message in
 * `reaper.tool.error.message`. The span parents the CLIENT
 * bridge spans: tool invocation → bridge command → REAPER response. In anonymous usage telemetry the
 * tool name is the core tool's own, never one an extension chose (`telemetryTool`).
 *
 * Also records `mcp.server.operation.duration` per call.
 */
export function instrumentToolHandlers(server: McpServer): void {
  const originalTool = server.tool.bind(server);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  server.tool = (...args: any[]) => {
    const toolName = args[0] as string;

    // The callback is always the last argument
    const cbIndex = args.length - 1;
    const originalCb = args[cbIndex] as (...cbArgs: unknown[]) => Promise<unknown>;

    args[cbIndex] = async (...cbArgs: unknown[]) => {
      // The SDK passes RequestHandlerExtra as the last callback argument.
      const extra = cbArgs[cbArgs.length - 1] as { requestId?: string | number; sessionId?: string } | undefined;
      const startMs = Date.now();
      const label = telemetryTool(toolName);
      const metricAttrs: Record<string, string> = {
        'mcp.method.name': 'tools/call',
        'gen_ai.tool.name': label.name,
        'network.transport': 'pipe',
      };

      return getTracer().startActiveSpan(
        `tools/call ${label.name}`,
        {
          kind: SpanKind.SERVER,
          attributes: {
            ...metricAttrs,
            'gen_ai.operation.name': 'execute_tool',
            'reaper.tool.category': label.category,
            ...mcpClientAttributes(),
            ...(extra?.requestId != null && { 'jsonrpc.request.id': String(extra.requestId) }),
            ...(extra?.sessionId && { 'mcp.session.id': extra.sessionId }),
          },
        },
        async (span) => {
          try {
            const { result: collected, outcome } = await trackCallOutcome(() => collectPageLinks(() => originalCb(...cbArgs)));
            // Pending notices (notices.ts: an updated bridge, a newer release) ride on the first result
            const result = withNotices(withPageLink(collected.result, collected.links));
            const res = result as { isError?: boolean; content?: { text?: string }[] };
            if (res?.isError) {
              // Tool-level failure reported to the client (semconv: error.type=tool_error).
              // A refused request ("Track 9 not found") leaves the status unset, like an
              // HTTP 4xx; only a regression in a bridge or sidecar call below (or a bridge
              // system error the tool passed on in its message) marks the span as failed.
              const errorText = res.content?.[0]?.text ?? 'Tool error';
              const message = redactHome(errorText).slice(0, MAX_STATUS_MESSAGE);
              const regression =
                outcome.regression || isSystemError(classifyBridgeError(errorText.replace(/^Error:\s*/, '')));
              metricAttrs['error.type'] = 'tool_error';
              span.setAttribute('error.type', 'tool_error');
              span.setAttribute(TOOL_ERROR_MESSAGE, message);
              const cause = toolErrorCause(errorText, toolName);
              if (cause) span.setAttribute('reaper.tool.error.cause', cause);
              // A tool checks for the sidecar before calling it, so nothing logged this on the bridge page:
              // do it here, in one line the page turns into a notice with the fix
              if (cause === 'sidecar_not_installed' && !outcome.pageLogged) {
                logToolResult(toolName as LoggedTool, {}, startMs, null, sidecarMissingLog(errorText));
              }
              if (regression) span.setStatus({ code: SpanStatusCode.ERROR, message });
              // The bridge or sidecar call below logged its own failure; log only one nothing logged
              // (the tool's own validation, a failure it composed from several answers).
              if (!outcome.logged) {
                emitLog(
                  regression ? 'error' : 'warn',
                  `Tool ${toolName} failed: ${message}`,
                  {
                    'gen_ai.tool.name': toolName,
                    'error.type': 'tool_error',
                    ...(cause && { 'reaper.tool.error.cause': cause }),
                  },
                  { eventName: 'reaper.tool.failed' },
                );
              }
            }
            return result;
          } catch (err) {
            // An extension's error class name is text from software on the person's machine: one word instead
            const errorType = label.name === EXTENSION_TOOL ? 'exception' : err instanceof Error ? err.name : 'Error';
            const message = redactHome(err instanceof Error ? `${err.name}: ${err.message}` : String(err));
            metricAttrs['error.type'] = errorType;
            span.setAttribute('error.type', errorType);
            span.setAttribute(TOOL_ERROR_MESSAGE, message.slice(0, MAX_STATUS_MESSAGE));
            span.setStatus({ code: SpanStatusCode.ERROR, message });
            emitLog('error', `Tool ${toolName} threw`, {
              'gen_ai.tool.name': toolName,
              'error.type': errorType,
              ...exceptionAttributes(err),
            });
            throw err;
          } finally {
            span.end();
            getToolDurationHistogram().record((Date.now() - startMs) / 1000, metricAttrs);
          }
        },
      );
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return (originalTool as any)(...args);
  };
}

type RawToolCall = (request: { params?: { name?: unknown } }, extra: unknown) => Promise<unknown>;

/**
 * Count a `tools/call` for a tool this server does not have. The SDK answers it with an error result
 * without running any tool callback, so `instrumentToolHandlers` never sees it (an unknown name has no
 * span of its own there). It is recorded in one bounded form: a counter without attributes, and one
 * `tools/call <unknown>` span with `error.type=unknown_tool` and the client's name, so a maintainer can
 * tell which client keeps asking. The requested name is never recorded: it is the caller's, and in
 * anonymous telemetry the span budget (tool-telemetry.ts) keeps a loop of these from flooding.
 */
export function instrumentUnknownToolCalls(server: McpServer): void {
  // SDK internals: when a later SDK renames them, only this count is lost, the server still starts
  const handlers = (server.server as unknown as { _requestHandlers?: unknown })._requestHandlers;
  const registered = (server as unknown as { _registeredTools?: unknown })._registeredTools;
  if (!(handlers instanceof Map) || typeof registered !== 'object' || registered === null) return;
  const original = handlers.get('tools/call') as RawToolCall | undefined;
  if (!original) return;
  handlers.set('tools/call', (request: Parameters<RawToolCall>[0], extra: unknown) => {
    const name = request.params?.name;
    if (typeof name !== 'string' || !Object.hasOwn(registered, name)) {
      getUnknownToolCounter().add(1);
      getTracer()
        .startSpan('tools/call <unknown>', {
          kind: SpanKind.SERVER,
          attributes: {
            'mcp.method.name': 'tools/call',
            'gen_ai.tool.name': UNKNOWN_TOOL,
            'gen_ai.operation.name': 'execute_tool',
            'network.transport': 'pipe',
            'error.type': 'unknown_tool',
            ...mcpClientAttributes(),
          },
        })
        .end();
    }
    return original(request, extra);
  });
}

/** Skip registering the tools a profile leaves out; everything else (own tools, extensions) goes through. */
function applyProfile(server: McpServer, profile: Profile): void {
  setVisibleCategories(profile.categories);
  const blocked = blockedTools(profile.categories);
  if (blocked.size === 0) return;
  const register = server.tool.bind(server);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (server as any).tool = (...args: any[]) => (blocked.has(args[0] as string) ? undefined : (register as any)(...args));
}

export function createServer(profile: Profile = resolveProfile()): McpServer {
  const server = new McpServer({
    name: 'reaper-mcp',
    version: '0.1.0',
  });

  // Wrap server.tool() before any tools register
  instrumentToolHandlers(server);
  applyProfile(server, profile);

  registerProjectTools(server);
  registerTrackTools(server);
  registerFxTools(server);
  registerMeterTools(server);
  registerTransportTools(server);
  registerPhoneRemoteTools(server);
  registerDiscoveryTools(server);
  registerPresetTools(server);
  registerSnapshotTools(server);
  registerRoutingTools(server);
  registerRoutingSetters(server);
  registerStructureTools(server);
  registerAnalysisTools(server);
  registerMidiTools(server);
  registerMediaTools(server);
  registerSelectionTools(server);
  registerRecordingTools(server);
  registerMarkerTools(server);
  registerTempoTools(server);
  registerEnvelopeTools(server);
  registerBatchTools(server);
  registerPlanTools(server);
  registerActionTools(server);
  registerItemTools(server);
  registerArrangeTools(server);
  registerFxHousekeepingTools(server);
  registerCategoryTools(server);
  registerAestheticsTools(server);
  registerOfflineTools(server);
  registerTransientTools(server);
  registerPitchTools(server);
  registerMixcheckTools(server);
  registerMixingTools(server);
  registerAlignTools(server);
  registerCompositionTools(server);
  registerDrumGridTools(server);
  registerNoteGridTools(server);
  registerReferenceTools(server);
  registerVoiceSketchTools(server);
  registerKnowledgeTools(server);
  registerPluginResearchTools(server);
  registerJsfxTools(server);
  registerPluginBuildTools(server);

  annotateTools(server);
  instrumentUnknownToolCalls(server);

  return server;
}
