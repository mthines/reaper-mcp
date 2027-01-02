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
  tabs, active = { { "tab 1", "/music/song A.rpp" } }, 1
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
    CountTracks = function(p)
      if p == 0 then return #tracks end
      for _, t in ipairs(tabs) do if t[1] == p then return #(t[3] or {}) end end
    end,
    -- A tab's track objects are in [3], "<guid>/<which load of the file made it>"
    GetTrack = function(p, i)
      if p == 0 then return tracks[i + 1] end
      for _, t in ipairs(tabs) do if t[1] == p then return (t[3] or {})[i + 1] end end
    end,
    GetTrackGUID = function(t) return t:match("^[^/]+") end,
    genGuid = function() guids = (guids or 0) + 1; return "{guid " .. guids .. "}" end,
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
    EnumProjects = function(i) local t = tabs[i == -1 and active or i + 1]; if t then return t[1], t[2] end end,
    SelectProjectInstance = function(tab) for i, t in ipairs(tabs) do if t[1] == tab then active = i end end end,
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
    expect(await lua.doString('tabs[2] = { "tab 2", "/music/song A.rpp" }; active = 2; return lib.stamp(api)')).not.toBe(first);
    expect(await lua.doString('active = 1; changes = changes + 1; return lib.stamp(api)')).not.toBe(first);
  });

  it('adds a marker as one undo step and reports the counter it moved', async () => {
    const lua = await start();
    expect(await lua.doString('return request({ action = "marker", position = 7, name = "Too loud" })')).toMatchObject({ changesBefore: 7, changes: 8 });
    expect(await lua.doString('return { added[1][1], added[1][2], undo }')).toEqual([7, 'Too loud', 'Phone: Add marker']);
  });

  it('lists open projects by file name, and the change stamp names the active one', async () => {
    const lua = await start();
    await lua.doString('tabs = { { "tab 1", "/music/song A.rpp" }, { "tab 2", "" }, { "tab 3", "C:\\\\music\\\\song C.rpp" } }; active = 3');
    const state = (await lua.doString('return lib.state(api, lib.stamp(api))')) as { changes: string; projects: { id: string; name: string }[] };
    expect(state.projects.map((p) => p.name)).toEqual(['song A.rpp', '', 'song C.rpp']);
    expect(new Set(state.projects.map((p) => p.id)).size).toBe(3);
    expect(state.changes).toBe(`${state.projects[2].id}:7`);
  });

  it('lists open projects under an id that stays with the song, not with its tab or file name', async () => {
    const lua = await start();
    const id = async () => (await lua.doString('return lib.stamp(api)')) as string;
    await lua.doString('tabs[1] = { "tab 1", "", { "drums/1", "bass/1" } }');
    const song = await id();
    await lua.doString('tabs[1][3] = { "bass/1" }');
    expect(await id(), 'its first track deleted before it was ever saved').toBe(song);
    await lua.doString('tabs[1][2] = "/music/song.rpp"');
    expect(await id(), 'first save').toBe(song);
    await lua.doString('tabs[1][2] = "/music/song_1.rpp"');
    expect(await id(), 'saved as a new version').toBe(song);
    await lua.doString('tabs[1][3] = { "intro/1", "bass/1" }; tabs[1][2] = "/music/song_2.rpp"');
    expect(await id(), 'saved again after a track was added on top').toBe(song);
    // REAPER keeps the tab when another file is opened in it. An older version has the same track GUIDs, and one of its
    // tracks can land where the old one was
    await lua.doString('tabs[1] = { "tab 1", "/music/song_1.rpp", { "intro/2", "bass/1" } }');
    const older = await id();
    expect(older, 'an older version opened').not.toBe(song);
    await lua.doString('tabs[1] = { "tab 1", "/other/song_1.rpp", { "intro/3", "bass/3" } }');
    expect(await id(), 'the same file name from another folder').not.toBe(older);
  });

  it('lists open projects without taking a new unsaved tab for the closed one REAPER had at the same place', async () => {
    const lua = await start();
    const ids = async () => ((await lua.doString('return lib.state(api, "")')) as { projects: { id: string }[] }).projects.map((p) => p.id);
    await lua.doString('tabs[2] = { "tab 2", "" }');
    const [, closed] = await ids();
    await lua.doString('tabs[2] = nil');
    await ids();
    await lua.doString('tabs[2] = { "tab 2", "" }');
    expect((await ids())[1]).not.toBe(closed);
  });

  describe('picks a project', () => {
    const TWO = 'tabs[2] = { "tab 2", "/music/song B.rpp" }; play = 1';
    const ids = async (lua: LuaEngine) => ((await lua.doString('return lib.state(api, "")')) as { projects: { id: string }[] }).projects.map((p) => p.id);

    it('makes it the active one and stops the one that played', async () => {
      const lua = await start();
      await lua.doString(TWO);
      const [, second] = await ids(lua);
      expect(await lua.doString(`return lib.transport(api, { action = "project", id = "${second}" }, function() return lib.stamp(api) end)`))
        .toMatchObject({ playing: false, changes: `${second}:7` });
      expect(await lua.doString('return active')).toBe(2);
    });

    it('leaves the active one playing when it is picked again', async () => {
      const lua = await start();
      await lua.doString(TWO);
      const [first] = await ids(lua);
      expect(await lua.doString(`return request({ action = "project", id = "${first}" })`)).toMatchObject({ playing: true });
      expect(await lua.doString('return active')).toBe(1);
    });

    it.each([
      ['was closed', 'tabs[2] = nil'],
      ['made way for another file in its tab', 'tabs[2][2] = "/music/song C.rpp"'],
      ['is asked for during a recording', 'play = 5'],
    ])('refuses one that %s and stays where it is', async (_what, change) => {
      const lua = await start();
      await lua.doString(TWO);
      const [, second] = await ids(lua);
      await lua.doString(change);
      const before = await lua.doString('return play');
      expect(await lua.doString(`local out, err = request({ action = "project", id = "${second}" }); return err`)).toMatch(/no longer open|recording/);
      expect(await lua.doString('return { active, play }')).toEqual([1, before]);
    });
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
