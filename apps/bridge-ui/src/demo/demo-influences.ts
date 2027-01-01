import { listInfluences, type BuiltInProfile, type InfluenceFeed, type InfluenceRecord } from '../features/influences/index.js';

// Fixture for the Influences view in `?demo` and its stories. The built-in styles and the players are made up, and nothing here comes from
// a real song.

const day = 86_400_000;
const now = Date.now();

const record = (key: string, value: string, age: number, origin?: 'original' | 'mine' | 'transcribed'): InfluenceRecord => {
  const id = key.split('::').pop()?.split('/').slice(0, 2).join('/');
  return { key, value, tags: ['influence', `influence::${id}`, key.startsWith('user::') ? 'layer::user' : 'layer::built-in', ...(origin ? [`origin::${origin}`] : [])], updatedAt: now - age * day };
};

const profile = (title: string, identifies: string[], rows: [string, string, string][]) =>
  `# ${title}\n\n**Typical tempo:** 90-140 · **Meters:** 4/4, 7/8\n\n## Identifies them most\n\n${identifies.map((t, i) => `${i + 1}. ${t}`).join('\n')}\n\n## Characteristics\n\n| Id | Target | Do this |\n|----|--------|---------|\n${rows.map((r) => `| \`${r[0]}\` | ${r[1]} | ${r[2]} |`).join('\n')}\n`;

export const DEMO_BUILT_IN: BuiltInProfile[] = [
  {
    ...record(
      'influences::metalcore/drums',
      profile('Metalcore drums', ['`fills.space` - leave a beat empty before the crash', '`snare.ghosts` - quiet notes around the backbeat'], [
        ['snare.ghosts', '2..4', 'e and a around the backbeat, velocity 22-40'],
        ['space.rests', '0.3..0.45', 'stop the hats under vocal phrases'],
      ]),
      2,
    ),
    patterns: 3,
  },
  {
    ...record(
      'influences::metalcore/bass',
      profile('Metalcore bass', ['`rhythm.lock` - lock to the kick', '`notes.root` - stay on the root under the breakdown'], [['rhythm.lock', '0.9..1', 'one bass note per kick']]),
      2,
    ),
    patterns: 2,
  },
  {
    ...record(
      'influences::neo-soul/bass',
      profile('Neo soul bass', ['`rhythm.offbeat` - push into the next bar', '`dynamics.velocity_sd` - hard downbeats, soft runs'], [['rhythm.offbeat', '0.25..0.4', 'land the change an eighth early']]),
      9,
    ),
    patterns: 1,
  },
];

export const DEMO_OWN: InfluenceRecord[] = [
  record(
    'user::influences::my-style/drums',
    `${profile('My style drums', ['`kick.riff` - follow the guitar riff', '`fills.space` - short fills with a rest first'], [['timing.ms', '-4..4', 'tight to the grid']])}\n## Built on\n\n| From | Takes |\n|------|-------|\n| metalcore/drums | \`fills.*\` |\n| june-okafor/drums | \`kick.riff\`, \`rhythm.cross_bars\` |\n`,
    1,
  ),
  record(
    'user::influences::june-okafor/drums',
    profile('June Okafor drums', ['`rhythm.cross_bars` - figures of five sixteenths over the bar line', '`kick.riff` - kick doubles the riff'], [
      ['rhythm.cross_grouping', '5', 'group the kick in fives for two beats'],
      ['density.per_bar', '18..26', 'busy verses, open choruses'],
    ]),
    6,
  ),
  record(
    'user::influences::june-okafor/bass',
    profile('June Okafor bass', ['`rhythm.cross_bars` - follow the five-note figures of the kick'], [['rhythm.cross_grouping', '5', 'group in fives with the kick']]),
    6,
  ),
  record('user::influences::june-okafor/drums/grooves', '## Verse · 4/4\nKick in fives under a steady ride.', 6, 'original'),
  record('user::influences::june-okafor/drums/fills', '## Tom run · 2 beats, verse to chorus\nHigh to floor, then a rest.', 6, 'original'),
  record('user::influences::june-okafor/drums/grooves-transcribed', '## From your MIDI · verse\nKept in your own layer.', 6, 'transcribed'),
];

export const DEMO_INFLUENCES: InfluenceFeed = { influences: listInfluences(DEMO_OWN, DEMO_BUILT_IN), loading: false, userLayer: 'on' };
