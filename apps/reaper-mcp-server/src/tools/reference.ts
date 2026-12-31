/**
 * measure_reference_audio: numbers about a recording the user supplied, for /add-influence. The sidecar
 * (`sidecar/reference.py`) separates a mix in a private folder and deletes it before answering.
 */

import { z } from 'zod/v4';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { getSidecarClient } from '../sidecar.js';
import { SIDECAR_NOT_INSTALLED_MSG } from '../sidecar-hint.js';

/** Separation runs at about real time on a CPU; the whole call is capped by the sidecar at 600 s of audio */
const TIMEOUT_MS = 90_000 + 600 * 3_000;

export function registerReferenceTools(server: McpServer): void {
  server.tool(
    'measure_reference_audio',
    'Measure a recording the user supplied (their own file) to see how its bass and drums are played: drum hits per bar ' +
    'and triplet share, bass register; with their own recorded stems or multitracks also bass notes per bar, note length ' +
    'and how often bass notes land with the kick and the guitar (next to the chance share). Give path (a full mix, ' +
    'separated here) or bassPath / drumsPath / guitarPath. The files are only read. Separated audio goes to a private folder that is deleted before the ' +
    'answer, also when measuring fails: keep the numbers and the song\'s name, never audio. Never fetch audio from a ' +
    'streaming service or video site. Use this, not separate_stems (which keeps its stems), for reference songs. ' +
    'Separation from a mix is rough: say so. Requires the Python sidecar with separation.',
    {
      song: z.string().min(1).max(200).describe('Artist, title and section, to label the traits, e.g. "Band name - Song title, verse"'),
      path: z.string().min(1).optional().describe('Absolute path of a full mix (WAV/FLAC/AIFF/MP3/OGG)'),
      bassPath: z.string().min(1).optional().describe('Absolute path of a bass stem'),
      drumsPath: z.string().min(1).optional().describe('Absolute path of a drum stem'),
      guitarPath: z.string().min(1).optional().describe('Absolute path of a guitar stem'),
      bpm: z.coerce.number().min(40).max(300).optional().describe('The song\'s tempo; estimated when absent, which can halve or double it'),
      startTime: z.coerce.number().min(0).optional().describe('Section start in seconds, ideally a bar line (default 0)'),
      endTime: z.coerce.number().min(0).optional().describe('Section end in seconds (default: the file\'s end, max 600 s)'),
    },
    async ({ song, ...args }) => {
      const fail = (message: string) => ({ content: [{ type: 'text' as const, text: message }], isError: true });
      if (args.startTime != null && args.endTime != null && args.endTime <= args.startTime) return fail('endTime must be greater than startTime');
      try {
        const client = getSidecarClient();
        if (!client.isAvailable()) return fail(SIDECAR_NOT_INSTALLED_MSG);
        const measured = await client.measureReference(args, TIMEOUT_MS);
        return { content: [{ type: 'text' as const, text: JSON.stringify({ song, ...measured }, null, 2) }] };
      } catch (err) {
        return fail(`Could not measure: ${err instanceof Error ? err.message : String(err)}`);
      }
    },
  );
}
