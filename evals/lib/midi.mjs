// Notes read back from REAPER, and the check that a part is not a stored pattern pasted back.

/** Every unmuted note of a collected output, with its beat from the project start */
export function notesOf(output) {
  const notes = output.tracks.flatMap((t) => t.items.flatMap((item) => item.notes
    .filter((n) => !n.muted)
    .map((n) => ({
      pitch: n.pitch, velocity: n.velocity, beat: (item.position * output.tempo) / 60 + n.startPosition,
      ...(n.duration !== undefined && { duration: n.duration }),
    }))));
  return notes.sort((a, b) => a.beat - b.beat || a.pitch - b.pitch);
}

/** Notes per bar, each with `pos` = beats from its bar line. A hit a few ms early still belongs to the next bar. */
export function barsOf(notes, beatsPerBar, barCount) {
  const bars = Array.from({ length: barCount }, () => []);
  for (const n of notes) {
    const i = Math.floor((n.beat + 0.06) / beatsPerBar);
    if (i >= 0 && i < barCount) bars[i].push({ ...n, pos: Math.max(0, n.beat - i * beatsPerBar) });
  }
  return bars;
}

/** A bar as the set of what is hit where, ignoring velocity and timing shifts under a 32nd triplet */
export const onsets = (bar) => new Set(bar.map((n) => `${n.pitch}@${Math.round((n.pos ?? n.beat) * 12)}`));

export function jaccard(a, b) {
  if (!a.size && !b.size) return 1;
  let shared = 0;
  for (const x of a) if (b.has(x)) shared++;
  return shared / (a.size + b.size - shared);
}

const same = (a, b) => a.size === b.size && jaccard(a, b) === 1;

/**
 * How much of a part is a stored pattern pasted back.
 * @param bars    the part's bars as onset sets
 * @param blocks  stored patterns: { name, bars: onset sets }
 */
export function copyCheck(bars, blocks) {
  const played = bars.filter((b) => b.size);
  const stored = blocks.flatMap((b) => b.bars);
  const copied = played.filter((bar) => stored.some((s) => same(bar, s))).length;
  const wholeBlocks = blocks.filter((block) => block.bars.length >= 2 && bars.some((_, at) =>
    block.bars.every((s, i) => bars[at + i] && same(bars[at + i], s)))).map((b) => b.name);
  return {
    copiedBars: copied,
    playedBars: played.length,
    copiedShare: played.length ? copied / played.length : 0,
    /** Mean over bars of the closest stored bar (1 = identical) */
    nearest: played.length ? played.reduce((sum, bar) => sum + Math.max(0, ...stored.map((s) => jaccard(bar, s))), 0) / played.length : 0,
    wholeBlocks,
  };
}
