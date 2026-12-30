/**
 * note_grid_to_midi: a note grid (the form pitched influence patterns are stored and written in) to a
 * .mid file over a chord progression. Server only, no REAPER: import_midi_file places the file.
 */

import { z } from 'zod/v4';
import { randomUUID } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { extname, isAbsolute, join } from 'node:path';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { ARTICULATIONS, INSTRUMENTS, noteGrid } from '../note-grid.js';
import { bassStats } from '../bass-stats.js';
import { writeSmf } from '../smf.js';

const pitch = z.coerce.number().int().min(0).max(127);

export function registerNoteGridTools(server: McpServer): void {
  server.tool(
    'note_grid_to_midi',
    'Turn a bass or guitar note grid into a .mid file over a chord progression, then place it with import_midi_file. A grid is one ' +
    'or more blocks (bare, or ```note-grid fences in Markdown): "meter: 4/4", "step: 1/16", optional "repeat: 4", ' +
    '"velocity: x=90-106", "timing: -4..+4" (ms), then ONE lane: "bass | 1 - . 1 . . x 1 b7 . 5, . 1\' . . . | ... |". ' +
    'Degrees joined by + sound together (1+5+1\'); a shape no hand can hold on the strings is refused. ' +
    'Each bar holds one token per step, separated by spaces: . rest, - hold the note before, x muted dead note, or a ' +
    'degree of the bar\'s chord 1-7 (b3/#4 fix it, counted from the major scale) with \' octave up, , octave down, then ' +
    `X accent, o medium, g ghost, then :${ARTICULATIONS.join(' :')}. ` +
    'The answer holds `characteristics`, the part measured by the ids of the influence checklists ' +
    '(knowledge/reference/influences-bass.md), and `warnings`.',
    {
      grid: z.string().min(1).max(100_000).describe('The grid text'),
      chords: z.string().optional().describe(
        'One chord per bar, repeated as needed, e.g. "Em C G D". Without it the grid needs its own chords: line'),
      instrument: z.enum(['bass', 'guitar']).optional().describe('Default bass'),
      strings: z.array(pitch).min(1).max(9).optional().describe(
        `Open-string notes of another tuning or string count (bass ${INSTRUMENTS.bass.strings.join(' ')}, guitar ${INSTRUMENTS.guitar.strings.join(' ')})`),
      low: pitch.optional().describe('Lowest note: tunes every string by the same amount (bass 23 = five-string low B)'),
      high: pitch.optional().describe(`Highest note to write (bass ${INSTRUMENTS.bass.high}, guitar ${INSTRUMENTS.guitar.high})`),
      keyswitches: z.record(z.string(), pitch).optional().describe(
        'The plugin\'s keyswitch notes from its plugin record, articulation → MIDI note, e.g. {"mute":24,"slide":26}; ' +
        'if its keyswitches latch, also "normal", the one that returns to plain notes'),
      kickBeats: z.array(z.coerce.number()).max(4096).optional().describe(
        'Beats of the kick drum from the start of the part, to measure lock.kick'),
      guitarBeats: z.array(z.coerce.number()).max(4096).optional().describe(
        'Beats the rhythm guitar hits, to measure lock.guitar'),
      bpm: z.coerce.number().min(20).max(400).optional().describe('Project tempo; needed only when the grid states timing in ms'),
      seed: z.coerce.number().int().optional().describe('Seed for velocity and timing within their ranges (default 1)'),
      outputPath: z.string().optional().describe('Absolute .mid path to create (default: a new file in the temp folder)'),
    },
    async ({ grid, chords, instrument = 'bass', strings, low, high, keyswitches, kickBeats, guitarBeats, bpm, seed, outputPath }) => {
      const fail = (message: string) => ({ content: [{ type: 'text' as const, text: message }], isError: true });
      if (outputPath && (!isAbsolute(outputPath) || extname(outputPath).toLowerCase() !== '.mid')) {
        return fail('outputPath must be an absolute .mid path');
      }
      const path = outputPath ?? join(tmpdir(), `reaper-mcp-${instrument}-${randomUUID()}.mid`);
      try {
        const part = noteGrid(grid, {
          chords: chords?.split(/[\s|,]+/).filter(Boolean), instrument, strings, low, high, keyswitches, bpm, seed,
        });
        const track = { name: instrument === 'bass' ? 'Bass' : 'Guitar', notes: part.notes, cc: [] };
        await writeFile(path, writeSmf([track], bpm ? [{ beat: 0, bpm }] : [], part.lengthBeats), { flag: 'wx' });
        return {
          content: [{ type: 'text' as const, text: JSON.stringify({
            path, bars: part.bars, lengthBeats: part.lengthBeats, notes: part.hits.length, chords: part.chords,
            warnings: part.warnings,
            ...(instrument === 'bass' && {
              characteristics: bassStats(part.hits, { barStarts: part.barStarts, end: part.lengthBeats, bpm }, { kick: kickBeats, guitar: guitarBeats }),
            }),
            next: 'import_midi_file { path, trackIndex, position }',
          }, null, 2) }],
        };
      } catch (err) {
        return fail(`Grid refused: ${err instanceof Error ? err.message : String(err)}`);
      }
    },
  );
}
