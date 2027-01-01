// What the Influences view shows, read from the LoreKit records (knowledge/reference/influences.md and
// influence-styles.md): one influence per profile, yours replacing a built-in one of the same id, and what
// Contribute may share.
import { recordBody } from '@reaper-mcp/plugin-records';
import { formatContribution, parseContribution, type ContributedRecord } from '../plugins/index.js';

/** One LoreKit row of an influence: a profile (`…influences::<artist>/<instrument>`) or its patterns (`…/<type>`) */
export interface InfluenceRecord {
  key: string;
  value: string;
  tags: string[];
  updatedAt: number;
}

/** A built-in profile as the site serves it: the pattern records are only counted */
export type BuiltInProfile = InfluenceRecord & { patterns: number };

export interface Influence {
  /** `<artist-or-style>/<instrument>` */
  id: string;
  name: string;
  instrument: string;
  layer: 'user' | 'built-in';
  /** The profile's Markdown without its title */
  body: string;
  /** A style's `## Built on` table: empty for a player */
  builtOn: { from: string; takes: string }[];
  patternCount: number;
  updatedAt: number;
  record: InfluenceRecord;
  /** Your pattern records, for Contribute */
  patterns: InfluenceRecord[];
  /** Yours, and there is a built-in one of the same id */
  replacesBuiltIn: boolean;
}

const KEY = /^(?:user::)?influences::([^/]+\/[^/]+)(\/[^/]+)?$/;

