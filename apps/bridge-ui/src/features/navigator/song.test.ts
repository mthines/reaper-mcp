import { describe, expect, it } from 'vitest';
import { SONG } from './fixtures.js';
import { barLabel, rulerLabel, sectionAt, sections, stepMark } from './song.js';

describe('positions as REAPER’s ruler shows them', () => {
  // Bar 5 (2 s, 4 beats), bar 6 (1.5 s, 3 beats), bar 7 (1.5 s, 3 beats, the song's last)
  const song = { ...SONG, bars: [0, 2, 3.5], meters: [[1, 4], [2, 3]] as [number, number][], length: 5 };

  it('counts beats through a change of meter', () => {
    expect([0, 1.49, 1.5, 2, 3, 3.5, 4.9].map((t) => barLabel(song, t))).toEqual(['5.1', '5.3', '5.4', '6.1', '6.3', '7.1', '7.3']);
  });

  it('goes on counting at and past the song’s end, where a loop can end', () => {
    expect([78, 79.5, 80, 82.5].map((t) => barLabel(SONG, t))).toEqual(['44.1', '44.4', '45.1', '46.2']);
  });

  it('puts a position a rounding error before a beat on that beat', () => {
    expect(barLabel(song, 1.9999999999)).toBe('6.1');
    expect(rulerLabel(song, 0.7999999999)).toBe('1:00.8');
  });

  it('shows time before zero on a ruler that starts below it', () => {
    expect(rulerLabel({ ...SONG, rulerOffset: -2 }, 0.5)).toBe('-0:01.5');
  });
});

describe('sections', () => {
  it('are the stretches between markers when there are no regions', () => {
    const song = { ...SONG, regions: [], markers: [{ id: 2, name: '', start: 50 }, { id: 1, name: 'A', start: 10 }] };
    expect(sections(song).map((s) => [s.name, s.start, s.end])).toEqual([['A', 10, 50], ['Marker 2', 50, 80]]);
  });

  it('end where the next begins', () => {
    expect([15.9, 16, 60].map((t) => sectionAt(SONG, t)?.name)).toEqual(['Intro', 'Verse', undefined]);
  });

  it('let a second tap back pass the marker that just started playing', () => {
    expect(stepMark(SONG, 32.4, -1, true)).toBe(16);
    expect(stepMark(SONG, 32.4, -1, false)).toBe(32);
  });
});
