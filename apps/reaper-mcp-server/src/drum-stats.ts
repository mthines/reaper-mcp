/**
 * A drum part's playing characteristics as numbers: the shared core (note-stats.ts) plus the drum
 * checklist in knowledge/reference/influences-drums.md. drum_grid_to_midi returns them for the grid it
 * converts, so a writer can compare a part with a profile's targets; the evals use the same code.
 */

import {
  EPS, barOf, byBar, coreStats, mean, median, offsetMs, place, positions, rounded, runs, share, whole,
  type Placed, type PlayedNote, type Span,
} from './note-stats.js';

/** `key` is the drum lane: kick, snare, hat_closed, ... */
export type DrumHit = PlayedNote;

/** Snare hits this soft are ghost notes (the grid's ghost range is 22-40) */
const GHOST_MAX = 45;
const SNARE = ['snare', 'snare_rim', 'side_stick', 'clap'];
const TOMS = ['tom_high', 'tom_mid', 'tom_low', 'tom_floor'];
const CRASHES = ['crash', 'crash_2', 'china', 'splash'];
const ACCENTS = [...CRASHES, 'ride_bell', 'hat_open'];
const TIMEKEEPERS = ['hat_closed', 'hat_open', 'ride', 'ride_bell'];

const is = (lanes: string[]) => (h: Placed) => lanes.includes(h.key);
const loudSnare = (h: Placed) => SNARE.includes(h.key) && h.velocity > GHOST_MAX;

interface Moment { at: number; hands: string[]; kick: boolean }

/** Fills: three or more hand hits (snare or toms, ghosts aside) in 16ths, triplets or faster, kicks between included */
function findFills(hits: Placed[]): Moment[][] {
  const moments = new Map<number, Moment>();
  for (const h of hits) {
    const hand = loudSnare(h) || TOMS.includes(h.key);
    if (!hand && h.key !== 'kick') continue;
    const m = moments.get(h.at) ?? { at: h.at, hands: [], kick: false };
    if (hand) m.hands.push(h.key);
    else m.kick = true;
    moments.set(h.at, m);
  }
  const fills: Moment[][] = [];
  for (const run of runs([...moments.values()].sort((a, b) => a.at - b.at), (m) => m.at, 0.34)) {
    // A long stretch of kicks between two hand hits is a kick pattern, not one fill
    for (const group of runs(run.filter((m) => m.hands.length), (m) => m.at, 0.75)) {
      if (group.length < 3) continue;
      fills.push(run.filter((m) => m.at >= group[0].at && m.at <= group[group.length - 1].at));
    }
  }
  return fills;
}

