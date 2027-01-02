/** The song map the phone's server sends, and where a position falls in it. Positions are project seconds. */

export interface SongItem { start: number; length: number; color?: number; muted?: boolean }
export interface SongTrack { index: number; name: string; color?: number; muted?: boolean; items: SongItem[] }
export interface SongMark { id: number; name: string; start: number; color?: number }
export interface Song {
  project: string;
  /** Transport's changes when this was read */
  changes: string;
  length: number;
  /** What REAPER's ruler shows at second 0 */
  rulerOffset: number;
  firstBar: number;
  /** Each bar's start */
  bars: number[];
  /** Where the beats in a bar change: [index into bars, from 1; beats] */
  meters: [number, number][];
  tracks: SongTrack[];
  moreItems: number;
  markers: SongMark[];
  regions: (SongMark & { end: number })[];
}

export interface Section { key: string; name: string; start: number; end: number; color?: number; marker: boolean }

/** A position that lands a rounding error before a beat is on that beat */
const EPSILON = 1e-6;

/** Index of the last of the ascending `starts` at or before `position`, never below 0 */
function lastAt(starts: number[], position: number): number {
  let low = 0;
  let high = starts.length - 1;
  while (low < high) {
    const mid = Math.ceil((low + high) / 2);
    if (starts[mid] <= position + EPSILON) low = mid;
    else high = mid - 1;
  }
  return low;
}

/** "97.1": bar and beat, counted as REAPER's ruler does */
export function barLabel(song: Song, position: number): string {
  if (song.bars.length === 0) return '–';
  const beatsIn = (i: number) => song.meters.filter(([bar]) => bar <= i + 1).at(-1)?.[1] ?? 4;
  let i = lastAt(song.bars, position);
  let start = song.bars[i];
  const beats = beatsIn(i);
  let length = song.bars[i + 1] - start;
  if (i === song.bars.length - 1) {
    // No bar starts after the last one: it and those past the song's end go on at the beat before it
    length = i > 0 ? ((start - song.bars[i - 1]) / beatsIn(i - 1)) * beats : song.length;
    const past = length > 0 ? Math.max(0, Math.floor((position - start) / length + EPSILON)) : 0;
    i += past;
    start += past * length;
  }
  const beat = length > 0 ? Math.floor(((position - start) / length) * beats + EPSILON) : 0;
  return `${song.firstBar + i}.${Math.min(Math.max(beat, 0), beats - 1) + 1}`;
}

/** "3:47.2": the time REAPER's ruler shows */
export function rulerLabel(song: Song, position: number): string {
  const tenths = Math.floor((position + song.rulerOffset) * 10 + EPSILON * 10);
  const abs = Math.abs(tenths);
  const sec = Math.floor(abs / 10);
  return `${tenths < 0 ? '-' : ''}${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}.${abs % 10}`;
}

/** The song's parts in order: its regions, or the stretches between markers when it has no regions */
export function sections(song: Song): Section[] {
  const from = song.regions.length > 0
    ? song.regions.map((r) => ({ key: `r${r.id}`, name: r.name || `Region ${r.id}`, start: r.start, end: r.end, color: r.color, marker: false }))
    : song.markers.map((m) => ({
        key: `m${m.id}`,
        name: m.name || `Marker ${m.id}`,
        start: m.start,
        color: m.color,
        marker: true,
        end: Math.min(...song.markers.map((o) => o.start).filter((s) => s > m.start), Math.max(song.length, m.start)),
      }));
  return from.filter((s) => s.end > s.start).sort((a, b) => a.start - b.start);
}

/** Where the tags go: the sections, and the markers set inside regions */
export function stops(song: Song): Section[] {
  const markers = song.regions.length > 0 ? sections({ ...song, regions: [] }) : [];
  return [...sections(song), ...markers].sort((a, b) => a.start - b.start);
}

/** The part at a position; where regions overlap, the one that started last */
export function sectionAt(song: Song, position: number): Section | undefined {
  return sections(song).filter((s) => s.start <= position + EPSILON && position + EPSILON < s.end).at(-1);
}

/** The marker or region start before (-1) or after (1) a position; the song's start before the first */
export function stepMark(song: Song, position: number, direction: -1 | 1, playing: boolean): number | undefined {
  const starts = [...new Set([0, ...song.markers.map((m) => m.start), ...song.regions.map((r) => r.start)])].sort((a, b) => a - b);
  if (direction === 1) return starts.find((s) => s > position + 0.01);
  // While it plays, a second tap has to get past the marker the first one jumped to
  return starts.filter((s) => s < position - (playing ? 1 : 0.01)).at(-1) ?? 0;
}

/** The bar start before or after a position */
export function stepBar(song: Song, position: number, direction: -1 | 1, playing = false): number {
  if (direction === 1) return song.bars.find((b) => b > position + 0.01) ?? song.length;
  return song.bars.filter((b) => b < position - (playing ? 0.5 : 0.01)).at(-1) ?? 0;
}

/** What to paste to the agent: "Chorus, bar 97.1 (3:47.2), looping bar 89.1 to 97.1 (3:29.0 to 3:47.2)" */
export function describePosition(song: Song, position: number, loop?: { start: number; end: number }): string {
  const section = sectionAt(song, position);
  const at = `${section ? `${section.name}, ` : ''}bar ${barLabel(song, position)} (${rulerLabel(song, position)})`;
  if (!loop) return at;
  return `${at}, looping bar ${barLabel(song, loop.start)} to ${barLabel(song, loop.end)} (${rulerLabel(song, loop.start)} to ${rulerLabel(song, loop.end)})`;
}

/** An item's or a mark's colour as CSS; undefined leaves the stylesheet's own */
export function cssColor(color: number | undefined): string | undefined {
  return color === undefined ? undefined : `#${color.toString(16).padStart(6, '0')}`;
}
