-- mcp_render_lib.lua — renders tracks (post-FX) to temp WAVs for the analysis tools.
-- Pure logic over an injected ReaScript API (and an optional io/os table), unit-tested via
-- wasmoon against a fake. Loaded by mcp_bridge.lua.
--
-- REAPER can only render through its progress window, which takes focus, so the point of this
-- lib is to render as rarely as possible:
--   * a cache keeps the last renders (per track and range) and hands them out again until the
--     project changes: any command that writes (`note_write`) or any change REAPER's own
--     project state counter sees, a render older than TTL, or a file that is gone;
--   * several tracks go through ONE stem render when they do not feed each other;
--   * on macOS the app that had focus is brought back after the render.
-- The cache owns its files (the server never deletes them): it evicts the oldest past
-- MAX_ENTRIES / MAX_BYTES and `purge` removes the rest on exit.

local M = {}

M.PREFIX = "mcp_render_"
M.LEGACY_PREFIX = "mcp_aes_"
M.SAMPLE_RATE = 44100
M.MAX_ENTRIES = 12
M.MAX_BYTES = 1500 * 1024 * 1024
M.TTL = 600 -- seconds
M.MAX_TRACKS = 16
M.REAPER_BUNDLE = "com.cockos.reaper"
M.MAX_DRY_SECONDS = 120 -- a dry read blocks REAPER while it reads: longer ranges go to a real render
M.DRY_CHUNK = 220500    -- samples per channel read at a time (5 s at 44100), so memory stays small
M.JUNCTION_MARGIN = 0.5 -- s: an item end this close before the range still counts as inside it
M.JUNCTION_REACH = 5.5  -- s: how far after an item's end another item makes it a junction (a read is 5 s)

local epoch = 0   -- bumped by every command that writes: a parameter set through the API may not move REAPER's counter
local cache = {}  -- oldest first: { key, path, bytes, at, stamp, media }
local passes = 0  -- makes every render's file names unique within one bridge run

local function num(v) return type(v) == "number" and v == v and v ~= math.huge and v ~= -math.huge end
local function int(v) return num(v) and v == math.floor(v) end

local function mkenv(e)
  e = e or {}
  local o = e.os or os
  return { io = e.io or io, os = o, now = e.now or o.time }
end

--- A command that may change what a render sounds like ran: every cached render is stale
function M.note_write() epoch = epoch + 1 end

--- Forget everything without touching files (tests)
function M.reset() epoch = 0; cache = {}; passes = 0 end

function M.cached_count() return #cache end

-- ---------------------------------------------------------------------------
-- Files
-- ---------------------------------------------------------------------------

local function file_info(env, path)
  local f = env.io.open(path, "rb")
  if not f then return nil end
  local magic = f:read(4)
  local size = 0
  if f.seek then
    local ok, s = pcall(f.seek, f, "end")
    if ok and num(s) then size = s end
  end
  f:close()
  return { wav = magic == "RIFF", magic = magic, bytes = size }
end

local function remove_file(env, path) pcall(env.os.remove, path) end

local function temp_dir(reaper, env)
  local dir
  if reaper.GetTempPath then
    dir = reaper.GetTempPath()
  else
    local t = env.os.tmpname()
    dir = t:match("^(.+)[/\\][^/\\]+$")
    env.os.remove(t)
    -- Windows' os.tmpname() is a bare name like "\\s3k4." with no folder in it
    if not dir and env.os.getenv then
      for _, var in ipairs({ "TEMP", "TMP" }) do
        local v = env.os.getenv(var)
        if v and v ~= "" then dir = v; break end
      end
    end
    dir = dir or "/tmp"
  end
  if dir:sub(-1) ~= "/" and dir:sub(-1) ~= "\\" then dir = dir .. "/" end
  return dir
end

-- ---------------------------------------------------------------------------
-- Cache
-- ---------------------------------------------------------------------------

-- The project's state as the cache sees it: our write counter plus REAPER's own, which counts per project, so the
-- project too: two open songs can have the same count. nil when REAPER cannot say, which turns the cache off.
local function stamp_parts(reaper)
  if not reaper.GetProjectStateChangeCount then return nil end
  return epoch, reaper.GetProjectStateChangeCount(0)
end
local function stamp_of(reaper)
  local e, c = stamp_parts(reaper)
  local project = reaper.EnumProjects and (reaper.EnumProjects(-1))
  return e and (e .. ":" .. tostring(project) .. ":" .. tostring(c)) or nil
end

local function drop(env, i)
  local entry = table.remove(cache, i)
  if entry then remove_file(env, entry.path) end
end

-- Keys the running call hands out: its files must outlive it, so eviction leaves them alone.
-- A call may render MAX_TRACKS tracks, more than MAX_ENTRIES; the next call trims the cache again.
-- A call can render again inside itself (the lane tracks that feed a master or folder parent): the keys
-- are forgotten only when the outermost call starts, so the inner one cannot evict the outer one's files.
local in_call = {}
local call_depth = 0

-- Entries from another project state, past their TTL or whose file is gone
local function drop_stale(env, stamp)
  local now = env.now()
  for i = #cache, 1, -1 do
    local e = cache[i]
    if in_call[e.key] then
      -- The running call hands this one out: a render inside it must not delete it. The next call decides.
    elseif stamp == nil or e.stamp ~= stamp or now - e.at > M.TTL then
      drop(env, i)
    elseif not file_info(env, e.path) then
      table.remove(cache, i)
    end
  end
end

