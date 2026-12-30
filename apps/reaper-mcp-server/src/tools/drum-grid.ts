/**
 * drum_grid_to_midi: a drum grid (the form influence patterns are stored and written in) to a
 * .mid file for one kit's note map. Server only, no REAPER: import_midi_file places the file.
 */

import { z } from 'zod/v4';
import { randomUUID } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { extname, isAbsolute, join } from 'node:path';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { drumGrid, GM_NOTE_MAP } from '../drum-grid.js';
import { drumStats } from '../drum-stats.js';
import { writeSmf } from '../smf.js';

const pitch = z.coerce.number().int().min(0).max(127);

export function registerDrumGridTools(server: McpServer): void {
  server.tool(
    'drum_grid_to_midi',
    'Turn a drum grid into a .mid file on the kit\'s note map, then place it with import_midi_file. A grid is one or ' +
    'more blocks (bare, or ```drum-grid fences in Markdown): "meter: 7/8", "step: 1/16" (1/4 1/8 1/16 1/32, add t for ' +
    'triplets), optional "repeat: 4", "velocity: x=90-106 g=22-40" (or velocity.snare: ...), "timing.snare: +4..+10" (ms), ' +
    'then one lane per drum: "kick | x... ..x. .... .... | x... .... |". Each bar between | holds exactly one bar of steps; ' +
    'spaces are ignored. Symbols: . rest, X accent, x normal, o medium, g ghost, f flam, r two hits in one step. ' +
    `Without noteMap the General MIDI names are used: ${Object.keys(GM_NOTE_MAP).join(', ')}. ` +
    'A wrong step count or a drum the map lacks refuses the whole grid. The answer holds `characteristics`, the part ' +
    'measured by the ids of the influence checklists (knowledge/reference/influences-drums.md), to compare with a profile\'s targets.',
    {
      grid: z.string().min(1).max(100_000).describe('The grid text'),
      noteMap: z.record(z.string(), z.union([pitch, z.array(pitch).min(1)])).optional().describe(
        'The kit\'s own map, lane name → MIDI note, from its plugin record, e.g. {"kick":[24,23],"snare":26}. ' +
        'A list alternates on consecutive fast hits (double kick). Every lane in the grid must be in it'),
      bpm: z.coerce.number().min(20).max(400).optional().describe('Project tempo; needed only when the grid states timing in ms'),
      seed: z.coerce.number().int().optional().describe('Seed for velocity and timing within their ranges (default 1)'),
      outputPath: z.string().optional().describe('Absolute .mid path to create (default: a new file in the temp folder)'),
    },
    async ({ grid, noteMap, bpm, seed, outputPath }) => {
      const fail = (message: string) => ({ content: [{ type: 'text' as const, text: message }], isError: true });
      if (outputPath && (!isAbsolute(outputPath) || extname(outputPath).toLowerCase() !== '.mid')) {
        return fail('outputPath must be an absolute .mid path');
      }
      const path = outputPath ?? join(tmpdir(), `reaper-mcp-drums-${randomUUID()}.mid`);
      try {
        const part = drumGrid(grid, { noteMap, bpm, seed });
        if (!part.notes.length) return fail('The grid has no hits');
        const track = { name: 'Drums', notes: part.notes, cc: [] };
        await writeFile(path, writeSmf([track], bpm ? [{ beat: 0, bpm }] : [], part.lengthBeats), { flag: 'wx' });
        return {
          content: [{ type: 'text' as const, text: JSON.stringify({
            path, bars: part.bars, lengthBeats: part.lengthBeats, notes: part.notes.length, lanes: part.lanes, sections: part.sections,
            characteristics: drumStats(part.hits, { barStarts: part.barStarts, end: part.lengthBeats, bpm }),
            next: 'import_midi_file { path, trackIndex, position }',
          }, null, 2) }],
        };
      } catch (err) {
        return fail(`Grid refused: ${err instanceof Error ? err.message : String(err)}`);
      }
    },
  );
}
