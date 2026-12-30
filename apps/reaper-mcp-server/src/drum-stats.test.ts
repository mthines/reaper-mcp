import { readFileSync } from 'node:fs';
import { rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { describe, it, expect } from 'vitest';
import { drumGrid } from './drum-grid.js';
import { drumStats } from './drum-stats.js';
import { registerDrumGridTools } from './tools/drum-grid.js';

/** Stats of a 4/4 grid of `bars` bars */
function statsOf(grid: string, bars: number, bpm = 120) {
  const part = drumGrid(grid, { bpm });
  return drumStats(part.hits, { barStarts: part.barStarts, end: bars * 4, bpm });
}
const grid = (...lines: string[]) => ['meter: 4/4', 'step: 1/16', ...lines].join('\n');

describe('drumStats', () => {
  it('reads groove, kick, snare, density and sections', () => {
    const s = statsOf(grid(
      'crash      | x... .... .... .... | .... .... .... .... |',
      'hat_closed | .... x.x. x.x. x.x. | x.x. x.x. x.x. x.x. |',
      'snare      | ..g. .... X... .... | .... .... X... ...g |',
      'kick       | x..x .... .... ..xx | x... .... .... .... |',
    ), 2);
    expect(s).toMatchObject({
      'groove.halftime': 1, 'groove.backbeat': 0, 'rhythm.variation': 1, 'kick.per_bar': 2.5, 'kick.offbeat': 0.4,
      'kick.bursts': 4, 'snare.ghosts': 1, 'cymbal.accents': 0.5, 'cymbal.stacks': 0, 'fills.per_8_bars': 0,
      'density.per_bar': 12, 'space.rests': 0.406, 'sections.lift': 0.846, 'rhythm.cross_bars': 0,
    });
    expect(s['snare.ghost_velocity']).toBeGreaterThanOrEqual(22);
    expect(s['snare.ghost_velocity']).toBeLessThanOrEqual(40);
  });

  it('finds fills and tells their types, length, speed, place and landing apart', () => {
    const s = statsOf(grid(
      'crash     | .... .... .... .... | .... .... .... .... | x... .... .... .... | .... .... .... .... |',
      'snare     | .... x... .... x... | .... x... .... .... | .... x... .... x... | .... x... x.x. x.x. |',
      'tom_high  | .... .... .... .... | .... .... .... x... | .... .... .... .... | .... .... .... .... |',
      'tom_mid   | .... .... .... .... | .... .... .... .x.. | .... .... .... .... | .... .... .... .... |',
      'tom_floor | .... .... .... .... | .... .... .... ..xx | .... .... .... .... | .... .... .... ...x |',
      'kick      | x... .... x... .... | x... .... x... .... | x... .... x... .... | x... .... .x.x .x.. |',
    ), 4);
    expect(s).toMatchObject({
      'fills.per_8_bars': 4, 'fills.length': 1.5, 'fills.speed': 4, 'fills.phrase_end': 0.5, 'fills.linear': 0.5,
      'fills.kick_hands': 0.5, 'fills.toms': 0.5, 'fills.snare': 0.5, 'fills.drums': 2.5,
    });
  });

  it('counts a landing only for fills the part goes on after', () => {
    const fill = '.... .... .... xxxx';
    const rest = '.... .... .... ....';
    const landing = (crash: string) => statsOf(grid(`snare | ${fill} | ${fill} | ${fill} |`, `crash | ${crash} |`), 3)['fills.landing'];
    // Bar 2 opens on a crash, bar 3 does not, and no bar follows the third fill
    expect(landing(`${rest} | x... .... .... .... | ${rest}`)).toBe(0.5);
    expect(landing(`${rest} | x... .... .... .... | x... .... .... ....`)).toBe(1);
    // The only fill ends the part: no figure, not a miss
    expect(statsOf(grid(`snare | ${rest} | ${fill} |`), 2)).not.toHaveProperty(['fills.landing']);
  });

  it.each([
    ['a kick every dotted 8th', 'kick | x..x ..x. .x.. x..x | ..x. .x.. x..x ..x. |', 3, 1],
    ['a china every five 16ths over two bars', 'china | x... .x.. ..x. ...x | .... x... .x.. .... |', 5, 1],
    ['straight 8ths', 'hat_closed | x.x. x.x. x.x. x.x. | x.x. x.x. x.x. x.x. |', 0, 0],
    ['a 3-3-2 kick that resolves every half bar', 'kick | x..x ..x. x..x ..x. | x..x ..x. x..x ..x. |', 0, 0],
  ])('reads the cross-rhythm in %s', (_, lane, grouping, bars) => {
    const s = statsOf(grid(lane), 2);
    expect([s['rhythm.cross_grouping'], s['rhythm.cross_bars']]).toEqual([grouping, bars]);
  });

  it('counts flams and rolls, without taking a grace note for a ghost note', () => {
    expect(statsOf(grid('snare | ..f. .... rr.. .... |'), 1)).toMatchObject({ 'snare.flams_rolls': 16, 'snare.ghosts': 0 });
  });

  it('reads cymbal work, timing and triplets', () => {
    const s = statsOf(grid('velocity.hat_closed: o=60-60 X=120-120', 'timing.snare: +20..+20',
      'hat_closed | X.o. o.o. .... .... |', 'ride | .... .... x.x. x.x. |', 'hat_open | .... ...x .... .... |',
      'splash | .... .... .... ..x. |', 'snare | .... x... .... x... |'), 1);
    expect(s).toMatchObject({
      'cymbal.ride': 0.444, 'cymbal.open_hats': 1, 'cymbal.accents': 3, 'cymbal.stacks': 1, 'cymbal.hat_accents': 0.25,
      'snare.timing_ms': 20, 'groove.backbeat': 1, 'groove.halftime': 0,
    });
    expect(statsOf('meter: 4/4\nstep: 1/8t\nsnare | xxx x.. x.. x.. |', 1)['rhythm.triplets']).toBe(0.333);
  });

  it('measures exactly what the shared and drum checklists list as measurable', () => {
    const listed = ['influences.md', 'influences-drums.md'].flatMap((file) =>
      [...readFileSync(join(__dirname, '../../../knowledge/reference', file), 'utf-8')
        // Not the example profile, which is in a fence
        .replace(/^```[\s\S]*?^```/gm, '')
        .matchAll(/^\| `([a-z]+\.[a-z0-9_]+)` \|.*\| ([^|]+?) \|$/gm)].filter(([, , unit]) => unit !== 'not measurable').map(([, id]) => id));
    expect(listed.sort()).toEqual(Object.keys(statsOf(grid('kick | x... .... .... .... |'), 1)).sort());
  });

  it('is returned by drum_grid_to_midi for the grid it converts, whatever the note map', async () => {
    let run!: (args: object) => Promise<{ content: { text: string }[] }>;
    registerDrumGridTools({ tool: (...args: unknown[]) => { run = args[3] as typeof run; } } as unknown as McpServer);
    const outputPath = join(tmpdir(), `drum-stats-test-${process.pid}.mid`);
    try {
      const res = await run({ grid: grid('kick | x... x... x... x... |', 'china | x... .... .... .... |'), noteMap: { kick: 24, china: 65 }, outputPath });
      expect(JSON.parse(res.content[0].text).characteristics).toMatchObject({ 'kick.per_bar': 4, 'cymbal.stacks': 1 });
    } finally {
      await rm(outputPath, { force: true });
    }
  });
});
