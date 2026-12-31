import { describe, expect, it } from 'vitest';
import { newContributionFile, parseContribution, formatContribution, type ContributedRecord } from '../plugins/index.js';
import { contributionOffer, listInfluences, influencePrompt, type BuiltInProfile, type Influence, type InfluenceRecord } from './influences.js';

const record = (key: string, value: string, origin?: string): InfluenceRecord => ({
  key,
  value,
  tags: ['influence', `influence::${key.split('::').pop()?.split('/').slice(0, 2).join('/')}`, key.startsWith('user::') ? 'layer::user' : 'layer::built-in', ...(origin ? [`origin::${origin}`] : [])],
  updatedAt: 1,
});
const own = (id: string, value = `# ${id}`, origin?: string) => record(`user::influences::${id}`, value, origin);
const builtIn = (id: string, value = `# ${id}`, patterns = 0): BuiltInProfile => ({ ...record(`influences::${id}`, value), patterns });
const style = (...from: string[]) => `# My style drums\n\n## Built on\n\n| From | Takes |\n|------|-------|\n${from.map((f) => `| ${f} | \`fills.*\` |`).join('\n')}\n\n## Sources\n`;

const find = (all: Influence[], id: string) => all.find((i) => i.id === id) as Influence;
const offer = (all: Influence[], id: string) => contributionOffer(find(all, id), all);
const keys = (o: ReturnType<typeof contributionOffer>) => ('records' in o ? o.records.map((r: ContributedRecord) => r.key) : o.blocked);

describe('listInfluences', () => {
  it('lists one per profile, with its name, instrument, patterns and what a style is built on', () => {
    const all = listInfluences(
      [own('my-style/drums', style('june-okafor/drums')), own('my-style/drums/fills', '## Fill', 'original'), own('other/bass/grooves', '## Groove', 'original')],
      [builtIn('marlo-vey/drums', '# Marlo Vey drums', 4)],
    );
    expect(all.map(({ name, instrument, layer, patternCount }) => [name, instrument, layer, patternCount])).toEqual([
      ['My style', 'drums', 'user', 1],
      ['Marlo Vey', 'drums', 'built-in', 4],
    ]);
    expect(all[0].builtOn).toEqual([{ from: 'june-okafor/drums', takes: 'fills.*' }]);
    expect(all[1].builtOn).toEqual([]);
    expect(influencePrompt(all[1])).toBe('Write the drums in the marlo vey style (built-in influence marlo-vey/drums).');
    expect(influencePrompt({ ...all[1], instrument: 'composition', id: 'marlo-vey/composition' })).toBe('Write the parts in the marlo vey style (built-in influence marlo-vey/composition).');
  });

  it('shows yours instead of a built-in one with the same id', () => {
    const all = listInfluences([own('erra/drums', '# Mine drums')], [builtIn('erra/drums', '# Theirs drums')]);
    expect(all).toMatchObject([{ name: 'Mine', layer: 'user', replacesBuiltIn: true }]);
  });
});

