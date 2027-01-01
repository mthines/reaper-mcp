/**
 * The phone Navigator's REAPER side (reaper/mcp_navigator_lib.lua) in real Lua (wasmoon), against a fake project:
 * 120 BPM in 4/4 for two bars (2 s each), then 60 BPM in 3/4 (3 s a bar), with the ruler starting at −10 s and the
 * first measure numbered 5. Expected values below are worked out from that, not read back from the lib.
 */
import { describe, it, expect, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { LuaFactory, type LuaEngine } from 'wasmoon';

const LIB = readFileSync(join(__dirname, '../../../reaper/mcp_navigator_lib.lua'), 'utf8');

const FAKE = `
  play, cursor, playpos, rep, changes = 0, 0, 0, 0, 7
  project = "song A"
  time_sel, loop_pts, added, pressed = {0, 0}, {0, 0}, {}, {}
  local red, blue = 0x1000000 | 0x0000FF, 0x1000000 | 0xFF0000 -- REAPER's native order here is BGR
  tracks = {
    { name = "Drums", color = red, visible = true, mute = 0, items = { { 0, 4, 0, 0 }, { 4, 6, blue, 1 } } },
    { name = "Hidden", color = 0, visible = false, mute = 0, items = { { 0, 4, 0, 0 } } },
    { name = "Folder", color = 0, visible = true, mute = 0, items = {} },
    { name = "Bass", color = 0, visible = true, mute = 1, items = { { 2, 2, 0, 0 } } },
  }
  marks = {
    { false, 4, 0, "Drop", 3, 0 },
    { true, 0, 4, "Verse", 1, red },
    { true, 4, 13, "Chorus", 2, 0 },
  }
  local function measure(t)
    if t < 4 then return math.floor(t / 2), (t % 2) / 0.5 end
    return 2 + math.floor((t - 4) / 3), (t - 4) % 3
  end
  api = {
    CountTracks = function() return #tracks end,
    GetTrack = function(_, i) return tracks[i + 1] end,
    GetTrackName = function(t) return true, t.name end,
    GetTrackColor = function(t) return t.color end,
    IsTrackVisible = function(t, mixer) assert(mixer == false); return t.visible end,
    CountTrackMediaItems = function(t) return #t.items end,
    GetTrackMediaItem = function(t, k) return t.items[k + 1] end,
    GetMediaItemInfo_Value = function(i, k) return i[({ D_POSITION = 1, D_LENGTH = 2, I_CUSTOMCOLOR = 3, B_MUTE = 4 })[k]] + 0.0 end,
    GetMediaTrackInfo_Value = function(t) return t.mute + 0.0 end,
    ColorFromNative = function(c) return c & 255, (c >> 8) & 255, (c >> 16) & 255 end,
    EnumProjectMarkers3 = function(_, i)
      local m = marks[i + 1]
      if not m then return 0 end
      return i + 1, m[1], m[2], m[3], m[4], m[5], m[6]
    end,
    GetProjectLength = function() return 10 end,
    GetProjectTimeOffset = function() return -10 end,
    TimeMap_GetMeasureInfo = function(_, i)
      if i < 2 then return i * 2.0, 0, 0, 4, 4, 120 end
      return 4 + (i - 2) * 3.0, 0, 0, 3, 4, 60
    end,
    format_timestr_pos = function(t, _, mode)
      assert(mode == 1)
      local m, beat = measure(t)
      return string.format("%d.%d.%02d", m + 5, math.floor(beat) + 1, math.floor((beat % 1) * 100 + 0.5))
    end,
    GetPlayState = function() return play end,
    GetPlayPosition = function() return playpos end,
    GetCursorPosition = function() return cursor end,
    GetSetRepeat = function(v) if v >= 0 then rep = v end; return rep end,
    SetEditCurPos = function(p, _, seek) cursor = p; if seek and play & 1 == 1 then playpos = p end end,
    OnPlayButton = function() if play & 2 == 0 then playpos = cursor end; play = 1 end,
    OnPauseButton = function() if play == 2 then play = 1 else play = 2 end end,
    OnStopButton = function() play = 0 end,
    GetSet_LoopTimeRange = function(set, is_loop, s, e)
      local r = is_loop and loop_pts or time_sel
      if set then r[1], r[2] = s, e end
      return r[1], r[2]
    end,
    Undo_BeginBlock = function() end,
    Undo_EndBlock = function(name) undo = name end,
    EnumProjects = function() return project, project .. ".rpp" end,
    GetProjectStateChangeCount = function() return changes end,
    AddProjectMarker2 = function(_, rgn, pos, _, name) added[#added + 1] = { pos, name }; changes = changes + 1; return 9 end,
  }
  lib = dofile("/lib/nav.lua")
  function request(t) return lib.transport(api, t, function() return changes end) end
`;

let engine: LuaEngine | undefined;
afterEach(() => {
  engine?.global.close();
  engine = undefined;
});

async function start() {
  const factory = new LuaFactory();
  await factory.mountFile('/lib/nav.lua', LIB);
  engine = await factory.createEngine();
  await engine.doString(FAKE);
  return engine;
}

interface Feed {
  length: number; rulerOffset: number; firstBar: number; bars: number[]; meters: number[][]; changes: number; moreItems: number; project: string;
  tracks: { index: number; name: string; color?: number; muted?: boolean; items: { start: number; length: number; color?: number; muted?: boolean }[] }[];
  markers: { id: number; name: string; start: number }[];
  regions: { id: number; name: string; start: number; end: number; color?: number }[];
}

describe('feed', () => {
  it('maps the visible tracks that have items, with REAPER’s colours as RGB', async () => {
    const lua = await start();
    const feed = (await lua.doString('return lib.feed(api, 7, "Song.rpp")')) as Feed;
    expect(feed.tracks.map((t) => [t.index, t.name])).toEqual([[0, 'Drums'], [3, 'Bass']]);
    expect(feed.tracks[0].color).toBe(0xff0000);
    expect(feed.tracks[0].items).toMatchObject([{ start: 0, length: 4 }, { start: 4, length: 6, color: 0x0000ff, muted: true }]);
    expect(feed.tracks[1].muted).toBe(true);
    expect(feed).toMatchObject({ changes: 7, project: 'Song.rpp', moreItems: 0 });
  });

  it('gives each bar’s start across a tempo and meter change, the first bar’s number and the ruler’s offset', async () => {
    const lua = await start();
    const feed = (await lua.doString('return lib.feed(api, 7, "")')) as Feed;
    // The Chorus region ends at 13 s, after the last item at 10 s: the song is that long
    expect(feed.length).toBe(13);
    expect(feed.bars).toEqual([0, 2, 4, 7, 10]);
    expect(feed.meters).toEqual([[1, 4], [3, 3]]);
    expect(feed.firstBar).toBe(5);
    expect(feed.rulerOffset).toBe(-10);
  });

  it('separates markers from regions', async () => {
    const lua = await start();
    const feed = (await lua.doString('return lib.feed(api, 7, "")')) as Feed;
    expect(feed.markers).toMatchObject([{ id: 3, name: 'Drop', start: 4 }]);
    expect(feed.regions).toMatchObject([{ id: 1, name: 'Verse', start: 0, end: 4, color: 0xff0000 }, { id: 2, name: 'Chorus', start: 4, end: 13 }]);
  });

  it('stops at the item limit and says how many it left out', async () => {
    const lua = await start();
    const feed = (await lua.doString('lib.MAX_ITEMS = 1; return lib.feed(api, 7, "")')) as Feed;
    expect(feed.tracks[0].items).toHaveLength(1);
    expect(feed.moreItems).toBe(2);
  });
});

describe('transport', () => {
  it('plays from a position, and seeking while it plays moves the playback', async () => {
    const lua = await start();
    expect(await lua.doString('return request({ action = "play", position = 4 })')).toMatchObject({ playing: true, position: 4 });
    expect(await lua.doString('return request({ action = "seek", position = 7 })')).toMatchObject({ playing: true, position: 7 });
  });

  it('pauses once: a second pause does not resume', async () => {
    const lua = await start();
    await lua.doString('request({ action = "play", position = 4 }); request({ action = "pause" })');
    expect(await lua.doString('return request({ action = "pause" })')).toMatchObject({ playing: false, paused: true });
  });

  it('plays from where a paused song was moved to, not from where it was paused', async () => {
    const lua = await start();
    await lua.doString('request({ action = "play", position = 4 }); request({ action = "pause" }); request({ action = "seek", position = 10 })');
    expect(await lua.doString('return request({ action = "play" })')).toMatchObject({ playing: true, position: 10 });
  });

  it('sets the range agents read and the range Repeat plays, and clears both', async () => {
    const lua = await start();
    expect(await lua.doString('return request({ action = "loop", start = 4, ["end"] = 7 })')).toMatchObject({ loopStart: 4, loopEnd: 7 });
    expect(await lua.doString('return { time_sel[1], time_sel[2], loop_pts[1], loop_pts[2] }')).toEqual([4, 7, 4, 7]);
    await lua.doString('request({ action = "loop" })');
    expect(await lua.doString('return { time_sel[1], time_sel[2], loop_pts[1], loop_pts[2] }')).toEqual([0, 0, 0, 0]);
  });

  it('turns Repeat on and off', async () => {
    const lua = await start();
    expect(await lua.doString('return request({ action = "repeat", on = true })')).toMatchObject({ repeat: true });
    expect(await lua.doString('return request({ action = "repeat", on = false })')).toMatchObject({ repeat: false });
  });

  it('tells two open projects with the same change count apart', async () => {
    const lua = await start();
    const first = await lua.doString('return lib.stamp(api)');
    expect(await lua.doString('return lib.stamp(api)')).toBe(first);
    expect(await lua.doString('project = "song B"; return lib.stamp(api)')).not.toBe(first);
    expect(await lua.doString('project = "song A"; changes = changes + 1; return lib.stamp(api)')).not.toBe(first);
  });

  it('adds a marker as one undo step and reports the counter it moved', async () => {
    const lua = await start();
    expect(await lua.doString('return request({ action = "marker", position = 7, name = "Too loud" })')).toMatchObject({ changesBefore: 7, changes: 8 });
    expect(await lua.doString('return { added[1][1], added[1][2], undo }')).toEqual([7, 'Too loud', 'Phone: Add marker']);
  });

  it.each([
    ['an unknown action', '{ action = "record" }', 'Unknown transport action'],
    ['a negative position', '{ action = "seek", position = -1 }', 'position must be'],
    ['a seek to nowhere', '{ action = "seek" }', 'position required'],
    ['a loop that ends before it starts', '{ action = "loop", start = 7, ["end"] = 4 }', 'end must be after start'],
    ['a loop without an end', '{ action = "loop", start = 7 }', 'end must be after start'],
  ])('refuses %s and moves nothing', async (_what, request, message) => {
    const lua = await start();
    expect(await lua.doString(`local out, err = request(${request}); return err`)).toContain(message);
    expect(await lua.doString('return { play, cursor, time_sel[2] }')).toEqual([0, 0, 0]);
  });

  it('leaves a recording alone', async () => {
    const lua = await start();
    expect(await lua.doString('play = 5; local out, err = request({ action = "pause" }); return err')).toContain('recording');
    expect(await lua.doString('return play')).toBe(5);
  });
});

describe('bars for the agent', () => {
  it('names the bar of each position as the ruler does', async () => {
    const lua = await start();
    // 3.25 s: bar 2 (numbered 6) started at 2 s, half-second beats, so beat 3 and a half. 8 s: bar 4 started at 7 s, one-second beats
    expect(await lua.doString('return lib.add_bars(api, { cursorPosition = 3.25 }, { cursorBar = 3.25, playBar = 8 })'))
      .toEqual({ cursorPosition: 3.25, cursorBar: '6.3.50', playBar: '8.2.00' });
  });
});
