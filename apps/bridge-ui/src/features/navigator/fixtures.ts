import type { Song } from './song.js';

/** 40 bars of 4/4 at 120 BPM (2 s a bar) on a ruler that starts at 1:00 and bar 5, in three regions */
export const SONG: Song = {
  project: 'Night Drive',
  changes: 'a:7',
  length: 80,
  rulerOffset: 60,
  firstBar: 5,
  bars: Array.from({ length: 40 }, (_, i) => i * 2),
  meters: [[1, 4]],
  tracks: [
    { index: 0, name: 'Drums', color: 0x62c48f, items: [{ start: 0, length: 80 }] },
    { index: 1, name: 'Bass', color: 0x6aa5d8, items: [{ start: 16, length: 64 }] },
    { index: 2, name: 'Guitars', items: [{ start: 16, length: 15.5 }, { start: 32, length: 24, color: 0xf3a6c0 }, { start: 64, length: 16, muted: true }] },
    { index: 4, name: 'Vocals', color: 0x8f76d6, items: [{ start: 17, length: 13 }, { start: 33, length: 22 }, { start: 57, length: 6 }] },
    { index: 5, name: 'Hits', color: 0xe0b35a, items: [{ start: 15.9, length: 0.1 }, { start: 31.9, length: 0.1 }, { start: 55.9, length: 0.1 }] },
  ],
  moreItems: 0,
  markers: [{ id: 1, name: 'fix snare', start: 40 }],
  regions: [
    { id: 1, name: 'Intro', start: 0, end: 16 },
    { id: 2, name: 'Verse', start: 16, end: 32 },
    { id: 3, name: 'Chorus', start: 32, end: 56 },
  ],
};

/** A long song: a region every 8 bars, markers inside them, and names that do not fit a tag */
export const LONG_SONG: Song = {
  ...SONG,
  length: 640,
  bars: Array.from({ length: 320 }, (_, i) => i * 2),
  tracks: SONG.tracks.map((t) => ({ ...t, items: Array.from({ length: 8 }, (_, i) => t.items.map((item) => ({ ...item, start: item.start + i * 80 }))).flat() })),
  markers: Array.from({ length: 20 }, (_, i) => ({ id: i + 1, name: i === 7 ? 'the snare is far too loud here and the bass drops out' : i % 3 ? '' : `fix ${i + 1}`, start: i * 32 + 20, color: i % 2 ? 0xf5b84b : undefined })),
  regions: Array.from({ length: 20 }, (_, i) => ({ id: i + 1, name: i === 2 ? 'Chorus with the whole band and the extra guitars' : ['Intro', 'Verse', 'Chorus', 'Breakdown'][i % 4], start: i * 32, end: i * 32 + 32, color: [0x3f6f99, 0x62c48f, 0xf3a6c0, 0x8f76d6][i % 4] })),
};