function toInfluence(record: InfluenceRecord, id: string, layer: Influence['layer'], patterns: InfluenceRecord[], patternCount: number): Influence {
  const [slug, instrument] = id.split('/');
  const title = record.value.match(/^#\s+(.+)$/m)?.[1].trim() ?? slug;
  const builtOn = record.value.split(/^##\s+/m).find((s) => /^built on\b/i.test(s)) ?? '';
  return {
    id,
    // `# Metalcore drums`: the instrument has its own column
    name: title.toLowerCase().endsWith(` ${instrument}`) ? title.slice(0, -instrument.length - 1) : title,
    instrument,
    layer,
    body: recordBody(record.value),
    builtOn: builtOn
      .split('\n')
      .filter((l) => l.trim().startsWith('|'))
      .slice(2) // the header and the separator
      .map((l) => l.replaceAll('`', '').split('|').map((c) => c.trim()))
      .flatMap(([, from, takes]) => (from ? [{ from, takes: takes ?? '' }] : [])),
    patternCount,
    updatedAt: record.updatedAt,
    record,
    patterns,
    replacesBuiltIn: false,
  };
}

/** One influence per profile, yours first, each layer by name. */
export function listInfluences(own: InfluenceRecord[], builtIn: BuiltInProfile[]): Influence[] {
  const byId = new Map<string, Influence>();
  for (const p of builtIn) {
    const id = KEY.exec(p.key)?.[1];
    if (id) byId.set(id, toInfluence(p, id, 'built-in', [], p.patterns));
  }
  for (const record of own) {
    const [, id, type] = KEY.exec(record.key) ?? [];
    if (!id || type) continue;
    const patterns = own.filter((r) => r.key.startsWith(`${record.key}/`));
    byId.set(id, { ...toInfluence(record, id, 'user', patterns, patterns.length), replacesBuiltIn: byId.has(id) });
  }
  return [...byId.values()].sort((a, b) => Number(b.layer === 'user') - Number(a.layer === 'user') || a.name.localeCompare(b.name) || a.instrument.localeCompare(b.instrument));
}

/** One artist or style with its parts: what the list shows as one entry */
export interface InfluenceGroup {
  /** `<artist-or-style>` */
  slug: string;
  name: string;
  /** By instrument */
  parts: Influence[];
}

/** The parts under their artist or style, in the order `listInfluences` first names each: yours first, then by name. */
export function groupInfluences(influences: Influence[]): InfluenceGroup[] {
  const bySlug = new Map<string, InfluenceGroup>();
  for (const i of influences) {
    const slug = i.id.split('/')[0];
    const group = bySlug.get(slug) ?? { slug, name: i.name, parts: [] };
    group.parts.push(i);
    bySlug.set(slug, group);
  }
  for (const { parts } of bySlug.values()) parts.sort((a, b) => a.instrument.localeCompare(b.instrument));
  return [...bySlug.values()];
}

/** What to ask the agent to use an influence: nothing uses one unless the request names it. */
export const influencePrompt = (i: Influence) => {
  // A `composition` record is how a whole band's parts relate, not an instrument to write
  const part = i.instrument === 'composition' ? 'parts' : i.instrument;
  // A built-in one is a style; yours is whatever you saved it as
  return i.layer === 'built-in' ? `Write the ${part} in the ${i.name.toLowerCase()} style (built-in influence ${i.id}).` : `Write the ${part} like ${i.name} (saved influence ${i.id}).`;
};

export const ADD_PROMPTS = {
  player: '/add-influence — save how a player plays. Ask me for the artist or band and the instrument.',
  style: '/add-influence — my own style, built on other influences. Ask me for its name, the instrument and what to take from whom.',
};

/** Only these may be published; a transcription never is */
const shareable = (r: InfluenceRecord) => !r.tags.includes('origin::transcribed') && (r.tags.includes('origin::original') || r.tags.includes('origin::mine'));

export type Offer =
  | {
      records: ContributedRecord[];
      /** Your own sources of a style, which go in the same file */
      includes: string[];
      /** What is being shared that still has no style name: a built-in influence is never named after a band */
      unnamed: Influence[];
      /** Why the names typed so far can't be shared yet: the fields stay, so they can be changed */
      problem?: string;
    }
  | { blocked: string };

// accents come off (métal, blåst), and the letters NFKD leaves whole are spelled out
const slugOf = (name: string) =>
  name
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replaceAll('ø', 'o')
    .replaceAll('æ', 'ae')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** What the name field shows: what was typed, else a style's own name. A player starts empty */
export const styleNameOf = (i: Influence, styleNames: Record<string, string>) => styleNames[i.id] ?? (i.builtOn.length > 0 ? i.name : '');

/**
 * The records Contribute shares for one of your influences: its profile and its original or own-playing
 * patterns, and the same for each source of a style that isn't built-in, so others can resolve it. Each is
 * renamed to its style name (`styleNames`, by id) in the key, tag, title and `Built on` table; the rest of the
 * text is the user's to check. Checked the way the publish workflow checks the file.
 */
export function contributionOffer(influence: Influence, all: Influence[], styleNames: Record<string, string> = {}): Offer {
  const picked = new Map<string, Influence>([[influence.id, influence]]);
  for (const i of picked.values()) {
    for (const { from } of i.builtOn) {
      const source = all.find((x) => x.id === from);
      if (!source) return { blocked: `${i.id} is built on ${from}, which is neither built-in nor one of yours.` };
      if (source.layer === 'user' && !source.replacesBuiltIn) picked.set(source.id, source);
    }
  }
  const renamed = new Map<string, string>();
  const unnamed: Influence[] = [];
  let problem: string | undefined;
  for (const i of picked.values()) {
    // a style keeps its id until the user types another name
    if (styleNames[i.id] === undefined && i.builtOn.length > 0) continue;
    const slug = slugOf(styleNames[i.id] ?? '');
    if (!slug) {
      if (styleNames[i.id]?.trim()) problem = 'A style name needs some letters from a to z or numbers.';
      unnamed.push(i);
      continue;
    }
    const id = `${slug}/${i.instrument}`;
    // publishing under a built-in one's id would merge this into it
    if (id !== i.id && all.some((x) => x.id === id && (x.layer === 'built-in' || x.replacesBuiltIn))) problem = `There is already a built-in ${id}. Pick another name.`;
    renamed.set(i.id, id);
  }
  const ids = [...picked.keys()].map((id) => renamed.get(id) ?? id);
  if (new Set(ids).size < ids.length) problem = 'Two of these have the same style name and instrument.';
  const records = [...picked.values()].flatMap((i) => {
    const id = renamed.get(i.id) ?? i.id;
    return [i.record, ...i.patterns.filter(shareable)].map(({ key, value, tags }) => {
      let text = value;
      const profile = key === i.record.key;
      if (renamed.has(i.id)) {
        const style = styleNames[i.id].trim();
        // the profile takes a title of its own; a pattern record's title only loses the old name
        text = profile
          ? text.replace(/^#\s+.+$/m, () => `# ${style} ${i.instrument}`)
          : text.replace(/^#\s+.+$/m, (title) => title.replace(new RegExp(escapeRegExp(i.name), 'gi'), () => style));
      }
      if (profile) {
        for (const [from, to] of renamed) text = text.replaceAll(new RegExp(`(\\|\\s*\`?)${escapeRegExp(from)}(\`?\\s*\\|)`, 'g'), (_, a: string, b: string) => `${a}${to}${b}`);
      }
      return {
        key: key.replace(`influences::${i.id}`, `influences::${id}`),
        value: text,
        tags: tags.filter((t) => /^(influence$|influence::|origin::)/.test(t)).map((t) => (t === `influence::${i.id}` ? `influence::${id}` : t)),
      };
    });
  });
  const { errors } = parseContribution(formatContribution(records), { influences: true });
  // a clash of names also fails the file's checks; the name problem is the one to show
  if (errors.length && !problem) return { blocked: errors[0] };
  return { records, includes: [...picked.keys()].filter((id) => id !== influence.id), unnamed, problem };
}
