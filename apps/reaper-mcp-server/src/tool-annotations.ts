import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';

/**
 * MCP tool annotations (`title`, `readOnlyHint`, `destructiveHint`) for every core tool, applied once after
 * registration so a new tool is covered by its name alone. Claude's connector directory requires them
 * (https://claude.com/docs/connectors/building/submission), and clients use them to decide what needs approval.
 *
 * Three kinds, and the MCP default for `destructiveHint` is true, so each kind sets both hints:
 * - read: inspects or measures; changes nothing the user would call an edit. The meter, loudness, spectrum and
 *   masking tools may insert and remove a helper meter on a track or render a temporary file; like the bridge's own
 *   read-only allowlist (`readonly_allows()`), they count as reads.
 * - additive: writes, but every write is one undo point (`undo_project`) and nothing is deleted or replaced wholesale.
 * - destructive: deletes, clears, replaces whole state, overwrites a file, or runs anything the user chose at call time.
 */
export interface ToolKind {
  readOnlyHint: boolean;
  destructiveHint: boolean;
  idempotentHint?: boolean;
  openWorldHint: boolean;
}

const READ_PREFIXES = ['get_', 'list_', 'read_', 'analyze_', 'search_', 'detect_', 'measure_'];
const READ_EXTRA = new Set([
  'measure_masking', 'measure_track_alignment', 'verify_edit', 'snapshot_list',
  // Category tools only change which tools are described, never the project
  'enable_tool_category', 'disable_tool_category',
]);

const DESTRUCTIVE_PREFIXES = ['delete_', 'remove_'];
const DESTRUCTIVE_EXTRA = new Set([
  'clear_envelope', 'undo_project', 'redo_project', 'run_action', 'run_plan', 'save_project', 'render_project',
  'render_versions', 'snapshot_restore', 'snapshot_delete', 'load_fx_chain', 'process_items',
  'freeze_tracks', 'unfreeze_tracks', 'apply_fx_to_items',
  // replace a saved file (`overwrite`) or existing points / stretch markers wholesale
  'save_fx_chain', 'save_track_template', 'create_transient_automation', 'quantize_audio', 'align_audio_to_guide',
  'edit_stretch_markers',
]);

/** Words a plain capitalisation would get wrong. */
const WORDS: Record<string, string> = {
  fx: 'FX', midi: 'MIDI', cc: 'CC', pc: 'PC', lufs: 'LUFS', jsfx: 'JSFX', rfx: 'RfxChain', fxchain: 'FX chain',
  pcm: 'PCM', rpp: 'RPP', hlx: 'HLX',
};

export function toolTitle(name: string): string {
  const words = name.split('_').map((w) => WORDS[w] ?? w);
  const text = words.join(' ');
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Tools that reach a service outside the user's machine (LoreKit's built-in knowledge, read-only). */
const OPEN_WORLD = new Set(['list_builtin_knowledge', 'get_builtin_knowledge']);

export function toolKind(name: string): ToolKind {
  const kind = baseKind(name);
  return OPEN_WORLD.has(name) ? { ...kind, openWorldHint: true } : kind;
}

function baseKind(name: string): ToolKind {
  if (DESTRUCTIVE_EXTRA.has(name) || DESTRUCTIVE_PREFIXES.some((p) => name.startsWith(p))) {
    return { readOnlyHint: false, destructiveHint: true, openWorldHint: false };
  }
  if (READ_EXTRA.has(name) || READ_PREFIXES.some((p) => name.startsWith(p))) {
    return { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };
  }
  return { readOnlyHint: false, destructiveHint: false, openWorldHint: false };
}

type Registered = { title?: string; annotations?: Record<string, unknown> };

/**
 * Give every registered tool a title and the annotations of its kind. Hints a tool set itself win, so one tool can
 * deviate from the table with its own `server.tool(name, description, schema, annotations, cb)`.
 */
export function annotateTools(server: McpServer, only?: readonly string[]): void {
  const tools = (server as unknown as { _registeredTools: Record<string, Registered> })._registeredTools;
  for (const [name, tool] of Object.entries(tools)) {
    if (only && !only.includes(name)) continue;
    tool.title ??= toolTitle(name);
    tool.annotations = { title: tool.title, ...toolKind(name), ...tool.annotations };
  }
}