describe('contributionOffer', () => {
  const patterns = [
    own('june/drums/grooves', '## Original', 'original'),
    own('june/drums/fills', '## Mine', 'mine'),
    own('june/drums/grooves-transcribed', '## Copied', 'transcribed'),
    own('june/drums/cymbals', '## Unmarked'),
  ];

  it('shares the profile and only original or own-playing patterns, in a file the publish checks accept', () => {
    const all = listInfluences([{ ...own('june/drums'), tags: ['influence', 'influence::june/drums', 'layer::user', 'favourite'] }, ...patterns], []);
    const o = offer(all, 'june/drums');
    expect(keys(o)).toEqual(['user::influences::june/drums', 'user::influences::june/drums/grooves', 'user::influences::june/drums/fills']);
    const text = formatContribution('records' in o ? o.records : []);
    const parsed = parseContribution(text, { influences: true });
    expect(parsed.errors).toEqual([]);
    expect(parsed.records.map((r) => r.key)).toEqual(['influences::june/drums', 'influences::june/drums/grooves', 'influences::june/drums/fills']);
    expect(text).not.toContain('Copied');
  });

  it('adds your own sources of a style and leaves built-in ones out', () => {
    const all = listInfluences(
      [own('my-style/drums', style('june/drums', 'marlo/drums')), own('june/drums', style('ash/drums')), own('ash/drums')],
      [builtIn('marlo/drums')],
    );
    const o = offer(all, 'my-style/drums');
    expect(keys(o)).toEqual(['user::influences::my-style/drums', 'user::influences::june/drums', 'user::influences::ash/drums']);
    expect(o).toMatchObject({ includes: ['june/drums', 'ash/drums'] });
  });

  it('shares a player under the style name given, in the key, tag, title and the table that builds on it', () => {
    const all = listInfluences([own('my-style/drums', style('june/drums', 'marlo/drums')), own('june/drums', '# June drums'), own('june/drums/fills', '# June drum fills\n## Fill', 'mine')], [builtIn('marlo/drums')]);
    expect(contributionOffer(find(all, 'my-style/drums'), all)).toMatchObject({ unnamed: [{ id: 'june/drums' }] });
    const o = contributionOffer(find(all, 'my-style/drums'), all, { 'june/drums': 'Math Rock' });
    if (!('records' in o)) throw new Error(o.blocked);
    expect(o.unnamed).toEqual([]);
    expect(o.records.map((r) => [r.key, r.tags.find((t) => t.startsWith('influence::'))])).toEqual([
      ['user::influences::my-style/drums', 'influence::my-style/drums'],
      ['user::influences::math-rock/drums', 'influence::math-rock/drums'],
      ['user::influences::math-rock/drums/fills', 'influence::math-rock/drums'],
    ]);
    expect(o.records[1].value).toBe('# Math Rock drums');
    expect(o.records[2].value).toBe('# Math Rock drum fills\n## Fill');
    expect(o.records[0].value).toContain('| math-rock/drums |');
    // a built-in source is already a style, and the other column is left alone
    expect(o.records[0].value).toContain('| marlo/drums |');
  });

  it('keeps the offer, and says why, when a name clashes or is a built-in one', () => {
    const all = listInfluences([own('june/drums', '# June drums'), own('ash/drums', '# Ash drums'), own('my-style/drums', style('june/drums', 'ash/drums'))], [builtIn('metalcore/drums')]);
    const problem = (names: Record<string, string>) => {
      const o = contributionOffer(find(all, 'my-style/drums'), all, names);
      return 'records' in o ? (o.problem ?? '') : o.blocked;
    };
    expect(problem({ 'june/drums': 'Metal', 'ash/drums': 'metal' })).toContain('same style name');
    expect(problem({ 'june/drums': 'Metalcore', 'ash/drums': 'Sludge' })).toContain('already a built-in metalcore/drums');
    expect(problem({ 'june/drums': '!!!', 'ash/drums': 'Sludge' })).toContain('letters');
    expect(problem({ 'june/drums': 'Post-métal / Blåst', 'ash/drums': 'Sludge' })).toBe('');
  });

  it('survives two styles built on each other', () => {
    const all = listInfluences([own('a/drums', style('b/drums')), own('b/drums', style('a/drums'))], []);
    expect(keys(offer(all, 'a/drums'))).toEqual(['user::influences::a/drums', 'user::influences::b/drums']);
  });

  it('is not offered for a style with a source nobody can read', () => {
    const all = listInfluences([own('my-style/drums', style('june/drums')), own('june/drums', style('ghost/drums'))], []);
    expect(keys(offer(all, 'my-style/drums'))).toBe('june/drums is built on ghost/drums, which is neither built-in nor one of yours.');
  });

  it('is not offered for a record the publish checks would refuse', () => {
    const all = listInfluences([own('june/drums', 'No title')], []);
    expect(keys(offer(all, 'june/drums'))).toContain('must start with');
  });

  it('pastes from the clipboard when the file is too long for the address', () => {
    const short = newContributionFile('knowledge/contributions/x.md', 'm', 'small');
    expect(new URL(short.url).searchParams.get('value')).toBe('small');
    const long = newContributionFile('knowledge/contributions/x.md', 'm', 'x'.repeat(9000));
    expect([long.prefilled, long.text.length, new URL(long.url).searchParams.get('value')?.startsWith('Paste your clipboard here')]).toEqual([false, 9000, true]);
  });
});