export function drumStats(input: DrumHit[], span: Span): Record<string, number> {
  const { barStarts, end, bpm } = span;
  const bars = barStarts.length;
  const barEnd = (i: number) => barStarts[i + 1] ?? end;
  const all = place(input);

  // A flam's grace note leads its main hit by a few hundredths of a beat: it is part of the flam, not a ghost note
  const graces = new Set(all.filter((h) => SNARE.includes(h.key) && h.velocity <= GHOST_MAX &&
    all.some((m) => loudSnare(m) && m.beat - h.beat > 0.02 && m.beat - h.beat < 0.09)));
  const hits = all.filter((h) => !graces.has(h));

  const hitsByBar = byBar(hits, barStarts);
  const fourFour = barStarts.flatMap((start, i) => (Math.abs(barEnd(i) - start - 4) < EPS ? [{ start, hits: hitsByBar[i] }] : []));
  const snareAt = (bar: (typeof fourFour)[number], pos: number) => bar.hits.some((h) => loudSnare(h) && Math.abs(h.at - bar.start - pos) < 0.13);

  const kicks = hits.filter(is(['kick']));
  const ghosts = hits.filter((h) => SNARE.includes(h.key) && h.velocity <= GHOST_MAX);
  const rolls = runs(positions(hits.filter(is(SNARE))), (x) => x, 0.17).filter((r) => r.length >= 3);
  const rideShare = (xs: Placed[]) => share(xs, is(['ride', 'ride_bell']));
  const timekeeping = hits.filter(is(TIMEKEEPERS));
  const closed = hits.filter(is(['hat_closed']));
  const hatMedian = median(closed.map((h) => h.velocity));
  const hatAccents = closed.filter((h) => h.velocity >= hatMedian + 20);

  const fills = findFills(hits).map((f) => {
    const from = f[0].at;
    const to = f[f.length - 1].at;
    const length = to - from + median(f.slice(1).map((m, i) => m.at - f[i].at));
    const handLanes = f.flatMap((m) => m.hands);
    const bar = barOf(to, barStarts);
    return {
      length,
      speed: f.length / length,
      phraseEnd: bar % 4 === 3 && barEnd(bar) - to <= 1 + EPS,
      linear: f.some((m) => m.kick) && f.every((m) => m.hands.length + (m.kick ? 1 : 0) === 1),
      kick: f.some((m) => m.kick),
      toms: f.filter((m) => m.hands.some((l) => TOMS.includes(l))).length >= 2,
      snare: share(handLanes, (l) => SNARE.includes(l)) >= 0.8,
      cymbals: hits.some((h) => ACCENTS.includes(h.key) && h.at >= from && h.at <= to),
      drums: new Set(handLanes).size,
      // null: the part ends before the cymbal this fill would land on, so it says nothing either way
      landing: hits.some((h) => CRASHES.includes(h.key) && h.at > to && h.at <= to + 0.51) ? true
        : to + 0.51 < end ? false : null,
    };
  });

  const voices = [
    kicks,
    hits.filter((h) => loudSnare(h) || TOMS.includes(h.key)),
    hits.filter(is(ACCENTS)),
    hits.filter(is(['hat_closed', 'ride'])),
  ];
  const secondHalf = timekeeping.filter((h) => h.at >= end / 2 - EPS);

  // Fills the part goes on after. With fills but none of these, there is no landing figure to give
  const landable = fills.filter((f) => f.landing !== null);

  return rounded({
    ...coreStats(hits, voices, span),
    'groove.halftime': share(fourFour, (b) => snareAt(b, 2) && !snareAt(b, 1) && !snareAt(b, 3)),
    'groove.backbeat': share(fourFour, (b) => snareAt(b, 1) && snareAt(b, 3)),
    'kick.per_bar': kicks.length / bars,
    'kick.offbeat': share(kicks, (h) => !whole(h.at * 2)),
    'kick.bursts': (runs(positions(kicks), (x) => x, 0.25).filter((r) => r.length >= 3).length * 8) / bars,
    'snare.ghosts': ghosts.length / bars,
    'snare.ghost_velocity': mean(ghosts.map((h) => h.velocity)),
    'snare.flams_rolls': ((graces.size + rolls.length) * 8) / bars,
    'snare.timing_ms': offsetMs(hits.filter(loudSnare), bpm),
    'cymbal.ride': rideShare(timekeeping),
    'cymbal.ride_lift': rideShare(secondHalf) - rideShare(timekeeping.filter((h) => h.at < end / 2 - EPS)),
    'cymbal.open_hats': hits.filter(is(['hat_open'])).length / bars,
    'cymbal.accents': (hits.filter(is(ACCENTS)).length + hatAccents.length) / bars,
    'cymbal.stacks': hits.filter(is(['china', 'splash'])).length / bars,
    'cymbal.hat_accents': closed.length ? hatAccents.length / closed.length : 0,
    'fills.per_8_bars': (fills.length * 8) / bars,
    'fills.length': mean(fills.map((f) => f.length)),
    'fills.speed': mean(fills.map((f) => f.speed)),
    'fills.phrase_end': share(fills, (f) => f.phraseEnd),
    'fills.linear': share(fills, (f) => f.linear),
    'fills.kick_hands': share(fills, (f) => f.kick),
    'fills.toms': share(fills, (f) => f.toms),
    'fills.snare': share(fills, (f) => f.snare),
    'fills.cymbals': share(fills, (f) => f.cymbals),
    'fills.drums': mean(fills.map((f) => f.drums)),
    ...((landable.length || !fills.length) && { 'fills.landing': share(landable, (f) => f.landing === true) }),
  });
}