local function lookup(env, key)
  for i, e in ipairs(cache) do
    if e.key == key then
      table.remove(cache, i)
      cache[#cache + 1] = e -- most recently used last
      in_call[key] = true
      return e
    end
  end
end

local function store(env, entry)
  for i = #cache, 1, -1 do
    if cache[i].key == entry.key then drop(env, i) end
  end
  cache[#cache + 1] = entry
  in_call[entry.key] = true
  local total = 0
  for _, e in ipairs(cache) do total = total + e.bytes end
  -- Never evict a render this call made or returned, even when they alone are over the budget
  local i = 1
  while i <= #cache and (#cache > M.MAX_ENTRIES or total > M.MAX_BYTES) do
    if in_call[cache[i].key] then
      i = i + 1
    else
      total = total - cache[i].bytes
      drop(env, i)
    end
  end
end

--- Delete every cached render (bridge exit)
function M.purge(e)
  local env = mkenv(e)
  while #cache > 0 do drop(env, #cache) end
end

--- Delete renders a previous bridge run left in the temp folder
function M.sweep(reaper, e)
  local env = mkenv(e)
  if not reaper.EnumerateFiles then return 0 end
  local dir = temp_dir(reaper, env)
  local doomed = {}
  local i = 0
  while true do
    local name = reaper.EnumerateFiles(dir, i)
    if not name then break end
    if name:sub(-4) == ".wav" and (name:sub(1, #M.PREFIX) == M.PREFIX or name:sub(1, #M.LEGACY_PREFIX) == M.LEGACY_PREFIX) then
      doomed[#doomed + 1] = name
    end
    i = i + 1
  end
  for _, name in ipairs(doomed) do remove_file(env, dir .. name) end
  return #doomed
end

-- ---------------------------------------------------------------------------
-- Focus (macOS)
-- ---------------------------------------------------------------------------

local function is_mac(reaper)
  local name = reaper.GetOS and reaper.GetOS() or ""
  return name:find("^OSX") ~= nil or name:find("^macOS") ~= nil
end

local function current_front(reaper)
  if not (is_mac(reaper) and reaper.ExecProcess) then return nil end
  local ok, out = pcall(reaper.ExecProcess,
    "/bin/sh -c 'lsappinfo info -only bundleid \"$(lsappinfo front)\"'", 1500)
  if not ok or type(out) ~= "string" then return nil end
  local id = out:match('"CFBundleIdentifier"%s*=%s*"([^"]+)"')
  -- The id goes on a command line: only the characters a bundle id has
  if not id or not id:match("^[%w%.%-_]+$") then return nil end
  return id
end

--- Bundle id of the app that has focus, when it is not REAPER (nil: nothing to bring back)
function M.front_app(reaper)
  local id = current_front(reaper)
  return id ~= M.REAPER_BUNDLE and id or nil
end

--- Bring the app front_app saw back to the front, if REAPER (its render window) now has focus. Someone
--- who switched to another app during a long render is left where they went.
function M.restore_front(reaper, id)
  if not id or not reaper.ExecProcess then return false end
  if current_front(reaper) ~= M.REAPER_BUNDLE then return false end
  local ok = pcall(reaper.ExecProcess, "/usr/bin/open -b " .. id, 2000)
  return ok
end

-- ---------------------------------------------------------------------------
-- Render
-- ---------------------------------------------------------------------------

local function track_name(reaper, track, index, master)
  if master then return "MASTER" end
  local name = ({reaper.GetSetMediaTrackInfo_String(track, "P_NAME", "", false)})[2] or ""
  if name == "" then name = "Track " .. (index + 1) end
  return name
end

local function track_id(reaper, t)
  if t.master then return "master" end
  return reaper.GetTrackGUID and reaper.GetTrackGUID(t.track) or ("#" .. t.index)
end

-- Two tracks feed each other (folder parent/child, a send between them): rendered together, the
-- one's stem could carry the other, so they never share a render
local function related(reaper, a, b)
  local function ancestor(x, y)
    if not reaper.GetParentTrack then return false end
    local p = reaper.GetParentTrack(y)
    local guard = 0
    while p and guard < 64 do
      if p == x then return true end
      p = reaper.GetParentTrack(p)
      guard = guard + 1
    end
    return false
  end
  local function sends(x, y)
    if not (reaper.GetTrackNumSends and reaper.GetTrackSendInfo_Value) then return false end
    for i = 0, reaper.GetTrackNumSends(x, 0) - 1 do
      if reaper.GetTrackSendInfo_Value(x, 0, i, "P_DESTTRACK") == y then return true end
    end
    return false
  end
  return ancestor(a, b) or ancestor(b, a) or sends(a, b) or sends(b, a)
end

local function capture(reaper)
  local s = {}
  local function str(key) return ({reaper.GetSetProjectInfo_String(0, key, "", false)})[2] or "" end
  local function val(key) return reaper.GetSetProjectInfo(0, key, 0, false) end
  s.file, s.pattern, s.format, s.format2 = str("RENDER_FILE"), str("RENDER_PATTERN"), str("RENDER_FORMAT"), str("RENDER_FORMAT2")
  s.bounds, s.settings = val("RENDER_BOUNDSFLAG"), val("RENDER_SETTINGS")
  s.start, s.stop = val("RENDER_STARTPOS"), val("RENDER_ENDPOS")
  s.srate, s.channels = val("RENDER_SRATE"), val("RENDER_CHANNELS")
  -- Delivery processing set_render_settings stores in the project: an analysis render must hear the raw mix
  s.normalize, s.dither = val("RENDER_NORMALIZE"), val("RENDER_DITHER")
  s.count = reaper.CountTracks(0)
  s.solo, s.selected = {}, {}
  for i = 0, s.count - 1 do
    local t = reaper.GetTrack(0, i)
    s.solo[i] = reaper.GetMediaTrackInfo_Value(t, "I_SOLO")
    s.selected[i] = reaper.IsTrackSelected(t)
  end
  return s
end

local function restore(reaper, s)
  reaper.GetSetProjectInfo_String(0, "RENDER_FILE", s.file, true)
  reaper.GetSetProjectInfo_String(0, "RENDER_PATTERN", s.pattern, true)
  reaper.GetSetProjectInfo_String(0, "RENDER_FORMAT", s.format, true)
  reaper.GetSetProjectInfo_String(0, "RENDER_FORMAT2", s.format2, true)
  reaper.GetSetProjectInfo(0, "RENDER_BOUNDSFLAG", s.bounds, true)
  reaper.GetSetProjectInfo(0, "RENDER_SETTINGS", s.settings, true)
  reaper.GetSetProjectInfo(0, "RENDER_STARTPOS", s.start, true)
  reaper.GetSetProjectInfo(0, "RENDER_ENDPOS", s.stop, true)
  reaper.GetSetProjectInfo(0, "RENDER_SRATE", s.srate, true)
  reaper.GetSetProjectInfo(0, "RENDER_CHANNELS", s.channels, true)
  reaper.GetSetProjectInfo(0, "RENDER_NORMALIZE", s.normalize, true)
  reaper.GetSetProjectInfo(0, "RENDER_DITHER", s.dither, true)
  for i = 0, s.count - 1 do
    local t = reaper.GetTrack(0, i)
    reaper.SetMediaTrackInfo_Value(t, "I_SOLO", s.solo[i] or 0)
    reaper.SetTrackSelected(t, s.selected[i] or false)
  end
end

-- Output, bounds and format a render of the analysis tools always uses
local function apply_common(reaper, dir, start, stop)
  reaper.GetSetProjectInfo_String(0, "RENDER_FILE", dir, true)
  reaper.GetSetProjectInfo(0, "RENDER_BOUNDSFLAG", 0, true) -- custom time range
  reaper.GetSetProjectInfo(0, "RENDER_STARTPOS", start, true)
  reaper.GetSetProjectInfo(0, "RENDER_ENDPOS", stop, true)
  -- WAV at 44100 Hz stereo, whatever the user last rendered. "evaw" is REAPER's WAV fourcc
  reaper.GetSetProjectInfo_String(0, "RENDER_FORMAT", "evaw", true)
  -- No secondary file: a format that cannot write at this rate (a video format a new project inherits)
  -- stops the render on a modal error, which blocks the bridge until someone closes it
  reaper.GetSetProjectInfo_String(0, "RENDER_FORMAT2", "", true)
  reaper.GetSetProjectInfo(0, "RENDER_SRATE", M.SAMPLE_RATE, true)
  reaper.GetSetProjectInfo(0, "RENDER_CHANNELS", 2, true)
  reaper.GetSetProjectInfo(0, "RENDER_NORMALIZE", 0, true)
  reaper.GetSetProjectInfo(0, "RENDER_DITHER", 0, true)
end

local function solo_only(reaper, count, targets)
  for i = 0, count - 1 do reaper.SetMediaTrackInfo_Value(reaper.GetTrack(0, i), "I_SOLO", 0) end
  local first = true
  for _, t in ipairs(targets) do
    if not t.master then
      reaper.SetMediaTrackInfo_Value(t.track, "I_SOLO", 1)
      if first then reaper.SetOnlyTrackSelected(t.track); first = false else reaper.SetTrackSelected(t.track, true) end
    end
  end
end

-- wake_lanes: start (the same block in mcp_render_lib.lua and mcp_project_lib.lua; a test keeps them equal)
-- REAPER 7.86 renders the audio items of every fixed-lane track as digital silence until the transport has
-- run once since the project was opened (a lane track with MIDI items and an instrument has sound). It was
-- also seen twice later in a session, for a reason not found, so one wake per project is not enough. A
-- render, a solo or rewriting the playing lane does not help; Play and Stop in the same defer cycle do, for
-- every track and for the renders that follow.

-- Why the transport must not be started from here: it would move other gear or wait for it. nil = it may.
local EXTERNAL_SYNC = 40620 -- Toggle external timecode synchronization
local function transport_sync(api)
  if api.GetToggleCommandState and api.GetToggleCommandState(EXTERNAL_SYNC) == 1 then
    return "external timecode synchronization is on"
  end
  if api.get_config_var_string then
    -- One bit per MIDI output that sends clock; the suffixes hold the outputs past the first 32
    for _, suffix in ipairs({ "", "_h", "_x", "_x_h" }) do
      local ok, bits = api.get_config_var_string("midiouts_clock" .. suffix)
      if ok and (tonumber(bits) or 0) ~= 0 then return "a MIDI output sends clock" end
    end
  end
  return nil
end

-- Wake the lanes before a render. Returns nil, or why they were left alone although a track has them.
local function wake_lanes(api)
  if not (api.GetPlayState and api.OnPlayButton and api.OnStopButton) then return nil end
  if api.GetPlayState() ~= 0 then return nil end -- playing, paused or recording: never touched
  local lanes = false
  for i = 0, api.CountTracks(0) - 1 do
    if api.GetMediaTrackInfo_Value(api.GetTrack(0, i), "I_FREEMODE") == 2 then lanes = true; break end
  end
  if not lanes then return nil end
  local sync = transport_sync(api)
  if sync then return sync end
  local cursor = api.GetCursorPosition and api.GetCursorPosition()
  -- Each in its own pcall: whatever Play does, Stop runs
  pcall(api.OnPlayButton)
  pcall(api.OnStopButton)
  -- A preference moves the edit cursor on stop
  if cursor and api.SetEditCurPos and api.GetCursorPosition() ~= cursor then api.SetEditCurPos(cursor, false, false) end
  return nil
end
-- REAPER's default preference takes all media offline while its window is not the active one, which is
-- the normal state when an agent drives it. A render then writes silence for every audio item and reports
-- success. An offline source has sample rate 0 and length 0, and so does a missing file; an image or a video
-- without sound has sample rate 0 too, but a length (seen live, REAPER 7.86).
local SET_ALL_ONLINE = 40101 -- Item: Set all media online
local NO_SAMPLES = { MIDI = true, MIDIPOOL = true, EMPTY = true, CLICK = true, LTC = true, RPP_PROJECT = true, VIDEOEFFECT = true }

-- The source that has the file of an item's active take: a section or a reversed take wraps it
local function file_source(api, item)
  local take = api.GetActiveTake(item)
  local src = take and api.GetMediaItemTake_Source(take)
  local parent = src and api.GetMediaSourceParent and api.GetMediaSourceParent(src)
  while parent do src, parent = parent, api.GetMediaSourceParent(parent) end
  return src
end

-- Names of the active takes whose audio REAPER cannot read now
local function offline_media(api)
  local names, seen, items = {}, {}, {}
  for i = 0, (api.CountMediaItems(0) or 0) - 1 do
    local item = api.GetMediaItem(0, i)
    local src = file_source(api, item)
    if src and not NO_SAMPLES[api.GetMediaSourceType(src, "")] and (api.GetMediaSourceSampleRate(src) or 0) == 0
       and (api.GetMediaSourceLength(src) or 0) == 0 then
      local file = api.GetMediaSourceFileName(src, "")
      file = file ~= "" and file or "(unnamed)"
      items[item] = file
      if not seen[file] then seen[file] = true; names[#names + 1] = file end
    end
  end
  return names, items
end

-- Bring media back that only the preference took offline. With the preference off, someone set the items
-- offline on purpose. The action moves the project's state counter every time while a file is missing, so it
-- only runs when one of the files is there to be read. Returns the names that stay unreadable, and their items.
local function bring_media_online(api)
  if not (api.CountMediaItems and api.GetMediaItem and api.GetActiveTake and api.GetMediaItemTake_Source and api.GetMediaSourceType
      and api.GetMediaSourceSampleRate and api.GetMediaSourceLength and api.GetMediaSourceFileName) then return {}, {} end
  local names, items = offline_media(api)
  if #names == 0 then return names, items end
  if api.get_config_var_string then
    local ok, value = api.get_config_var_string("offlineinact")
    if ok and ((tonumber(value) or 1) & 1) == 0 then return names, items end
  end
  local there = not api.file_exists
  for _, name in ipairs(names) do there = there or api.file_exists(name) end
  if not there then return names, items end
  api.Main_OnCommand(SET_ALL_ONLINE, 0)
  return offline_media(api)
end
-- wake_lanes: end

-- A file's size and a hash of samples of it: its first bytes and PROBES places spread over the rest.
-- nil when it cannot be opened.
local PROBES, PROBE_BYTES = 8, 1024
local function fingerprint(env, path)
  local f = env.io.open(path, "rb")
  if not f then return nil end
  local size = f:seek("end") or 0
  local hash = 0
  for i = 0, PROBES do
    f:seek("set", math.floor(math.max(size - PROBE_BYTES, 0) * i / PROBES))
    local block = f:read(PROBE_BYTES) or ""
    for at = 1, #block - 7, 8 do hash = hash * 31 ~ string.unpack("<i8", block, at) end
    for at = #block - #block % 8 + 1, #block do hash = hash * 31 ~ block:byte(at) end
  end
  f:close()
  return size .. ":" .. hash
end

-- What the project's source files hold now, as one string: a render is only good while it stays the same.
-- nil when a file that exists cannot be read, so nobody can tell.
local function media_state(reaper, env)
  if not (reaper.CountMediaItems and reaper.GetMediaItem and reaper.GetActiveTake and reaper.GetMediaItemTake_Source
      and reaper.GetMediaSourceFileName) then return nil end
  local seen, out = {}, {}
  for i = 0, (reaper.CountMediaItems(0) or 0) - 1 do
    local src = file_source(reaper, reaper.GetMediaItem(0, i))
    local file = src and reaper.GetMediaSourceFileName(src, "") or ""
    if file ~= "" and not seen[file] then
      seen[file] = true
      local state = fingerprint(env, file)
      if not state and reaper.file_exists and reaper.file_exists(file) then return nil end
      out[#out + 1] = file .. "|" .. (state or "missing")
    end
  end
  return table.concat(out, "\n")
end

-- Bring the media online and keep the cached renders. Losing focus takes media offline without moving REAPER's
-- counter, and bringing it back moves it (seen live, REAPER 7.86): the renders cached before still sound the
-- same, unless a file came back, went missing or was overwritten since.
-- Returns the items that stay unreadable, and true when the counter moved.
local function check_media(reaper, env)
  local before = stamp_of(reaper)
  local _, items = bring_media_online(reaper)
  local after = stamp_of(reaper)
  if before ~= after and #cache > 0 then
    local media = media_state(reaper, env)
    for _, c in ipairs(cache) do
      if c.stamp == before and media and c.media == media then c.stamp = after end
    end
  end
  return items, before ~= after
end

-- One REAPER render for a group: the master mix alone, one track, or several unrelated tracks as
-- stems of the selection. Sets t.path on every target it rendered; leaves the rest for a fallback.
local function render_group(reaper, env, ctx, group)
  passes = passes + 1
  local base = M.PREFIX .. ctx.id .. "_" .. passes
  local master = group[1].master
  -- Render mode: 0 = the master mix; 3 = stems of the SELECTED tracks only (2 lists no target in
  -- REAPER 7 and silently renders the master mix instead)
  reaper.GetSetProjectInfo(0, "RENDER_SETTINGS", master and 0 or 3, true)
  solo_only(reaper, ctx.saved.count, group)
  if #group == 1 then
    reaper.GetSetProjectInfo_String(0, "RENDER_PATTERN", base, true)
    group[1].expect = ctx.dir .. base .. ".wav"
  else
    -- One file per stem: the pattern names the track number, and the targets REAPER lists tell which file is whose
    reaper.GetSetProjectInfo_String(0, "RENDER_PATTERN", base .. "_$tracknumber", true)
    local listed = ({reaper.GetSetProjectInfo_String(0, "RENDER_TARGETS", "", false)})[2] or ""
    local byNumber = {}
    for target in listed:gmatch("[^;\n]+") do
      local file = target:match("([^/\\]+)$") or target
      local n = file:match("^" .. base:gsub("%p", "%%%0") .. "_(%d+)")
      if n then byNumber[tonumber(n)] = target end
    end
    for _, t in ipairs(group) do
      t.expect = byNumber[t.index + 1]
      if not t.expect then return false end -- not what we predicted: nothing rendered, the caller goes one by one
    end
  end
  -- REAPER may have lost focus, and taken media offline again, since the pass before this one
  local items, moved = check_media(reaper, env)
  for item, file in pairs(items) do ctx.offline[item] = file end
  if moved or not ctx.media then ctx.media = media_state(reaper, env) end
  -- Action 42230 = render with the most recent settings, auto-close the dialog. Synchronous: it
  -- blocks the defer loop until the render is done
  reaper.Main_OnCommand(42230, 0)
  for _, t in ipairs(group) do t.rendered, t.media = t.expect, ctx.media end
  return true
end

-- ---------------------------------------------------------------------------
-- Dry read
-- ---------------------------------------------------------------------------
-- A render opens REAPER's progress window, which takes focus and blocks the UI. For tools that only
-- need the track's own audio, the audio accessor reads it in-process instead: the items as they
-- play (stretch markers, rate and item edits applied) BEFORE track FX, pan and the fader, with no
-- window and no focus change. It cannot hear what the track does not carry itself (a folder's
-- children, audio arriving by send, a MIDI instrument), so those tracks still get a real render.

local function has_accessor(reaper)
  return reaper.CreateTrackAudioAccessor and reaper.GetAudioAccessorSamples
    and reaper.DestroyAudioAccessor and reaper.new_array and true or false
end

-- The track's playback offset in seconds (0 when it is off); what a render hears
local function play_offset_s(reaper, track)
  local flag = reaper.GetMediaTrackInfo_Value(track, "I_PLAY_OFFSET_FLAG")
  if flag & 1 ~= 0 then return 0 end
  local v = reaper.GetMediaTrackInfo_Value(track, "D_PLAY_OFFSET")
  if flag & 2 ~= 0 then
    local srate = reaper.GetSetProjectInfo(0, "PROJECT_SRATE", 0, false)
    if not srate or srate <= 0 then srate = M.SAMPLE_RATE end
    return v / srate
  end
  return v
end

-- Take FX the accessor hears: REAPER's own (JS:, Cockos). A third-party take FX (Melodyne seen live,
-- REAPER 7.40) can make it return silence, so such an item is left to a real render.
local function take_fx_readable(reaper, take)
  if not reaper.TakeFX_GetCount then return true end
  for k = 0, reaper.TakeFX_GetCount(take) - 1 do
    local _, name = reaper.TakeFX_GetFXName(take, k, "")
    name = tostring(name or "")
    if not (name:match("^JS:") or name:find("(Cockos)", 1, true)) then return false end
  end
  return true
end

-- A take pitch (D_PITCH) or a take Pitch envelope is not heard by the accessor (seen live in REAPER 7.40:
-- an envelope came back as one stale shift held across whole stretches), so such a take is rendered for real
local function take_pitch_readable(reaper, take)
  if reaper.GetMediaItemTakeInfo_Value(take, "D_PITCH") ~= 0 then return false end
  local env = reaper.GetTakeEnvelopeByName and reaper.GetTakeEnvelopeByName(take, "Pitch")
  if env and reaper.CountEnvelopePoints(env) > 0 then return false end
  return true
end

-- Whether REAPER plays this item's lane: C_LANEPLAYS is 1 (exclusive) or 2 (layered) on a playing lane and on
-- a track without lanes, 0 on a lane that does not play, -1 on a hidden lane of a formerly fixed-lane track
-- REAPER 6 has no C_LANEPLAYS and reads 0 for it, so a 0 only means "does not play" on a fixed-lane track
local function lane_plays(reaper, item, track)
  local v = reaper.GetMediaItemInfo_Value(item, "C_LANEPLAYS")
  if v == -1 then return false end
  if v == 0 then return reaper.GetMediaTrackInfo_Value(track, "I_FREEMODE") ~= 2 end
  return true
end

-- Whether a dry read of this track over the range says what the track plays: audio items only,
-- not a folder parent, not the master, and a range short enough to read in one go
local function dry_eligible(reaper, t, start, stop)
  if t.master or not has_accessor(reaper) then return false end
  if stop - start > M.MAX_DRY_SECONDS then return false end
  if reaper.GetMediaTrackInfo_Value(t.track, "I_FOLDERDEPTH") == 1 then return false end
  -- audio arriving by send is not in the track's own items
  if reaper.GetTrackNumSends and reaper.GetTrackNumSends(t.track, -1) > 0 then return false end
  local off = play_offset_s(reaper, t.track)
  if start - off < 0 then return false end -- the accessor has no audio before the project start
  local audio = false
  local spans = {}
  for j = 0, reaper.CountTrackMediaItems(t.track) - 1 do
    local item = reaper.GetTrackMediaItem(t.track, j)
    local p = reaper.GetMediaItemInfo_Value(item, "D_POSITION") + off
    local l = reaper.GetMediaItemInfo_Value(item, "D_LENGTH")
    spans[#spans + 1] = { p, p + l }
    if p < stop and p + l > start then
      -- The accessor reads every item, a lane that does not play included (seen live in REAPER 7.40: three
      -- lanes with one playing read back as the sum of all three). A render plays only the playing lanes.
      if not lane_plays(reaper, item, t.track) then return false end
      local take = reaper.GetActiveTake(item)
      if take and not reaper.TakeIsMIDI(take) then audio = true else return false end
      if not take_fx_readable(reaper, take) then return false end
      if not take_pitch_readable(reaper, take) then return false end
    end
  end
  if not audio then return false end
  -- Where one item ends and another plays on right after it (a split, a crossfade, an overlap), the
  -- accessor can run the first item's source on into a read that crosses its end, with different
  -- audio each time (seen live in REAPER 7.40). Reads that start after the junction, or end before
  -- it, are exact: only a range with such a junction in it is left to a real render.
  for _, a in ipairs(spans) do
    if a[2] > start - M.JUNCTION_MARGIN and a[2] < stop then
      for _, b in ipairs(spans) do
        if b ~= a and b[1] < a[2] + M.JUNCTION_REACH and b[2] > a[2] then return false end
      end
    end
  end
  return true
end

local function pcm24(x)
  if x ~= x then return 0 end
  local v = math.floor(x * 8388607 + 0.5)
  if v > 8388607 then return 8388607 elseif v < -8388608 then return -8388608 end
  return v
end

-- Interleaved float samples -> little-endian 24-bit PCM
local function pack24(samples, count)
  local parts, i = {}, 1
  while i <= count do
    local m = math.min(1536, count - i + 1)
    local ints = {}
    for k = 1, m do ints[k] = pcm24(samples[i + k - 1]) end
    parts[#parts + 1] = string.pack("<" .. string.rep("i3", m), table.unpack(ints))
    i = i + m
  end
  return table.concat(parts)
end

-- The spans of project time the track's items cover (sorted, merged), moved by the playback offset
local function item_spans(reaper, track, off)
  local spans = {}
  for j = 0, reaper.CountTrackMediaItems(track) - 1 do
    local item = reaper.GetTrackMediaItem(track, j)
    local p = reaper.GetMediaItemInfo_Value(item, "D_POSITION") + off
    local e = p + reaper.GetMediaItemInfo_Value(item, "D_LENGTH")
    spans[#spans + 1] = { p, e }
  end
  table.sort(spans, function(a, b) return a[1] < b[1] end)
  local merged = {}
  for _, sp in ipairs(spans) do
    local last = merged[#merged]
    if last and sp[1] <= last[2] then
      if sp[2] > last[2] then last[2] = sp[2] end
    else
      merged[#merged + 1] = { sp[1], sp[2] }
    end
  end
  return merged
end

-- Silence the frames of an interleaved stereo chunk that no item covers (the accessor plays on
-- past the end of an item whose source goes on). t0 = project time of the first frame.
local function silence_outside(samples, frames, t0, sr, spans)
  local function frame_at(t) return math.max(0, math.min(frames, math.floor((t - t0) * sr + 0.5))) end
  local function zero(a, b) for k = a, b - 1 do samples[k * 2 + 1] = 0; samples[k * 2 + 2] = 0 end end
  local pos = 0
  for _, sp in ipairs(spans) do
    local a, b = frame_at(sp[1]), frame_at(sp[2])
    if a > pos then zero(pos, a) end
    if b > pos then pos = b end
    if pos >= frames then return end
  end
  zero(pos, frames)
end

-- Read [start, stop) of a track's own audio into a 24-bit stereo WAV at SAMPLE_RATE. true, or false + reason
-- (the half-written file is removed).
local function dry_read(reaper, env, path, track, start, stop)
  local sr = M.SAMPLE_RATE
  local total = math.floor((stop - start) * sr + 0.5)
  local f = env.io.open(path, "wb")
  if not f then return false, "cannot write " .. path end
  local bytes = total * 6
  f:write("RIFF", string.pack("<I4", 36 + bytes), "WAVEfmt ", string.pack("<I4I2I2I4I4I2I2", 16, 1, 2, sr, sr * 6, 6, 24),
    "data", string.pack("<I4", bytes))
  local acc = reaper.CreateTrackAudioAccessor(track)
  -- What a render also hears: the track's playback offset and polarity switch
  local off = play_offset_s(reaper, track)
  local sign = reaper.GetMediaTrackInfo_Value(track, "B_PHASE") ~= 0 and -1 or 1
  local spans = item_spans(reaper, track, off)
  local ok, err = pcall(function()
    local done = 0
    while done < total do
      local n = math.min(M.DRY_CHUNK, total - done)
      local t0 = start + done / sr
      local buf = reaper.new_array(n * 2)
      local ret = reaper.GetAudioAccessorSamples(acc, sr, 2, t0 - off, n, buf)
      if ret < 0 then error("audio accessor read failed (" .. tostring(ret) .. ")") end
      if ret == 0 then
        -- the accessor has no audio here: silence
        f:write(string.rep("\0", n * 6))
      else
        local samples = buf.table(1, n * 2)
        silence_outside(samples, n, t0, sr, spans)
        if sign < 0 then for k = 1, n * 2 do samples[k] = -samples[k] end end
        f:write(pack24(samples, n * 2))
      end
      done = done + n
    end
  end)
  pcall(reaper.DestroyAudioAccessor, acc)
  f:close()
  if not ok then remove_file(env, path); return false, tostring(err) end
  return true
end

local function playback_info(reaper, t)
  local offset_ms, inverted = 0, false
  if not t.master then
    local flag = reaper.GetMediaTrackInfo_Value(t.track, "I_PLAY_OFFSET_FLAG")
    if flag & 1 == 0 then
      local v = reaper.GetMediaTrackInfo_Value(t.track, "D_PLAY_OFFSET")
      local srate = reaper.GetSetProjectInfo(0, "PROJECT_SRATE", 0, false)
      if not srate or srate <= 0 then srate = M.SAMPLE_RATE end
      offset_ms = (flag & 2 ~= 0) and (v / srate * 1000) or (v * 1000)
    end
    inverted = reaper.GetMediaTrackInfo_Value(t.track, "B_PHASE") ~= 0
  end
  return offset_ms, inverted
end

-- ---------------------------------------------------------------------------
-- Silent renders of fixed-lane tracks
-- ---------------------------------------------------------------------------
-- A fixed-lane track can come back from a render as digital silence while REAPER plays it (reported on
-- REAPER 7.86 with a playing lane set to exclusive). Nothing in the render says so, and the tools measure
-- the silence, so a track whose lanes say it has sound is checked and the caller is told.

local function item_plays(reaper, item, track, off, start, stop)
  local p = reaper.GetMediaItemInfo_Value(item, "D_POSITION") + off
  local l = reaper.GetMediaItemInfo_Value(item, "D_LENGTH")
  return p < stop and p + l > start and lane_plays(reaper, item, track)
    and reaper.GetMediaItemInfo_Value(item, "B_MUTE") == 0
end

-- Does this track's sound reach the target (a track, or the master) by folders, the main send or sends, unmuted?
local function reaches(reaper, track, t, seen)
  if track == t.track then return true end
  if seen[track] or reaper.GetMediaTrackInfo_Value(track, "B_MUTE") ~= 0 then return false end
  seen[track] = true
  if reaper.GetMediaTrackInfo_Value(track, "B_MAINSEND") ~= 0 then
    local parent = reaper.GetParentTrack(track)
    if not parent and t.master then return true end
    if parent and reaches(reaper, parent, t, seen) then return true end
  end
  for i = 0, reaper.GetTrackNumSends(track, 0) - 1 do
    if reaper.GetTrackSendInfo_Value(track, 0, i, "B_MUTE") == 0
       and reaches(reaper, reaper.GetTrackSendInfo_Value(track, 0, i, "P_DESTTRACK"), t, seen) then return true end
  end
  return false
end

-- Unreadable files that this track's items play in the range
local function unreadable_files(reaper, track, offline, start, stop)
  local names, seen, off = {}, {}, nil
  for j = 0, reaper.CountTrackMediaItems(track) - 1 do
    local item = reaper.GetTrackMediaItem(track, j)
    local file = offline[item]
    off = file and (off or play_offset_s(reaper, track))
    if file and not seen[file] and item_plays(reaper, item, track, off, start, stop) then
      names[#names + 1] = file
      seen[file] = true
    end
  end
  return names
end

-- The first five, and how many more
local function short_list(names)
  return table.concat(names, ", ", 1, math.min(#names, 5)) .. (#names > 5 and (" and " .. (#names - 5) .. " more") or "")
end

-- Keep these warnings out of the cached lane diagnostics: media availability can change between calls.
local function media_warnings(reaper, t, offline, start, stop)
  if not next(offline) or (not t.master and reaper.GetMediaTrackInfo_Value(t.track, "B_MUTE") ~= 0) then return t.warnings end
  local own, feeding = {}, {}
  for i = 0, reaper.CountTracks(0) - 1 do
    local track = reaper.GetTrack(0, i)
    local names = unreadable_files(reaper, track, offline, start, stop)
    if track == t.track then
      own = names
    elseif #names > 0 and reaches(reaper, track, t, {}) then
      for _, name in ipairs(names) do feeding[#feeding + 1] = name .. " (" .. track_name(reaper, track, i, false) .. ")" end
    end
  end
  if #own + #feeding == 0 then return t.warnings end
  local warnings = { table.unpack(t.warnings or {}) }
  if #own > 0 then warnings[#warnings + 1] = "Media offline or missing on this track: " .. short_list(own) end
  if #feeding > 0 then warnings[#warnings + 1] = "Media offline or missing on tracks that feed this render: " .. short_list(feeding) end
  return warnings
end

-- Audio items that REAPER plays on this track's playing lanes inside the range: how many (0: nothing should sound)
local function playing_lane_audio(reaper, track, start, stop)
  if reaper.GetMediaTrackInfo_Value(track, "I_FREEMODE") ~= 2 then return 0 end
  if reaper.GetMediaTrackInfo_Value(track, "B_MUTE") ~= 0 then return 0 end
  if reaper.GetMediaTrackInfo_Value(track, "D_VOL") <= 0 then return 0 end
  local off = play_offset_s(reaper, track)
  local n = 0
  for j = 0, reaper.CountTrackMediaItems(track) - 1 do
    local item = reaper.GetTrackMediaItem(track, j)
    if item_plays(reaper, item, track, off, start, stop) then
      local take = reaper.GetActiveTake(item)
      if take and not reaper.TakeIsMIDI(take) then n = n + 1 end
    end
  end
  return n
end

-- true when the WAV at path holds only zero samples, false when it holds sound, nil when it cannot be read
local function wav_is_silent(env, path)
  local f = env.io.open(path, "rb")
  if not f then return nil end
  local ok, res = pcall(function()
    local head = f:read(12)
    if not head or #head < 12 or head:sub(1, 4) ~= "RIFF" or head:sub(9, 12) ~= "WAVE" then return nil end
    while true do
      local h = f:read(8)
      if not h or #h < 8 then return nil end
      local size = string.unpack("<I4", h, 5)
      if h:sub(1, 4) == "data" then
        local left = size
        while left > 0 do
          local chunk = f:read(math.min(left, 1048576))
          if not chunk or #chunk == 0 then break end
          if chunk:find("[^%z]") then return false end
          left = left - #chunk
        end
        return true
      end
      if size > 1048576 then return nil end
      local skipped = f:read(size + size % 2)
      if not skipped then return nil end
    end
  end)
  f:close()
  if ok then return res end
  return nil
end

local function lane_warnings(reaper, env, t, path, start, stop)
  if t.master then return nil end
  local items = playing_lane_audio(reaper, t.track, start, stop)
  if items == 0 or wav_is_silent(env, path) ~= true then return nil end
  return { string.format(
    "This track uses fixed lanes and its render is digital silence, although %d audio item%s on playing lanes cover%s the range, "
    .. "so the numbers below measure silence, not the track. Measure it live (measure_tracks) or analyze an item's source file instead.",
    items, items == 1 and "" or "s", items == 1 and "s" or "") }
end

-- A master or folder-parent render that leaves a fixed-lane track out does not come back silent: it is
-- only quieter (reported: the master measured the drums alone). The tracks that feed it are the ones to
-- check, so they are rendered on their own (from the cache when they were) and any that is silent is named.
local function feeder_candidates(reaper, t, start, stop)
  local out = {}
  local count = reaper.CountTracks(0)
  local first, depth = 0, 0
  if not t.master then
    first, depth = t.index + 1, reaper.GetMediaTrackInfo_Value(t.track, "I_FOLDERDEPTH")
  end
  for j = first, count - 1 do
    if not t.master and depth <= 0 then break end
    local tr = reaper.GetTrack(0, j)
    if not tr then break end
    if not t.master then depth = depth + reaper.GetMediaTrackInfo_Value(tr, "I_FOLDERDEPTH") end
    local reaches = not t.master or reaper.GetMediaTrackInfo_Value(tr, "B_MAINSEND") ~= 0
    if reaches and playing_lane_audio(reaper, tr, start, stop) > 0 and #out < M.MAX_TRACKS then out[#out + 1] = j end
  end
  return out
end

local function feeder_warnings(reaper, params, t)
  if not (t.master or reaper.GetMediaTrackInfo_Value(t.track, "I_FOLDERDEPTH") == 1) then return nil end
  local cands = feeder_candidates(reaper, t, params.startTime, params.endTime)
  if #cands == 0 then return nil end
  local res = M.render_tracks(reaper, {
    trackIndices = cands, startTime = params.startTime, endTime = params.endTime,
    commandId = tostring(params.commandId or "") .. "f", restoreFocus = params.restoreFocus, feeders = false,
  }, params.env)
  if not res then return nil end
  local names = {}
  for _, r in ipairs(res.tracks) do if r.warnings then names[#names + 1] = r.trackName end end
  if #names == 0 then return nil end
  return { string.format(
    "Fixed-lane tracks that feed this render came back from their own render as digital silence (%s), although their playing lanes "
    .. "have audio in the range, so the numbers below leave them out. Measure it live (measure_tracks) instead.", short_list(names)) }
end

--- Render (or reuse) the given tracks over a range.
--- params: trackIndices (0-based, -1 = master), startTime, endTime, commandId, fresh (skip the
--- cache), restoreFocus (false: leave focus where the render put it).
--- Returns { tracks = { per track, in order }, rendered = n, cached = n } or nil, error.
local function render_tracks(reaper, params, e)
  local env = mkenv(e)
  local indices = params.trackIndices
  if type(indices) ~= "table" or #indices == 0 then return nil, "Missing required param: trackIndices" end
  if #indices > M.MAX_TRACKS then return nil, "Too many tracks: max " .. M.MAX_TRACKS .. " per call" end
  if not (num(params.startTime) and num(params.endTime)) then return nil, "Missing required params: startTime, endTime" end
  if params.endTime <= params.startTime then return nil, "endTime must be greater than startTime" end

  -- Resolve everything before anything is touched
  local seen, targets = {}, {}
  for i, idx in ipairs(indices) do
    if not (int(idx) and idx >= -1) then return nil, "Bad track index: " .. tostring(idx) end
    if seen[idx] then return nil, "trackIndices must not repeat a track" end
    seen[idx] = true
    local master = idx == -1
    local track = master and reaper.GetMasterTrack(0) or reaper.GetTrack(0, idx)
    if not track then return nil, "Track " .. tostring(idx) .. " not found" end
    targets[i] = { index = idx, track = track, master = master, name = track_name(reaper, track, idx, master) }
    targets[i].key = string.format("%s|%.4f|%.4f", track_id(reaper, targets[i]), params.startTime, params.endTime)
    -- dry: read the track's own audio instead of rendering it, where that says what the track plays.
    -- A dry read is cached under its own key: it is not what a render of the track sounds like.
    if params.dry == true and dry_eligible(reaper, targets[i], params.startTime, params.endTime) then
      targets[i].planned_dry = true
      targets[i].key = targets[i].key .. "|dry"
    end
  end

  local offline = check_media(reaper, env)
  local stamp = stamp_of(reaper)
  drop_stale(env, stamp)
  local cached = 0
  local missing = {}
  for _, t in ipairs(targets) do
    local hit = stamp and params.fresh ~= true and lookup(env, t.key)
    if hit then
      t.path, t.cached, t.dry, t.warnings = hit.path, true, t.planned_dry == true, hit.warnings
      cached = cached + 1
    else
      missing[#missing + 1] = t
    end
  end

  -- Dry reads first: no window, no focus change. A track whose read fails is rendered after all.
  local dry_count = 0
  if #missing > 0 and params.dry == true then
    local rest, media = {}, nil
    local id = tostring(params.commandId or env.now()):gsub("-", ""):sub(1, 16)
    for _, t in ipairs(missing) do
      local done = false
      if t.planned_dry then
        passes = passes + 1
        media = media or media_state(reaper, env)
        local path = temp_dir(reaper, env) .. M.PREFIX .. "dry_" .. id .. "_" .. passes .. ".wav"
        local ok, res = pcall(dry_read, reaper, env, path, t.track, params.startTime, params.endTime)
        if ok and res then
          local info = file_info(env, path)
          t.path, t.dry, done = path, true, true
          dry_count = dry_count + 1
          if stamp and info then store(env, { key = t.key, path = path, bytes = info.bytes, at = env.now(), stamp = stamp, media = media }) end
        else
          t.planned_dry = false
          t.key = t.key:gsub("|dry$", "")
        end
      end
      if not done then rest[#rest + 1] = t end
    end
    missing = rest
  end

  if #missing > 0 then
    local ctx = {
      id = tostring(params.commandId or env.now()):gsub("-", ""):sub(1, 16),
      dir = temp_dir(reaper, env),
      saved = capture(reaper),
      offline = offline,
    }
    local front = params.restoreFocus ~= false and M.front_app(reaper) or nil

    local ok, err = pcall(function()
      wake_lanes(reaper)
      apply_common(reaper, ctx.dir, params.startTime, params.endTime)
      -- The master is its own render. The tracks go together where they do not feed each other
      local groups, loose = {}, {}
      for _, t in ipairs(missing) do
        if t.master then
          groups[#groups + 1] = { t }
        else
          local placed = false
          for _, g in ipairs(loose) do
            local free = true
            for _, o in ipairs(g) do if related(reaper, t.track, o.track) then free = false; break end end
            if free then g[#g + 1] = t; placed = true; break end
          end
          if not placed then loose[#loose + 1] = { t } end
        end
      end
      for _, g in ipairs(loose) do groups[#groups + 1] = g end
      for _, g in ipairs(groups) do
        if not render_group(reaper, env, ctx, g) then
          -- The stems' files could not be told apart: one render per track instead
          for _, t in ipairs(g) do render_group(reaper, env, ctx, { t }) end
        end
      end
    end)

    local restored, rerr = pcall(restore, reaper, ctx.saved)
    if not restored then
      reaper.ShowConsoleMsg("[reaper-mcp] Warning: failed to restore render settings: " .. tostring(rerr) .. "\n")
    end
    M.restore_front(reaper, front)
    if not ok then return nil, "Render failed: " .. tostring(err) end

    -- Our own settings writes may have moved REAPER's counter: renders cached before this pass are
    -- still good when nothing else changed since the lookup, the source files included, so they follow the counter
    local after = stamp_of(reaper)
    if stamp and after and after ~= stamp then
      for _, c in ipairs(cache) do if c.stamp == stamp and c.media == ctx.media then c.stamp = after end end
    end

    for _, t in ipairs(missing) do
      local path = t.rendered
      local info = path and file_info(env, path)
      if not info then
        return nil, "Render produced no output file at: " .. tostring(path or t.expect)
      end
      -- RENDER_FORMAT was set to "evaw"; if REAPER ignored it the file could be any codec the user last rendered.
      -- Fail here rather than in the sidecar with a confusing "Cannot read audio file"
      if not info.wav then
        remove_file(env, path)
        return nil, "Render produced a non-WAV file (RENDER_FORMAT may not have been applied). " ..
          "First 4 bytes: " .. (info.magic and string.format("%q", info.magic) or "<empty>")
      end
      t.path = path
      t.warnings = lane_warnings(reaper, env, t, path, params.startTime, params.endTime)
      if after then
        -- Its media changed in a later pass: this call still hands it out, the next one renders again
        local current = t.media == ctx.media and after or "stale"
        store(env, { key = t.key, path = path, bytes = info.bytes, at = env.now(), stamp = current, media = t.media, warnings = t.warnings })
      end
    end
    -- The lane tracks feeding a master or folder parent, rendered on their own (this may render again)
    if params.feeders ~= false then
      for _, t in ipairs(missing) do
        if not t.warnings then
          local w = feeder_warnings(reaper, { startTime = params.startTime, endTime = params.endTime, commandId = params.commandId,
            restoreFocus = params.restoreFocus, env = e }, t)
          if w then
            t.warnings = w
            for _, c in ipairs(cache) do if c.key == t.key then c.warnings = w end end
          end
        end
      end
    end
  end

  local out = {}
  for i, t in ipairs(targets) do
    -- A feeder render is asked only whether its lanes came back silent
    local warnings = t.warnings
    if call_depth == 1 then warnings = media_warnings(reaper, t, offline, params.startTime, params.endTime) end
    local offset_ms, inverted = playback_info(reaper, t)
    out[i] = {
      trackIndex = t.index,
      trackName = t.name,
      wavPath = t.path,
      durationSeconds = params.endTime - params.startTime,
      sampleRate = M.SAMPLE_RATE,
      channelCount = 2,
      playOffsetMs = offset_ms,
      phaseInverted = inverted,
      cached = t.cached == true,
      -- true: the track's own audio before its FX, pan and fader (read, not rendered)
      dry = t.dry == true,
      -- The cache deletes its files itself: callers must leave them alone
      cacheOwned = true,
      warnings = warnings,
    }
  end
  return { tracks = out, rendered = #missing, cached = cached, dryRead = dry_count }
end

function M.render_tracks(reaper, params, e)
  if call_depth == 0 then in_call = {} end
  call_depth = call_depth + 1
  local ok, res, err = pcall(render_tracks, reaper, params, e)
  call_depth = call_depth - 1
  if not ok then error(res, 0) end
  return res, err
end

--- One track: the shape render_track_to_wav has always returned
function M.render_track(reaper, params, e)
  if params.trackIndex == nil then return nil, "Missing required param: trackIndex" end
  local p = {}
  for k, v in pairs(params) do p[k] = v end
  p.trackIndices = { params.trackIndex }
  local res, err = M.render_tracks(reaper, p, e)
  if not res then return nil, err end
  return res.tracks[1]
end

return M
