-- mcp_navigator_lib.lua — what the phone's Navigator shows and does: the song map (tracks' items, markers, regions,
-- bar starts), the transport, and the bar of a position for agents (get_transport_state, get_time_selection).
-- Pure logic over an injected ReaScript API, unit-tested via wasmoon. Loaded by mcp_bridge.lua (ext.navigator).
--
-- Every position is in project seconds. REAPER's ruler can start elsewhere (Project Settings > start time), so the
-- feed carries that offset, and bars come from REAPER's own formatter, which applies the start measure.

local M = {}

M.MAX_ITEMS = 5000
M.MAX_BARS = 5000

local BARS = 1 -- format_timestr_pos mode: measures.beats

-- What was last seen in each tab, by the tab's pointer: { id, path, tracks = { [guid] = track } }
local seen = {}

-- Whether a tab still holds the project it did. REAPER keeps the tab's pointer when another file is opened there, and
-- the path changes when the same song is saved as a new version. Its tracks tell: saving, deleting some and undo leave the
-- others where they are, opening a file makes new ones. All must agree, because a few of many can land where an old one was.
local function same_project(was, path, tracks)
  if path ~= "" and path == was.path then return true end
  if not next(was.tracks) then return path == was.path end
  local kept = false
  for guid, track in pairs(tracks) do
    if was.tracks[guid] then
      if was.tracks[guid] ~= track then return false end
      kept = true
    end
  end
  return kept
end

-- Names an open project for as long as it stays open: an id of its own, and the file name ("" before its first save)
local function project_id(api, project, path)
  path = path or ""
  local key = tostring(project)
  local was = seen[key]
  local tracks = {}
  for i = 0, api.CountTracks(project) - 1 do
    local track = api.GetTrack(project, i)
    tracks[api.GetTrackGUID(track)] = track
  end
  seen[key] = { id = was and same_project(was, path, tracks) and was.id or api.genGuid(""), path = path, tracks = tracks }
  return seen[key].id, path:match("([^/\\]+)$") or ""
end

--- Which song this is, as it is now: "<project id>:<change count>". REAPER counts changes per project, so two open
--- projects can have the same count.
function M.stamp(api)
  local id = project_id(api, api.EnumProjects(-1))
  return id .. ":" .. tostring((api.GetProjectStateChangeCount(0)))
end

