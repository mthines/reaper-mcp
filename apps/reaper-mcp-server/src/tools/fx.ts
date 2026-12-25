import { z } from 'zod/v4';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { sendCommand } from '../bridge.js';
import { isValue, optionalNumber, optionalText, readLateParams, type ParamReading } from './fx-readback.js';

/** A plugin can have over 1,500 parameters: about 200,000 characters, more than an agent can use */
const DEFAULT_PARAM_LIMIT = 200;

export function registerFxTools(server: McpServer): void {
  server.tool(
    'add_fx',
    'Add an FX plugin to a track by name (e.g. "ReaEQ", "JS: Schwa\'s Spectral Analyzer", "VST: Pro-Q 3")',
    {
      trackIndex: z.coerce.number().int().min(-1).describe('Zero-based track index (-1 = master track)'),
      fxName: z.string().describe('FX plugin name (partial match supported)'),
      position: z.coerce.number().int().optional().describe('0-based slot to insert at (0 = first); -1 or omit to append'),
    },
    async ({ trackIndex, fxName, position }) => {
      const res = await sendCommand('add_fx', { trackIndex, fxName, position: position ?? -1 });
      if (!res.success) {
        return { content: [{ type: 'text', text: `Error: ${res.error}` }], isError: true };
      }
      return { content: [{ type: 'text', text: JSON.stringify(res.data, null, 2) }] };
    }
  );

  server.tool(
    'remove_fx',
    'Remove an FX plugin from a track by its index in the FX chain',
    {
      trackIndex: z.coerce.number().int().min(-1).describe('Zero-based track index (-1 = master track)'),
      fxIndex: z.coerce.number().int().min(0).describe('Zero-based FX index in the chain'),
    },
    async ({ trackIndex, fxIndex }) => {
      const res = await sendCommand('remove_fx', { trackIndex, fxIndex });
      if (!res.success) {
        return { content: [{ type: 'text', text: `Error: ${res.error}` }], isError: true };
      }
      return { content: [{ type: 'text', text: `Removed FX ${fxIndex} from track ${trackIndex}` }] };
    }
  );

  server.tool(
    'get_fx_parameters',
    'List parameters of an FX plugin with current values and ranges. Supports filtering by name pattern, changed-only filter, and pagination. Without a limit at most 200 come back (hasMore tells): filter a plugin with more by name. For a quick summary of active EQ bands or compressor settings, use analyze_fx instead.',
    {
      trackIndex: z.coerce.number().int().min(-1).describe('Zero-based track index (-1 = master track)'),
      fxIndex: z.coerce.number().int().min(0).describe('Zero-based FX index in the chain'),
      namePattern: z.string().optional().describe('Filter params by name (case-insensitive substring, e.g. "Gain", "Band 1"; when no name has it as it stands, every word of it in any place)'),
      changedOnly: z.boolean().optional().describe('Only return params that appear non-default (value differs from minimum or formatted value suggests activity), without those of a switched-off module or band'),
      includeOptions: z.boolean().optional().describe('Add the named choices of stepped parameters (e.g. filter shapes) with the value each stands for'),
      offset: z.coerce.number().int().min(0).optional().describe('Skip first N matching params (default 0)'),
      limit: z.coerce.number().int().min(1).optional().describe('Max params to return (default 200)'),
    },
    async ({ trackIndex, fxIndex, namePattern, changedOnly, includeOptions, offset, limit = DEFAULT_PARAM_LIMIT }) => {
      const res = await sendCommand('get_fx_parameters', {
        trackIndex, fxIndex, namePattern, changedOnly, includeOptions, offset, limit,
      });
      if (!res.success) {
        return { content: [{ type: 'text', text: `Error: ${res.error}` }], isError: true };
      }
      return { content: [{ type: 'text', text: JSON.stringify(res.data, null, 2) }] };
    }
  );

  server.tool(
    'analyze_fx',
    'Analyze an FX plugin and return a compact summary: FX name, preset, and notable (non-default) parameters. For EQ plugins, detects active bands with frequency/gain/Q/shape. For compressors, extracts threshold/ratio/attack/release/makeup. For other plugins, settings of modules and bands that are switched off are left out; switchedOff names those switches. Use this before get_fx_parameters to understand what a plugin is doing without reading 500+ parameters.',
    {
      trackIndex: z.coerce.number().int().min(-1).describe('Zero-based track index (-1 = master track)'),
      fxIndex: z.coerce.number().int().min(0).describe('Zero-based FX index in the chain'),
    },
    async ({ trackIndex, fxIndex }) => {
      const res = await sendCommand('analyze_fx', { trackIndex, fxIndex });
      if (!res.success) {
        return { content: [{ type: 'text', text: `Error: ${res.error}` }], isError: true };
      }
      return { content: [{ type: 'text', text: JSON.stringify(res.data, null, 2) }] };
    }
  );

  server.tool(
    'set_fx_parameter',
    'Set a specific FX parameter value (normalized 0.0–1.0 for most plugins; use the parameter maxValue from get_fx_parameters when it is above 1). Returns the value the plugin took, which it may have clamped or snapped, and the text it shows for it (e.g. "-7.5", "703.3"): check that text against what you meant. Name the parameter by paramIndex or paramName, and a choice by value or valueText',
    {
      trackIndex: z.coerce.number().int().min(-1).describe('Zero-based track index (-1 = master track)'),
      fxIndex: z.coerce.number().int().min(0).describe('Zero-based FX index in the chain'),
      paramIndex: optionalNumber(z.coerce.number().int().min(0)).describe('Zero-based parameter index'),
      paramName: optionalText().describe('Instead of paramIndex: the whole name as get_fx_parameters gives it, in any case'),
      valueText: optionalText().describe('Instead of value, for a parameter with named choices: the choice as the plugin shows it (e.g. "On", "Low Shelf")'),
      value: optionalNumber(z.coerce.number()).describe('Parameter value: normalized 0.0–1.0 for most plugins; a few use their own range (ReaComp Threshold/Wet/Dry 0–2 linear gain, JSFX raw slider values). Check minValue/maxValue from get_fx_parameters'),
    },
    async ({ trackIndex, fxIndex, paramIndex: index, paramName, value: number, valueText }) => {
      const res = await sendCommand('set_fx_parameter', { trackIndex, fxIndex, paramIndex: index, paramName, value: number, valueText });
      if (!res.success) {
        return { content: [{ type: 'text', text: `Error: ${res.error}` }], isError: true };
      }
      const done = (res.data ?? {}) as { paramIndex?: number; name?: string; asked?: number } & ParamReading;
      const paramIndex = index ?? done.paramIndex ?? 0;
      const value = number ?? done.asked ?? 0;
      const wasLate = done.unconfirmed;
      if (wasLate) await readLateParams([{ ...done, trackIndex, fxIndex, paramIndex, asked: value }], (_, now) => Object.assign(done, now));
      // A bridge from before the read-back answers with the request only
      const { value: read = value, formatted, unconfirmed } = done;
      const param = `${paramIndex}${index === undefined && done.name ? ` "${done.name}"` : ''}`;
      const changed = !isValue(read, value);
      const now = `${Number(read.toPrecision(6))}${formatted ? ` (shown as "${formatted}")` : ''}`;
      const text = unconfirmed
        ? `Set FX ${fxIndex} param ${param} to ${value}, but it still reads ${now}: the plugin refused it or applies it a moment later. Read it again with get_fx_parameters`
        : `Set FX ${fxIndex} param ${param} = ${now}${changed ? wasLate ? `, not the requested ${value}` : `; the plugin changed the requested ${value}` : ''}`;
      return { content: [{ type: 'text', text }] };
    }
  );

  server.tool(
    'set_fx_enabled',
    'Enable or disable (bypass) an FX plugin on a track',
    {
      trackIndex: z.coerce.number().int().min(-1).describe('Zero-based track index (-1 = master track)'),
      fxIndex: z.coerce.number().int().min(0).describe('Zero-based FX index in the chain'),
      enabled: z.coerce.number().int().min(0).max(1).describe('1 = enabled, 0 = disabled (bypassed)'),
    },
    async ({ trackIndex, fxIndex, enabled }) => {
      const res = await sendCommand('set_fx_enabled', { trackIndex, fxIndex, enabled });
      if (!res.success) {
        return { content: [{ type: 'text', text: `Error: ${res.error}` }], isError: true };
      }
      return { content: [{ type: 'text', text: `FX ${fxIndex} on track ${trackIndex} ${enabled ? 'enabled' : 'disabled'}` }] };
    }
  );

  server.tool(
    'set_fx_offline',
    'Set an FX plugin online or offline. Offline FX uses no CPU but preserves settings.',
    {
      trackIndex: z.coerce.number().int().min(-1).describe('Zero-based track index (-1 = master track)'),
      fxIndex: z.coerce.number().int().min(0).describe('Zero-based FX index in the chain'),
      offline: z.coerce.number().int().min(0).max(1).describe('1 = offline, 0 = online'),
    },
    async ({ trackIndex, fxIndex, offline }) => {
      const res = await sendCommand('set_fx_offline', { trackIndex, fxIndex, offline });
      if (!res.success) {
        return { content: [{ type: 'text', text: `Error: ${res.error}` }], isError: true };
      }
      return { content: [{ type: 'text', text: `FX ${fxIndex} on track ${trackIndex} set ${offline ? 'offline' : 'online'}` }] };
    }
  );
}
