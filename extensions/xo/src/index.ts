import type { ExtensionApi, ExtensionModule, FxLocation, FxState } from '@reaper-mcp/extension-api';
import { findLibrary, findSamples, searchSamples, SORTS, type Sample, type Search } from './library.js';
import { parseXoState, type XoState } from './state.js';

/** XO's pads in slot order, as its window labels them. */
const PADS = ['Kick 1', 'Kick 2', 'Snare', 'Clap', 'Closed hat', 'Open hat', 'Flex 1', 'Flex 2'];
const XO_VST3 = /^VST3i?: XO \(/;
const NO_LIBRARY = "XO's sample index was not found. Open XO once so it scans its samples, or set REAPER_MCP_XO_DB to its sample.db.";

const sampleKey = (pad: number) => `GUI_SpiralObj_SLOT0${pad}_sampleSelected`;

type Opened = { ok: true; loc: FxLocation; fx: FxState; state: XoState } | { ok: false; error: string };

async function openXo(api: ExtensionApi, trackIndex: number, fxIndex?: number): Promise<Opened> {
  let index = fxIndex;
  if (index === undefined) {
    const res = await api.bridge('get_track_properties', { trackIndex });
    if (!res.success) return { ok: false, error: res.error ?? 'could not read the track' };
    const all = (res.data as { fxList?: { index: number; name: string }[] } | undefined)?.fxList ?? [];
    const found = all.filter((f) => XO_VST3.test(f.name));
    if (found.length === 0) return { ok: false, error: `No XO found by name on track ${trackIndex} (only the VST3 version of XO can be edited). If XO was renamed, pass fxIndex` };
    if (found.length > 1) return { ok: false, error: `Track ${trackIndex} has ${found.length} XOs (FX ${found.map((f) => f.index).join(', ')}); pass fxIndex` };
    index = found[0].index;
  }
  const loc = { trackIndex, fxIndex: index };
  const got = await api.fxState.get(loc);
  if (!got.ok) return got;
  if (!XO_VST3.test(got.value.name)) return { ok: false, error: `FX ${index} on track ${trackIndex} is "${got.value.name}", not XO` };
  const parsed = parseXoState(got.value.state);
  if (!parsed.ok) return parsed;
  return { ok: true, loc, fx: got.value, state: parsed.value };
}

const describe = (s: Sample) => ({
  id: s.id,
  name: s.name,
  category: s.category,
  lengthMs: Math.round(s.lengthMs),
  brightness: Number(s.brightness.toFixed(2)),
  source: s.product ? 'factory' : s.path,
});

const extension: ExtensionModule = {
  register(api) {
    const { z } = api;
    const trackIndex = z.coerce.number().int().min(0).describe('0-based track index');
    const fxIndex = z.coerce.number().int().min(0).optional().describe('FX slot of XO; found for you when the track has one XO');
    const pad = z.coerce.number().int().min(1).max(PADS.length).describe(`Pad 1-8: ${PADS.map((p, i) => `${i + 1} ${p}`).join(', ')}`);

    api.describeCategory('XO samples: see what is on each pad, search the library, swap samples');

    api.tool(
      'read_pads',
      "The sample on each of XO's 8 pads, with its id, category, length and brightness. Use an id with xo_search_samples similarTo to find alternatives. Read-only.",
      { trackIndex, fxIndex },
      async (args) => {
        const xo = await openXo(api, args.trackIndex, args.fxIndex);
        if (!xo.ok) return api.error(xo.error);
        const db = findLibrary();
        const ids = PADS.map((_, i) => xo.state.get(`${sampleKey(i + 1)}Hash`) ?? '');
        const known = db ? await findSamples(db, ids.filter(Boolean)) : new Map<string, Sample>();
        const pads = PADS.map((role, i) => {
          const sample = known.get(ids[i]);
          const key = sampleKey(i + 1);
          const path = xo.state.get(key) ?? '';
          // Copies of one file share an id, so the pad's own state says which of them it plays.
          const own = sample && { ...sample, path, name: path.split('/').pop() ?? '', product: xo.state.get(`${key}_ProductId`) ?? sample.product };
          return { pad: i + 1, role, ...(own ? describe(own) : { id: ids[i], name: path }) };
        });
        return api.json({ fxIndex: xo.loc.fxIndex, pads });
      },
    );

    api.tool(
      'search_samples',
      "Search XO's sample library (factory packs and your own folders). Returns ids to pass to xo_set_samples. " +
        'With similarTo, results are ordered by how close they sit to that sample on XO\'s sound map. Read-only.',
      {
        category: z.string().optional().describe('Kick, Snare, Clap, HHC (closed hat), HHO (open hat), Tom, Cymbal, Perc or FX'),
        query: z.string().optional().describe('Words that must all appear in the file name or folder, e.g. "808"'),
        similarTo: z.string().optional().describe('A sample id; the closest sounding samples come first'),
        maxLengthMs: z.coerce.number().positive().optional().describe('Only samples this short or shorter'),
        sort: z.enum(Object.keys(SORTS) as [Search['sort'], ...Search['sort'][]]).optional().describe('Order when similarTo is not set'),
        limit: z.coerce.number().int().min(1).max(100).optional().describe('Most results to return (default 20)'),
      },
      async (args) => {
        const db = findLibrary();
        if (!db) return api.error(NO_LIBRARY);
        let similarTo: Sample | undefined;
        if (args.similarTo) {
          similarTo = (await findSamples(db, [args.similarTo])).get(args.similarTo);
          if (!similarTo) return api.error(`No sample with id "${args.similarTo}" in XO's library`);
        }
        const found = await searchSamples(db, { ...args, similarTo, sort: args.sort ?? 'name', limit: args.limit ?? 20 });
        return api.json({ matching: found.matching, samples: found.samples.map(describe) });
      },
    );

    api.tool(
      'set_samples',
      'Put samples on XO pads. Only the named pads change; their trim is reset, and volume, pitch, envelopes and the pattern stay. ' +
        'XO reloads, so do not call it during playback. undo_project reverts it.',
      {
        trackIndex,
        fxIndex,
        pads: z
          .array(z.object({ pad, sample: z.string().describe('Sample id from xo_search_samples') }))
          .min(1)
          .max(PADS.length),
        dryRun: z.boolean().optional().describe('Show what would change, write nothing'),
      },
      async (args) => {
        const db = findLibrary();
        if (!db) return api.error(NO_LIBRARY);
        const xo = await openXo(api, args.trackIndex, args.fxIndex);
        if (!xo.ok) return api.error(xo.error);
        const known = await findSamples(db, args.pads.map((p) => p.sample));
        const unknown = args.pads.filter((p) => !known.has(p.sample));
        if (unknown.length) return api.error(`Not in XO's library, or the file is missing: ${unknown.map((p) => p.sample).join(', ')} (nothing was changed)`);

        const changes = args.pads.map(({ pad: n, sample }) => {
          const next = known.get(sample) as Sample;
          const key = sampleKey(n);
          const before = xo.state.get(key) ?? '';
          xo.state.set(key, next.path);
          xo.state.set(`${key}Hash`, next.id);
          xo.state.set(`${key}_ProductId`, next.product);
          xo.state.set(`${key}_SpaceCoordX`, String(next.x));
          xo.state.set(`${key}_SpaceCoordY`, String(next.y));
          xo.state.set(`GUI_Sampler_SLOT0${n}_TrimStart`, '0');
          xo.state.set(`GUI_Sampler_SLOT0${n}_TrimEnd`, '1');
          return { pad: n, role: PADS[n - 1], before: before.split('/').pop(), after: next.name };
        });
        if (args.dryRun) return api.json({ written: false, dryRun: true, changes });

        const set = await api.fxState.set(xo.loc, xo.state.build(), { expectName: 'XO' });
        if (!set.ok) return api.error(set.error);
        return api.json({ written: true, changes });
      },
    );
  },
};

export default extension;