-- Every project tab, left to right: { project, id, name }. Forgets closed tabs: REAPER can give a new one the same pointer
local function open_projects(api)
  local list, still_open = {}, {}
  while true do
    local project, path = api.EnumProjects(#list)
    if not project then break end
    local id, name = project_id(api, project, path)
    list[#list + 1] = { project = project, id = id, name = name }
    still_open[tostring(project)] = true
  end
  for key in pairs(seen) do
    if not still_open[key] then seen[key] = nil end
  end
  return list
end

--- "97.1.00": the bar, beat and hundredths REAPER's ruler shows at a position
function M.bar_label(api, pos)
  return api.format_timestr_pos(pos, "", BARS)
end

--- Adds the bar of each position to a tool's answer: fields = { <field to add> = <position in seconds> }
function M.add_bars(api, out, fields)
  if not api.format_timestr_pos then return out end
  for name, pos in pairs(fields) do out[name] = M.bar_label(api, pos) end
  return out
end

-- REAPER's native colour as 0xRRGGBB, nil when none is set (bit 24 marks a custom colour)
local function rgb(api, native)
  native = math.floor(native or 0)
  if native & 0x1000000 == 0 then return nil end
  local r, g, b = api.ColorFromNative(native & 0xFFFFFF)
  return (r << 16) | (g << 8) | b
end

local function marks(api)
  local markers, regions, last = {}, {}, 0
  local i = 0
  while true do
    local ret, is_region, pos, stop, name, id, color = api.EnumProjectMarkers3(0, i)
    if ret == 0 then break end
    local m = { id = id, name = name, start = pos, color = rgb(api, color) }
    if is_region then
      m["end"] = stop
      regions[#regions + 1] = m
    else
      markers[#markers + 1] = m
    end
    last = math.max(last, is_region and stop or pos)
    i = i + 1
  end
  return markers, regions, last
end

-- Each bar's start, and where the number of beats in a bar changes: { <index into bars, from 1>, <beats> }
local function bar_grid(api, length)
  local bars, meters, beats = {}, {}, nil
  for i = 0, M.MAX_BARS - 1 do
    local start, _, _, num = api.TimeMap_GetMeasureInfo(0, i)
    if i > 0 and start >= length then break end
    bars[#bars + 1] = start
    if num ~= beats then
      beats = num
      meters[#meters + 1] = { #bars, num }
    end
  end
  return bars, meters
end

-- The end of the last item, marker or region
local function song_length(api, last_mark) return math.max(api.GetProjectLength(0), last_mark) end

--- How long the open project is, as the song map says
function M.length(api) return song_length(api, (select(3, marks(api)))) end

--- The song map. Tracks hidden in the arrange view are left out, and so are tracks without items (they are an
--- empty row on a phone). changes: the stamp state() reports, so the phone knows when to read this again.
function M.feed(api, stamp, project)
  local tracks, more, count = {}, 0, 0
  for i = 0, api.CountTracks(0) - 1 do
    local track = api.GetTrack(0, i)
    local n = api.CountTrackMediaItems(track)
    if n > 0 and api.IsTrackVisible(track, false) then
      local _, name = api.GetTrackName(track)
      local items = {}
      for k = 0, n - 1 do
        if count >= M.MAX_ITEMS then
          more = more + n - k
          break
        end
        local item = api.GetTrackMediaItem(track, k)
        count = count + 1
        items[#items + 1] = {
          start = api.GetMediaItemInfo_Value(item, "D_POSITION"),
          length = api.GetMediaItemInfo_Value(item, "D_LENGTH"),
          color = rgb(api, api.GetMediaItemInfo_Value(item, "I_CUSTOMCOLOR")),
          muted = api.GetMediaItemInfo_Value(item, "B_MUTE") ~= 0 or nil,
        }
      end
      tracks[#tracks + 1] = {
        index = i,
        name = name,
        color = rgb(api, api.GetTrackColor(track)),
        muted = api.GetMediaTrackInfo_Value(track, "B_MUTE") ~= 0 or nil,
        items = items,
      }
    end
  end

  local markers, regions, last = marks(api)
  local length = song_length(api, last)
  local bars, meters = bar_grid(api, length)
  return {
    project = project,
    changes = stamp,
    length = length,
    rulerOffset = api.GetProjectTimeOffset(0, false),
    firstBar = tonumber(M.bar_label(api, bars[1] or 0):match("^%-?%d+")) or 1,
    bars = bars,
    meters = meters,
    tracks = tracks,
    moreItems = more,
    markers = markers,
    regions = regions,
  }
end

--- Where REAPER is now, and which projects it has open. The active one's id is how `changes` begins.
function M.state(api, stamp)
  local projects = {}
  for i, p in ipairs(open_projects(api)) do projects[i] = { id = p.id, name = p.name } end
  local play = api.GetPlayState()
  local playing = play & 1 ~= 0
  local start, stop = api.GetSet_LoopTimeRange(false, false, 0, 0, false)
  return {
    changes = stamp,
    projects = projects,
    playing = playing,
    paused = play & 2 ~= 0,
    recording = play & 4 ~= 0,
    position = (play & 3 ~= 0) and api.GetPlayPosition() or api.GetCursorPosition(),
    ["repeat"] = api.GetSetRepeat(-1) == 1,
    loopStart = stop > start and start or nil,
    loopEnd = stop > start and stop or nil,
  }
end

local function is_time(v) return type(v) == "number" and v == v and v >= 0 and v < math.huge end

local actions = {}

function actions.play(api, p)
  if p.position ~= nil then api.SetEditCurPos(p.position, false, true) end
  if api.GetPlayState() & 1 == 0 then api.OnPlayButton() end
end

-- OnPauseButton toggles, so it is only pressed while REAPER plays
function actions.pause(api)
  if api.GetPlayState() & 3 == 1 then api.OnPauseButton() end
end

function actions.seek(api, p)
  if p.position == nil then return "position required" end
  -- Paused, REAPER would resume at the old play position: stop, so Play starts at the cursor
  if api.GetPlayState() & 3 == 2 then api.OnStopButton() end
  api.SetEditCurPos(p.position, false, true)
end

actions["repeat"] = function(api, p)
  if type(p.on) ~= "boolean" then return "on required" end
  api.GetSetRepeat(p.on and 1 or 0)
end

-- The time selection is what agents read (get_time_selection), the loop points are what Repeat plays; a preference
-- can unlink them, so both are set. No start: clear them.
function actions.loop(api, p)
  local start, stop = p.start or 0, p["end"] or 0
  if p.start ~= nil and not (is_time(p.start) and is_time(p["end"]) and p["end"] > p.start) then
    return "end must be after start"
  end
  api.GetSet_LoopTimeRange(true, false, start, stop, false)
  api.GetSet_LoopTimeRange(true, true, start, stop, false)
end

function actions.marker(api, p)
  if p.position == nil then return "position required" end
  local name = type(p.name) == "string" and p.name:sub(1, 200) or ""
  api.Undo_BeginBlock()
  local id = api.AddProjectMarker2(0, false, p.position, 0, name, -1, 0)
  api.Undo_EndBlock("Phone: Add marker", -1)
  if id < 0 then return "REAPER did not add the marker" end
end

-- Makes an open project the active one, for agents too. REAPER may play on in the background (a preference): stop it
function actions.project(api, p)
  for _, open in ipairs(open_projects(api)) do
    if open.id == p.id then
      if open.project ~= (api.EnumProjects(-1)) then
        if api.GetPlayState() ~= 0 then api.OnStopButton() end
        api.SelectProjectInstance(open.project)
      end
      return
    end
  end
  return "That project is no longer open in REAPER."
end

--- One transport request: { action = play|pause|seek|repeat|loop|marker|project, position?, on?, start?, end?, name?, id? }.
--- Answers the new state; changesBefore lets the caller see that only this request changed the song.
--- stamp is a function here: it is read before and after.
function M.transport(api, p, stamp)
  local run = type(p.action) == "string" and actions[p.action]
  if not run then return nil, "Unknown transport action: " .. tostring(p.action) end
  if p.position ~= nil and not is_time(p.position) then return nil, "position must be a time in seconds" end
  if api.GetPlayState() & 4 ~= 0 then return nil, "REAPER is recording, so the phone leaves the transport alone." end
  local before = stamp()
  local err = run(api, p)
  if err then return nil, err end
  local out = M.state(api, stamp())
  out.changesBefore = before
  return out
end

return M
