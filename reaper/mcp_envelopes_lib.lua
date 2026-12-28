-- mcp_envelopes_lib.lua — track envelopes, their points and automation items.
--
-- Pure logic: every function takes the ReaScript API as `api`, so it runs
-- under a fake API in unit tests (envelopes-lib.test.ts). Loaded by
-- mcp_bridge.lua with dofile.
--
-- Values: a point's `value` is the raw envelope value REAPER stores. Volume
-- envelopes are fader-scaled by default (716.2 = 0 dB), so for those every
-- point also reads and writes `db`, converted with the envelope's own scaling
-- mode (ScaleToEnvelopeMode / ScaleFromEnvelopeMode).
--
-- Automation items: `automationItemIndex` (optional on every point tool)
-- addresses the points inside one automation item instead of the underlying
-- envelope. Instances of one pool share their points, so an edit to one is an
-- edit to all of them.
--
-- Every function validates all of its input before the first write, so a
-- refused request changes nothing. Writes happen inside one undo block.

local M = {}

-- Built-in envelopes REAPER creates and shows with a native action (the
-- reliable path: a hand-written chunk was rejected on some tracks). Width has
-- no such action and falls back to the chunk.
M.BUILTIN = {
  ["Volume"] = { action = 40406, chunk = "VOLENV2", neutral = 1 },
  ["Pan"] = { action = 40407, chunk = "PANENV2", neutral = 0 },
  ["Mute"] = { action = 40867, chunk = "MUTEENV", neutral = 1 },
  ["Trim Volume"] = { action = 42020, chunk = "VOLENV3", neutral = 1 },
  ["Width"] = { chunk = "WIDTHENV2", neutral = 1 },
}
M.DELETE_AUTOMATION_ITEMS = 42086
M.MIN_DB = -150
M.POOL_POINTS = 0x10000000

local function int(v)
  local n = tonumber(v)
  if not n or n ~= math.floor(n) then return nil end
  return n
end

local function with_undo(api, label, fn)
  api.Undo_BeginBlock()
  local ok, res, err = pcall(fn)
  api.Undo_EndBlock(label, -1)
  if api.UpdateArrange then api.UpdateArrange() end
  if not ok then return nil, "Internal error: " .. tostring(res) end
  return res, err
end

-- -----------------------------------------------------------------------------
-- Lookups (reads only)
-- -----------------------------------------------------------------------------

local function get_track(api, p)
  local i = int(p.trackIndex)
  if not i then return nil, "trackIndex required" end
  local tr = i == -1 and api.GetMasterTrack(0) or (i >= 0 and api.GetTrack(0, i) or nil)
  if not tr then return nil, "Track " .. i .. " not found" end
  return tr
end

-- -> env, ai (-1 = the underlying envelope), track
function M.resolve(api, p)
  local tr, err = get_track(api, p)
  if not tr then return nil, err end
  local ei = int(p.envelopeIndex)
  if not ei then return nil, "envelopeIndex required" end
  local count = api.CountTrackEnvelopes(tr)
  if ei < 0 or ei >= count then
    return nil, "Envelope index " .. ei .. " out of range (track has " .. count .. " envelopes)"
  end
  local env = api.GetTrackEnvelope(tr, ei)
  local ai = -1
  if p.automationItemIndex ~= nil then
    ai = int(p.automationItemIndex)
    local n = api.CountAutomationItems(env)
    if not ai or ai < 0 or ai >= n then
      return nil, "Automation item " .. tostring(p.automationItemIndex) .. " out of range (envelope has " .. n .. ")"
    end
    -- Point indexes over one loop iteration (the pool's own points), not every visible repeat
    ai = ai | M.POOL_POINTS
  end
  return env, ai, tr
end

-- Volume envelopes (Volume, Volume (Pre-FX), Trim Volume, Send Volume) read in dB.
-- An FX parameter envelope is named "<param> / <fx>", so "Volume / ReaComp" is not one.
function M.is_volume(api, env)
  local _, name = api.GetEnvelopeName(env)
  name = name or ""
  if name:find(" / ", 1, true) then return false, name end
  return name:lower():find("volume", 1, true) ~= nil, name
end

local function scaling(api, env)
  return api.GetEnvelopeScalingMode and api.GetEnvelopeScalingMode(env) or 0
end

function M.to_db(api, env, raw)
  local amp = raw
  if api.ScaleFromEnvelopeMode then amp = api.ScaleFromEnvelopeMode(scaling(api, env), raw) end
  if not amp or amp <= 0 then return M.MIN_DB end
  return math.max(M.MIN_DB, 20 * math.log(amp, 10))
end

function M.from_db(api, env, db)
  if db <= M.MIN_DB then return 0 end
  local amp = 10 ^ (db / 20)
  if api.ScaleToEnvelopeMode then return api.ScaleToEnvelopeMode(scaling(api, env), amp) end
  return amp
end

local function round(v, places)
  local m = 10 ^ places
  return math.floor(v * m + 0.5) / m
end

local function read_point(api, env, ai, i, volume)
  local _, time, value, shape, tension, selected = api.GetEnvelopePointEx(env, ai, i)
  local pt = { index = i, time = time, value = value, shape = shape, tension = tension, selected = selected }
  if volume then pt.db = round(M.to_db(api, env, value), 2) end
  return pt
end

-- A point's value from `value` or `db` (one, not both; db only on volume envelopes)
local function point_value(api, env, volume, pt, where, required)
  if pt.value ~= nil and pt.db ~= nil then return nil, where .. ": give value or db, not both" end
  if pt.db ~= nil then
    local db = tonumber(pt.db)
    if not db then return nil, where .. ": db must be a number" end
    if not volume then return nil, where .. ": db only applies to volume envelopes; use value" end
    return M.from_db(api, env, db)
  end
  if pt.value ~= nil then
    local v = tonumber(pt.value)
    if not v then return nil, where .. ": value must be a number" end
    return v
  end
  if required then return nil, where .. ": value or db required" end
  return nil
end

local function check_shape(pt, where)
  if pt.shape ~= nil then
    local s = int(pt.shape)
    if not s or s < 0 or s > 5 then return nil, where .. ": shape must be 0-5" end
  end
  if pt.tension ~= nil then
    local t = tonumber(pt.tension)
    if not t or t < -1 or t > 1 then return nil, where .. ": tension must be -1..1" end
  end
  return true
end

local function sort(api, env, ai)
  if ai >= 0 then ai = ai & ~M.POOL_POINTS end
  if api.Envelope_SortPointsEx then api.Envelope_SortPointsEx(env, ai) else api.Envelope_SortPoints(env) end
end

-- REAPER keeps an automation item's points only inside its pool's own length
-- (D_POOL_QNLEN, end exclusive): a point past it is dropped from the pool with
-- no error. A new pool's length can also come out shorter than its item (49 QN
-- for a 50.25 QN item, seen live in REAPER 7.40). A point at the very end is
-- kept POOL_EDGE seconds inside it.
M.POOL_EDGE = 0.001

-- -> start, stop (project seconds) where the pool points of item `i` (plain index)
-- can sit; nil when an offset or play rate makes that mapping unclear
local function pool_span(api, env, i)
  local get = function(k) return api.GetSetAutomationItemInfo(env, i, k, 0, false) end
  local pos = get("D_POSITION")
  if get("D_STARTOFFS") ~= 0 or get("D_PLAYRATE") ~= 1 then return nil end
  local qn = api.TimeMap2_timeToQN and get("D_POOL_QNLEN")
  if not qn or qn <= 0 then return pos, pos + get("D_LENGTH") end
  return pos, api.TimeMap2_QNToTime(0, api.TimeMap2_timeToQN(0, pos) + qn)
end

-- A point time inside automation item `ai` (flagged or plain): the time to write,
-- or nil and why not
local function pool_time(api, env, ai, t, where)
  if ai < 0 then return t end
  local i = ai & ~M.POOL_POINTS
  local start, stop = pool_span(api, env, i)
  if not start then return t end
  if t < start - 1e-9 or t > stop + 1e-9 then
    return nil, string.format("%s: time %.3f is outside automation item %d (its points run %.3f..%.3f)",
      where, t, i, start, stop)
  end
  return math.min(t, stop - M.POOL_EDGE)
end

local function target(p, ai)
  local t = { trackIndex = int(p.trackIndex), envelopeIndex = int(p.envelopeIndex) }
  if ai >= 0 then t.automationItemIndex = ai & ~M.POOL_POINTS end
  return t
end

-- The send a send envelope belongs to (every one is named "Send Volume", "Send Pan", ...);
-- nil for any other envelope. I_SEND_IDX is 1-based, 0 when not a send.
local function send_of(api, env)
  if not api.GetEnvelopeInfo_Value then return nil end
  local idx = math.floor((tonumber((api.GetEnvelopeInfo_Value(env, "I_SEND_IDX"))) or 0) + 0.5)
  if idx <= 0 then return nil end
  local send = { index = idx - 1 }
  local dest = api.GetEnvelopeInfo_Value(env, "P_DESTTRACK")
  if type(dest) == "userdata" or type(dest) == "table" then
    local _, name = api.GetTrackName(dest)
    send.destTrackName = name
    local n = math.floor(api.GetMediaTrackInfo_Value(dest, "IP_TRACKNUMBER") + 0.5)
    send.destTrackIndex = n == -1 and -1 or n - 1
  end
  return send
end

function M.list_envelopes(api, p)
  local tr, err = get_track(api, p)
  if not tr then return nil, err end
  local count = api.CountTrackEnvelopes(tr)
  local envelopes = {}
  for i = 0, count - 1 do
    local env = api.GetTrackEnvelope(tr, i)
    local _, name = api.GetEnvelopeName(env)
    -- SWS reads the active/visible/armed state; without it these are defaults
    local active, visible, armed = true, true, false
    if api.BR_EnvAlloc then
      local br = api.BR_EnvAlloc(env, false)
      active, visible, armed = api.BR_EnvGetProperties(br)
      api.BR_EnvFree(br, false)
    end
    envelopes[#envelopes + 1] = {
      index = i, name = name, pointCount = api.CountEnvelopePoints(env),
      active = active, visible = visible, armed = armed,
      automationItems = api.CountAutomationItems and api.CountAutomationItems(env) or 0,
      send = send_of(api, env),
    }
  end
  return { trackIndex = int(p.trackIndex), envelopes = envelopes, count = count }
end

-- -----------------------------------------------------------------------------
-- Points
-- -----------------------------------------------------------------------------

function M.get_points(api, p)
  local env, ai = M.resolve(api, p)
  if not env then return nil, ai end
  local volume, name = M.is_volume(api, env)
  local total = api.CountEnvelopePointsEx(env, ai)
  local offset = int(p.offset) or 0
  local limit = int(p.limit) or total
  local last = math.min(offset + limit, total)
  local points = {}
  for i = offset, last - 1 do points[#points + 1] = read_point(api, env, ai, i, volume) end
  local r = target(p, ai)
  r.name, r.unit, r.points, r.total, r.offset, r.hasMore = name, volume and "dB" or "raw", points, total, offset, last < total
  return r
end

-- points: list of { time, value | db, shape?, tension? }
function M.insert_points(api, p, points)
  local env, ai = M.resolve(api, p)
  if not env then return nil, ai end
  if type(points) ~= "table" or #points == 0 then return nil, "points must be a non-empty array" end
  local volume = M.is_volume(api, env)
  local todo = {}
  for i, pt in ipairs(points) do
    local where = "point " .. (i - 1)
    local time = tonumber(pt.time)
    if not time then return nil, where .. ": time required" end
    local terr
    time, terr = pool_time(api, env, ai, time, where)
    if not time then return nil, terr end
    local value, err = point_value(api, env, volume, pt, where, true)
    if not value then return nil, err end
    local ok, serr = check_shape(pt, where)
    if not ok then return nil, serr end
    todo[i] = { time, value, int(pt.shape) or 0, tonumber(pt.tension) or 0 }
  end
  return with_undo(api, "MCP: Insert " .. #todo .. " envelope point" .. (#todo == 1 and "" or "s"), function()
    for _, t in ipairs(todo) do api.InsertEnvelopePointEx(env, ai, t[1], t[2], t[3], t[4], false, true) end
    sort(api, env, ai)
    local r = target(p, ai)
    r.insertedPoints, r.totalPoints = #todo, api.CountEnvelopePointsEx(env, ai)
    return r
  end)
end

-- edits: list of { index, time?, value? | db?, shape?, tension? }; fields left out keep their value
function M.edit_points(api, p, edits)
  local env, ai = M.resolve(api, p)
  if not env then return nil, ai end
  if type(edits) ~= "table" or #edits == 0 then return nil, "points must be a non-empty array" end
  local volume = M.is_volume(api, env)
  local total = api.CountEnvelopePointsEx(env, ai)
  local seen, todo = {}, {}
  for i, e in ipairs(edits) do
    local idx = int(e.index)
    local where = "edit " .. (i - 1)
    if not idx or idx < 0 or idx >= total then
      return nil, where .. ": point index " .. tostring(e.index) .. " out of range (envelope has " .. total .. " points)"
    end
    if seen[idx] then return nil, where .. ": point " .. idx .. " is edited twice" end
    seen[idx] = true
    if e.time ~= nil and not tonumber(e.time) then return nil, where .. ": time must be a number" end
    local time = tonumber(e.time)
    if time then
      local terr
      time, terr = pool_time(api, env, ai, time, where)
      if not time then return nil, terr end
    end
    local value, err = point_value(api, env, volume, e, where, false)
    if err then return nil, err end
    local ok, serr = check_shape(e, where)
    if not ok then return nil, serr end
    local cur = read_point(api, env, ai, idx, false)
    todo[#todo + 1] = {
      idx, time or cur.time, value or cur.value,
      int(e.shape) or cur.shape, tonumber(e.tension) or cur.tension, cur.selected,
    }
  end
  return with_undo(api, "MCP: Edit " .. #todo .. " envelope point" .. (#todo == 1 and "" or "s"), function()
    -- SetEnvelopePointEx ignores a flagged index (seen live, REAPER 7.40): the plain item index edits its
    -- first loop iteration, which is the pool's own points
    local set_ai = ai >= 0 and (ai & ~M.POOL_POINTS) or ai
    for _, t in ipairs(todo) do api.SetEnvelopePointEx(env, set_ai, t[1], t[2], t[3], t[4], t[5], t[6], true) end
    sort(api, env, ai)
    local r = target(p, ai)
    r.editedPoints, r.totalPoints = #todo, api.CountEnvelopePointsEx(env, ai)
    return r
  end)
end

function M.delete_point(api, p)
  local env, ai = M.resolve(api, p)
  if not env then return nil, ai end
  local idx = int(p.pointIndex)
  local total = api.CountEnvelopePointsEx(env, ai)
  if not idx or idx < 0 or idx >= total then
    return nil, "Point index " .. tostring(p.pointIndex) .. " out of range (envelope has " .. total .. " points)"
  end
  local deleted = read_point(api, env, ai, idx, M.is_volume(api, env))
  return with_undo(api, "MCP: Delete envelope point", function()
    api.DeleteEnvelopePointEx(env, ai, idx)
    sort(api, env, ai)
    local r = target(p, ai)
    r.success, r.deleted, r.totalPoints = true, deleted, api.CountEnvelopePointsEx(env, ai)
    return r
  end)
end

-- Deletes the points with timeStart <= time < timeEnd (all of them when both are nil)
function M.remove_range(api, p, label)
  local env, ai = M.resolve(api, p)
  if not env then return nil, ai end
  local t0, t1 = tonumber(p.timeStart), tonumber(p.timeEnd)
  local all = p.timeStart == nil and p.timeEnd == nil
  if not all then
    if not t0 or not t1 then return nil, "timeStart and timeEnd required" end
    if t1 <= t0 then return nil, "timeEnd must be after timeStart" end
  end
  local before = api.CountEnvelopePointsEx(env, ai)
  return with_undo(api, label, function()
    if all then
      api.DeleteEnvelopePointRangeEx(env, ai, -math.huge, math.huge)
    else
      api.DeleteEnvelopePointRangeEx(env, ai, t0, t1)
    end
    sort(api, env, ai)
    local after = api.CountEnvelopePointsEx(env, ai)
    local r = target(p, ai)
    if not all then r.timeStart, r.timeEnd = t0, t1 end
    r.deletedPoints, r.totalPoints = before - after, after
    return r
  end)
end

-- -----------------------------------------------------------------------------
-- Creating built-in envelopes
-- -----------------------------------------------------------------------------

local function track_selection(api)
  local sel = {}
  for i = 0, api.CountTracks(0) - 1 do
    local tr = api.GetTrack(0, i)
    sel[#sel + 1] = { tr, api.IsTrackSelected(tr) }
  end
  local master = api.GetMasterTrack(0)
  sel[#sel + 1] = { master, api.IsTrackSelected(master) }
  return sel
end

local function restore_selection(api, sel)
  for _, s in ipairs(sel) do api.SetTrackSelected(s[1], s[2]) end
end

-- REAPER drops an envelope without points, so a new one gets one neutral point at 0
local function add_by_chunk(api, tr, spec)
  local _, chunk = api.GetTrackStateChunk(tr, "", false)
  if chunk:find("<" .. spec.chunk .. "\n", 1, true) then
    chunk = chunk:gsub("(<" .. spec.chunk .. "[^\n]*\n)ACT 0", "%1ACT 1")
    chunk = chunk:gsub("(<" .. spec.chunk .. "[^\n]*\n[^\n]*\n)VIS 0", "%1VIS 1")
  else
    local env_chunk = "<" .. spec.chunk .. "\nACT 1 -1\nVIS 1 1 1\nLANEHEIGHT 0 0\nARM 0\nDEFSHAPE 0 -1 -1\nPT 0 "
      .. spec.neutral .. " 0\n>\n"
    -- Envelopes belong before the first item; else before the closing > of the track
    local at = chunk:find("\n<ITEM", 1, true)
    if at then
      chunk = chunk:sub(1, at) .. env_chunk .. chunk:sub(at + 1)
    else
      local last_gt = chunk:match(".*()>")
      if not last_gt then return end
      chunk = chunk:sub(1, last_gt - 1) .. env_chunk .. chunk:sub(last_gt)
    end
  end
  api.SetTrackStateChunk(tr, chunk, false)
end

local function show(api, env)
  local ok, chunk = api.GetEnvelopeStateChunk(env, "", false)
  if not ok or type(chunk) ~= "string" then return end
  local shown = chunk:gsub("\nACT 0", "\nACT 1"):gsub("\nVIS 0", "\nVIS 1")
  if shown ~= chunk then api.SetEnvelopeStateChunk(env, shown, false) end
end

local function index_of(api, tr, env)
  for i = 0, api.CountTrackEnvelopes(tr) - 1 do
    if api.GetTrackEnvelope(tr, i) == env then return i end
  end
  return -1
end

-- A send's envelope always exists (GetTrackSendInfo_Value P_ENV) but stays out of the
-- track's envelope list until it is active, visible and has a point; it starts at the
-- send's current level, pan or mute so showing it changes nothing audible.
local SEND_ENVELOPES = {
  Volume = { key = "<VOLENV", field = "D_VOL" },
  Pan = { key = "<PANENV", field = "D_PAN" },
  Mute = { key = "<MUTEENV", field = "B_MUTE" },
}

local function create_send_envelope(api, tr, p)
  local spec = SEND_ENVELOPES[p.envelopeName or ""]
  if not spec then return nil, "A send envelope is Volume, Pan or Mute (got " .. tostring(p.envelopeName) .. ")" end
  if p.fxIndex ~= nil then return nil, "Give sendIndex or fxIndex, not both" end
  local send, sends = int(p.sendIndex), api.GetTrackNumSends(tr, 0)
  if not send or send < 0 or send >= sends then
    return nil, "Send index " .. tostring(p.sendIndex) .. " out of range (track has " .. sends .. " sends)"
  end
  local env = api.GetTrackSendInfo_Value(tr, 0, send, "P_ENV:" .. spec.key)
  if not env then return nil, "REAPER returned no envelope for send " .. send end
  local name = "Send " .. p.envelopeName
  return with_undo(api, "MCP: Create envelope '" .. name .. "'", function()
    local created = index_of(api, tr, env) < 0
    local ok, chunk = api.GetEnvelopeStateChunk(env, "", false)
    if not ok or type(chunk) ~= "string" then return nil, "Could not read the send envelope" end
    local shown = chunk:gsub("\nACT 0", "\nACT 1"):gsub("\nVIS 0", "\nVIS 1")
    if not shown:find("\nPT ", 1, true) then
      local current = api.GetTrackSendInfo_Value(tr, 0, send, spec.field)
      local value
      if spec.field == "D_VOL" then value = M.from_db(api, env, current > 0 and 20 * math.log(current, 10) or M.MIN_DB)
      elseif spec.field == "B_MUTE" then value = current ~= 0 and 0 or 1
      else value = -current end -- pan envelopes store left as positive (seen live, REAPER 7.40)
      shown = shown:gsub(">%s*$", "PT 0 " .. string.format("%.10g", value) .. " 0\n>")
    end
    if shown ~= chunk then api.SetEnvelopeStateChunk(env, shown, false) end
    if api.TrackList_AdjustWindows then api.TrackList_AdjustWindows(false) end
    local dest = api.GetTrackSendInfo_Value(tr, 0, send, "P_DESTTRACK")
    local res = {
      trackIndex = int(p.trackIndex), envelopeIndex = index_of(api, tr, env), name = name,
      created = created, pointCount = api.CountEnvelopePoints(env), send = { index = send },
    }
    if dest then res.send.destTrackName = select(2, api.GetTrackName(dest)) end
    return res
  end)
end

function M.create(api, p)
  local tr, err = get_track(api, p)
  if not tr then return nil, err end
  if p.sendIndex ~= nil then return create_send_envelope(api, tr, p) end
  local name = p.envelopeName
  if p.fxIndex ~= nil then
    local fx, param = int(p.fxIndex), int(p.paramIndex)
    if not param then return nil, "paramIndex is required when fxIndex is provided" end
    local fx_count = api.TrackFX_GetCount(tr)
    if not fx or fx < 0 or fx >= fx_count then
      return nil, "FX index " .. tostring(p.fxIndex) .. " out of range (track has " .. fx_count .. " FX)"
    end
    local param_count = api.TrackFX_GetNumParams(tr, fx)
    if param < 0 or param >= param_count then
      return nil, "Parameter index " .. param .. " out of range (FX has " .. param_count .. " parameters)"
    end
  elseif name then
    if not M.BUILTIN[name] then
      return nil, "Unknown envelope name: " .. tostring(name) .. ". Use Volume, Pan, Mute, Width, or Trim Volume"
    end
  else
    return nil, "Must provide either envelopeName or fxIndex+paramIndex"
  end

  local label = "MCP: Create envelope '" .. (name or "FX parameter") .. "'"
  return with_undo(api, label, function()
    local env, created = nil, false
    if p.fxIndex ~= nil then
      created = api.GetFXEnvelope(tr, p.fxIndex, p.paramIndex, false) == nil
      env = api.GetFXEnvelope(tr, p.fxIndex, p.paramIndex, true)
      if not env then return nil, "Failed to create FX parameter envelope (fxIndex=" .. p.fxIndex .. ", paramIndex=" .. p.paramIndex .. ")" end
      local _, pname = api.TrackFX_GetParamName(tr, p.fxIndex, p.paramIndex)
      local _, fname = api.TrackFX_GetFXName(tr, p.fxIndex)
      name = fname .. " / " .. pname
    else
      local spec = M.BUILTIN[name]
      env = api.GetTrackEnvelopeByName(tr, name)
      if not env then
        created = true
        if spec.action then
          -- The action works on the selected tracks: select only this one, then put the selection back
          local sel = track_selection(api)
          api.SetOnlyTrackSelected(tr)
          api.Main_OnCommand(spec.action, 0)
          restore_selection(api, sel)
          env = api.GetTrackEnvelopeByName(tr, name)
        end
        if not env then
          add_by_chunk(api, tr, spec)
          env = api.GetTrackEnvelopeByName(tr, name)
        end
        if not env then return nil, "Failed to create envelope: " .. name end
      end
    end
    show(api, env)
    if api.TrackList_AdjustWindows then api.TrackList_AdjustWindows(false) end
    return {
      trackIndex = int(p.trackIndex),
      envelopeIndex = index_of(api, tr, env),
      name = name,
      created = created,
      pointCount = api.CountEnvelopePoints(env),
    }
  end)
end

-- -----------------------------------------------------------------------------
-- Automation items
-- -----------------------------------------------------------------------------

local AI_FIELDS = {
  position = "D_POSITION", length = "D_LENGTH", startOffset = "D_STARTOFFS", playRate = "D_PLAYRATE",
  baseline = "D_BASELINE", amplitude = "D_AMPLITUDE",
}

local function ai_info(api, env, i)
  local function get(parm) return api.GetSetAutomationItemInfo(env, i, parm, 0, false) end
  local _, pool_name = api.GetSetAutomationItemInfo_String(env, i, "P_POOL_NAME", "", false)
  local pool = math.floor(get("D_POOL_ID") + 0.5)
  return {
    index = i,
    poolId = pool,
    name = pool_name or "",
    position = get("D_POSITION"),
    length = get("D_LENGTH"),
    startOffset = get("D_STARTOFFS"),
    playRate = get("D_PLAYRATE"),
    baseline = get("D_BASELINE"),
    amplitude = get("D_AMPLITUDE"),
    loop = get("D_LOOPSRC") ~= 0,
    selected = get("D_UISEL") ~= 0,
    pointCount = api.CountEnvelopePointsEx(env, i | M.POOL_POINTS),
  }
end

-- Every automation item in the project, for pool ids and for selection
local function each_automation_item(api, fn)
  local function track_envs(tr)
    for e = 0, api.CountTrackEnvelopes(tr) - 1 do
      local env = api.GetTrackEnvelope(tr, e)
      for i = 0, api.CountAutomationItems(env) - 1 do fn(env, i) end
    end
  end
  track_envs(api.GetMasterTrack(0))
  for t = 0, api.CountTracks(0) - 1 do track_envs(api.GetTrack(0, t)) end
end

-- Instances of a pool anywhere in the project: pools are shared across tracks and envelopes
local function pool_instances(api, pool)
  local n = 0
  each_automation_item(api, function(e, i)
    if math.floor(api.GetSetAutomationItemInfo(e, i, "D_POOL_ID", 0, false) + 0.5) == pool then n = n + 1 end
  end)
  return n
end

function M.list_items(api, p)
  local env, err = M.resolve(api, p)
  if not env then return nil, err end
  local items = {}
  for i = 0, api.CountAutomationItems(env) - 1 do items[#items + 1] = ai_info(api, env, i) end
  local _, name = M.is_volume(api, env)
  local r = target(p, -1)
  r.name, r.items, r.count = name, items, #items
  return r
end

local function check_item_fields(p)
  for key in pairs(AI_FIELDS) do
    if p[key] ~= nil and not tonumber(p[key]) then return nil, key .. " must be a number" end
  end
  if p.length ~= nil and tonumber(p.length) <= 0 then return nil, "length must be > 0" end
  if p.position ~= nil and tonumber(p.position) < 0 then return nil, "position must be >= 0" end
  if p.playRate ~= nil and tonumber(p.playRate) <= 0 then return nil, "playRate must be > 0" end
  if p.baseline ~= nil and (tonumber(p.baseline) < 0 or tonumber(p.baseline) > 1) then return nil, "baseline must be 0..1" end
  if p.amplitude ~= nil and (tonumber(p.amplitude) < -1 or tonumber(p.amplitude) > 1) then return nil, "amplitude must be -1..1" end
  if p.name ~= nil and type(p.name) ~= "string" then return nil, "name must be a string" end
  return true
end

local function apply_item_fields(api, env, i, p)
  for key, parm in pairs(AI_FIELDS) do
    if p[key] ~= nil and key ~= "position" and key ~= "length" then
      api.GetSetAutomationItemInfo(env, i, parm, tonumber(p[key]), true)
    end
  end
  if p.loop ~= nil then api.GetSetAutomationItemInfo(env, i, "D_LOOPSRC", p.loop and 1 or 0, true) end
  if p.name ~= nil then api.GetSetAutomationItemInfo_String(env, i, "P_POOL_NAME", p.name, true) end
end

-- New automation item at position/length. poolId: an existing pool makes a pooled
-- instance (same points); omitted makes a new empty pool, filled from `points`
-- (times relative to the item start). captureEnvelope moves the underlying points
-- in that range into the new item instead.
function M.insert_item(api, p, points)
  local env, err = M.resolve(api, { trackIndex = p.trackIndex, envelopeIndex = p.envelopeIndex })
  if not env then return nil, err end
  local pos, len = tonumber(p.position), tonumber(p.length)
  if not pos or pos < 0 then return nil, "position (seconds, >= 0) required" end
  if not len or len <= 0 then return nil, "length (seconds, > 0) required" end
  local ok, ferr = check_item_fields(p)
  if not ok then return nil, ferr end
  local pool = p.poolId ~= nil and int(p.poolId) or nil
  if p.poolId ~= nil and (not pool or pool < 0) then return nil, "poolId must be an integer >= 0" end
  if p.captureEnvelope and pool then return nil, "captureEnvelope makes a new pool; leave out poolId" end
  local existing = false
  if pool then
    each_automation_item(api, function(e, i)
      if math.floor(api.GetSetAutomationItemInfo(e, i, "D_POOL_ID", 0, false) + 0.5) == pool then existing = true end
    end)
  end
  if existing and points then return nil, "points only apply to a new pool; edit the pool's points with edit_envelope_points" end
  local volume = M.is_volume(api, env)
  local todo = {}
  for i, pt in ipairs(points or {}) do
    local where = "point " .. (i - 1)
    local t = tonumber(pt.time)
    if not t or t < 0 or t > len then return nil, where .. ": time must be 0.." .. len .. " (seconds from the item start)" end
    local value, verr = point_value(api, env, volume, pt, where, true)
    if not value then return nil, verr end
    local sok, serr = check_shape(pt, where)
    if not sok then return nil, serr end
    todo[#todo + 1] = { pos + t, value, int(pt.shape) or 0, tonumber(pt.tension) or 0 }
  end
  if not pool and not p.captureEnvelope then
    local max = -1
    each_automation_item(api, function(e, i)
      max = math.max(max, math.floor(api.GetSetAutomationItemInfo(e, i, "D_POOL_ID", 0, false) + 0.5))
    end)
    pool = max + 1
  end

  return with_undo(api, "MCP: Insert automation item", function()
    local idx = api.InsertAutomationItem(env, p.captureEnvelope and -1 or pool, pos, len)
    if idx == nil or idx < 0 then return nil, "REAPER refused to insert the automation item" end
    if not existing and api.TimeMap2_timeToQN then
      -- The pool spans the whole item, or points near its end are dropped
      api.GetSetAutomationItemInfo(env, idx, "D_POOL_QNLEN",
        api.TimeMap2_timeToQN(0, pos + len) - api.TimeMap2_timeToQN(0, pos), true)
    end
    if #todo > 0 then
      -- A new pool's item can start with points of its own; replace them with ours
      local pidx = idx | M.POOL_POINTS
      api.DeleteEnvelopePointRangeEx(env, pidx, -math.huge, math.huge)
      for _, t in ipairs(todo) do
        api.InsertEnvelopePointEx(env, pidx, (pool_time(api, env, pidx, t[1], "")), t[2], t[3], t[4], false, true)
      end
      sort(api, env, pidx)
    end
    apply_item_fields(api, env, idx, p)
    local r = target(p, -1)
    r.automationItem = ai_info(api, env, idx)
    r.pooledWith = pool_instances(api, r.automationItem.poolId) - 1
    return r
  end)
end

-- The item itself, not its points: the plain index without the pool-points flag
local function resolve_item(api, p)
  if p.automationItemIndex == nil then return nil, "automationItemIndex required" end
  local env, ai = M.resolve(api, p)
  if not env then return nil, ai end
  return env, ai & ~M.POOL_POINTS
end

function M.set_item(api, p)
  local env, ai = resolve_item(api, p)
  if not env then return nil, ai end
  local ok, ferr = check_item_fields(p)
  if not ok then return nil, ferr end
  return with_undo(api, "MCP: Edit automation item", function()
    if p.position ~= nil then api.GetSetAutomationItemInfo(env, ai, "D_POSITION", tonumber(p.position), true) end
    if p.length ~= nil then api.GetSetAutomationItemInfo(env, ai, "D_LENGTH", tonumber(p.length), true) end
    apply_item_fields(api, env, ai, p)
    local r = target(p, -1)
    r.automationItem = ai_info(api, env, ai)
    return r
  end)
end

-- Deletes one automation item (its points go with it unless preservePoints).
-- REAPER has no API call for it: select only this item, run the delete action,
-- then put every other item's selection back.
function M.delete_item(api, p)
  local env, ai = resolve_item(api, p)
  if not env then return nil, ai end
  local deleted = ai_info(api, env, ai)
  return with_undo(api, "MCP: Delete automation item", function()
    local sel = {}
    each_automation_item(api, function(e, i)
      local was = api.GetSetAutomationItemInfo(e, i, "D_UISEL", 0, false) ~= 0
      local this = e == env and i == ai
      if not this then sel[#sel + 1] = { e, i, was } end
      api.GetSetAutomationItemInfo(e, i, "D_UISEL", this and 1 or 0, true)
    end)
    local before = api.CountAutomationItems(env)
    api.Main_OnCommand(p.preservePoints and 42088 or M.DELETE_AUTOMATION_ITEMS, 0)
    -- Items after the deleted one on this envelope moved down one index
    for _, s in ipairs(sel) do
      local i = s[2]
      if s[1] == env and i > ai then i = i - 1 end
      api.GetSetAutomationItemInfo(s[1], i, "D_UISEL", s[3] and 1 or 0, true)
    end
    if api.CountAutomationItems(env) ~= before - 1 then return nil, "Internal error: the automation item was not deleted" end
    local r = target(p, -1)
    r.deleted, r.count = deleted, api.CountAutomationItems(env)
    return r
  end)
end

-- -----------------------------------------------------------------------------
-- Take Pitch envelope (correct_vocal_pitch): one envelope on one media item, in semitones
-- -----------------------------------------------------------------------------

M.TAKE_PITCH_ACTION = 41612 -- "Take: Toggle take pitch envelope": a TOGGLE (it can switch an existing envelope off)
M.TAKE_PITCH_SHOW = "_S&M_TAKEENV10" -- SWS "Show and unbypass take pitch envelope": idempotent, preferred when SWS is there
M.MAX_TAKE_PITCH = 24 -- semitones, either way

local function take_pitch_item(api, p)
  local tr, err = get_track(api, p)
  if not tr then return nil, err end
  local i = int(p.itemIndex)
  local item = i and i >= 0 and api.GetTrackMediaItem(tr, i) or nil
  if not item then return nil, "Item " .. tostring(p.itemIndex) .. " not found on track " .. tostring(p.trackIndex) end
  local take = api.GetActiveTake(item)
  if not take or api.TakeIsMIDI(take) then return nil, "Item " .. i .. " has no active audio take" end
  local pos = api.GetMediaItemInfo_Value(item, "D_POSITION")
  return {
    item = item, take = take, index = i, position = pos,
    length = api.GetMediaItemInfo_Value(item, "D_LENGTH"),
    rate = api.GetMediaItemTakeInfo_Value(take, "D_PLAYRATE"),
  }
end

-- The take's pitch shift / time stretch engines, by the names REAPER lists (never hard-coded indexes: the list
-- differs between versions). I_PITCHMODE is (mode << 16) | submode, -1 = the project default.
local function pitch_modes(api)
  local modes = {}
  for m = 0, 31 do
    local ok, name = api.EnumPitchShiftModes(m)
    if ok and name and name ~= "" then
      local subs = {}
      for sm = 0, 15 do
        local sname = api.EnumPitchShiftSubModes(m, sm)
        if sname and sname ~= "" then subs[#subs + 1] = { index = sm, name = sname } end
      end
      modes[#modes + 1] = { index = m, name = name, subModes = subs }
    end
  end
  return modes
end

local function describe_mode(modes, value)
  if value < 0 then return { mode = "Project default" } end
  local m, sm = value >> 16, value & 0xFFFF
  for _, mode in ipairs(modes) do
    if mode.index == m then
      for _, sub in ipairs(mode.subModes) do
        if sub.index == sm then return { mode = mode.name, subMode = sub.name } end
      end
      return { mode = mode.name }
    end
  end
  return { mode = "Unknown (" .. value .. ")" }
end

-- A mode by (part of) its name; of several matches the newest élastique wins ("soloist" -> 3.3.3 Soloist)
local function find_mode(modes, query, sub_query)
  local q = tostring(query):lower()
  local best
  for _, mode in ipairs(modes) do
    local n = mode.name:lower()
    if n == q then best = mode break end
    if n:find(q, 1, true) and (not best or n:find("3.3", 1, true)) then best = mode end
  end
  if not best then
    local names = {}
    for _, mode in ipairs(modes) do names[#names + 1] = mode.name end
    return nil, "Unknown pitch mode '" .. tostring(query) .. "'. This REAPER has: " .. table.concat(names, ", ")
  end
  local sub = best.subModes[1]
  if sub_query ~= nil then
    sub = nil
    for _, sm in ipairs(best.subModes) do
      if sm.name:lower():find(tostring(sub_query):lower(), 1, true) then sub = sm break end
    end
    if not sub then
      local names = {}
      for _, sm in ipairs(best.subModes) do names[#names + 1] = sm.name end
      return nil, "Unknown sub mode '" .. tostring(sub_query) .. "' for " .. best.name .. ". It has: " .. table.concat(names, ", ")
    end
  end
  return (best.index << 16) | (sub and sub.index or 0), describe_mode({ best }, (best.index << 16) | (sub and sub.index or 0))
end

-- Whether an envelope is active (not bypassed) and visible; nil when this REAPER cannot say
local function env_state(api, env)
  if not api.GetSetEnvelopeInfo_String then return nil end
  local _, active = api.GetSetEnvelopeInfo_String(env, "ACTIVE", "", false)
  local _, visible = api.GetSetEnvelopeInfo_String(env, "VISIBLE", "", false)
  return { active = active == "1", visible = visible == "1" }
end

-- An envelope that exists but is bypassed or hidden plays nothing (what the toggle action leaves behind
-- when it hits an existing one), so after finding or creating it, turn it on
local function force_on(api, env)
  if not api.GetSetEnvelopeInfo_String then return end
  api.GetSetEnvelopeInfo_String(env, "ACTIVE", "1", true)
  api.GetSetEnvelopeInfo_String(env, "VISIBLE", "1", true)
end

-- The item's Pitch envelope, created when it has none; always active and visible. -> env, created
local function ensure_pitch_envelope(api, it)
  local env = api.GetTakeEnvelopeByName(it.take, "Pitch")
  local created = false
  if not env then
    created = true
    -- The action works on the selected items: select only this one, then put the selection back
    local sel = {}
    for i = 0, api.CountSelectedMediaItems(0) - 1 do sel[#sel + 1] = api.GetSelectedMediaItem(0, i) end
    api.SelectAllMediaItems(0, false)
    api.SetMediaItemSelected(it.item, true)
    local sws = api.NamedCommandLookup and api.NamedCommandLookup(M.TAKE_PITCH_SHOW) or 0
    api.Main_OnCommand(sws ~= 0 and sws or M.TAKE_PITCH_ACTION, 0)
    api.SelectAllMediaItems(0, false)
    for _, s in ipairs(sel) do api.SetMediaItemSelected(s, true) end
    env = api.GetTakeEnvelopeByName(it.take, "Pitch")
  end
  if env then force_on(api, env) end
  return env, created
end

-- Take envelope times count from the item start in take time (project seconds * play rate)
local function to_take_time(it, t) return (t - it.position) * it.rate end
local function from_take_time(it, t) return it.position + t / it.rate end

-- The items of a track that touch [start, stop] (project seconds): what is there already
function M.take_pitch_info(api, p)
  local tr, err = get_track(api, p)
  if not tr then return nil, err end
  local start, stop = tonumber(p.startTime) or -math.huge, tonumber(p.endTime) or math.huge
  local items, modes = {}, pitch_modes(api)
  for i = 0, api.CountTrackMediaItems(tr) - 1 do
    local item = api.GetTrackMediaItem(tr, i)
    local take = api.GetActiveTake(item)
    local pos = api.GetMediaItemInfo_Value(item, "D_POSITION")
    local len = api.GetMediaItemInfo_Value(item, "D_LENGTH")
    if take and not api.TakeIsMIDI(take) and pos < stop and pos + len > start then
      local env = api.GetTakeEnvelopeByName(take, "Pitch")
      local listed
      if p.points and env then
        local rate = api.GetMediaItemTakeInfo_Value(take, "D_PLAYRATE")
        listed = {}
        for k = 0, api.CountEnvelopePoints(env) - 1 do
          local _, t, v = api.GetEnvelopePointEx(env, -1, k)
          listed[#listed + 1] = { time = pos + t / rate, semitones = v }
        end
      end
      items[#items + 1] = {
        points = listed,
        itemIndex = i, position = pos, length = len,
        playRate = api.GetMediaItemTakeInfo_Value(take, "D_PLAYRATE"),
        pitch = api.GetMediaItemTakeInfo_Value(take, "D_PITCH"),
        envelopePoints = env and api.CountEnvelopePoints(env) or 0,
        envelopeActive = env and (env_state(api, env) or {}).active or nil,
        envelopeVisible = env and (env_state(api, env) or {}).visible or nil,
        pitchMode = describe_mode(modes, math.floor(api.GetMediaItemTakeInfo_Value(take, "I_PITCHMODE"))),
      }
    end
  end
  return { items = items, modes = p.listModes and modes or nil }
end

-- points: list of { time (project seconds), semitones, shape? }, increasing in time and inside the item.
-- `replace` (default true) clears the envelope first, so a second run never stacks on the first. An empty
-- list with replace just clears it.
function M.set_take_pitch(api, p, points)
  local it, err = take_pitch_item(api, p)
  if not it then return nil, err end
  if type(points) ~= "table" then return nil, "points must be an array" end
  local mode_value, mode_info
  if p.pitchMode ~= nil then
    mode_value, mode_info = find_mode(pitch_modes(api), p.pitchMode, p.pitchSubMode)
    if not mode_value then return nil, mode_info end
  end
  local replace = p.replace == nil or p.replace == true or p.replace == "true"
  local todo, last = {}, nil
  for n, pt in ipairs(points) do
    local where = "point " .. (n - 1)
    local time, semis = tonumber(pt.time), tonumber(pt.semitones)
    if not time or not semis or semis ~= semis then return nil, where .. ": time and semitones required" end
    if math.abs(semis) > M.MAX_TAKE_PITCH then
      return nil, where .. ": " .. semis .. " semitones is more than " .. M.MAX_TAKE_PITCH .. " either way"
    end
    if time < it.position - 0.001 or time > it.position + it.length + 0.001 then
      return nil, where .. ": time " .. time .. " s is outside the item (" .. it.position .. " to " .. (it.position + it.length) .. " s)"
    end
    if last and time <= last then return nil, where .. ": times must increase (" .. time .. " s after " .. last .. " s)" end
    last = time
    local shape = int(pt.shape) or 0
    if shape < 0 or shape > 5 then return nil, where .. ": shape must be 0-5" end
    todo[n] = { to_take_time(it, math.max(time, it.position)), semis, shape }
  end
  return with_undo(api, "MCP: Set take pitch envelope", function()
    local env = api.GetTakeEnvelopeByName(it.take, "Pitch")
    if not env and #todo == 0 then return { itemIndex = it.index, created = false, removedPoints = 0, insertedPoints = 0 } end
    local created = false
    if not env then
      env, created = ensure_pitch_envelope(api, it)
      if not env then return nil, "Failed to create the take Pitch envelope" end
    else
      force_on(api, env)
    end
    if mode_value then api.SetMediaItemTakeInfo_Value(it.take, "I_PITCHMODE", mode_value) end
    local removed = 0
    if replace then
      for i = api.CountEnvelopePoints(env) - 1, 0, -1 do
        api.DeleteEnvelopePointEx(env, -1, i)
        removed = removed + 1
      end
    end
    for _, t in ipairs(todo) do api.InsertEnvelopePointEx(env, -1, t[1], t[2], t[3], 0, false, true) end
    api.Envelope_SortPointsEx(env, -1)
    if api.UpdateItemInProject then api.UpdateItemInProject(it.item) end
    return {
      itemIndex = it.index, created = created, removedPoints = removed, insertedPoints = #todo,
      totalPoints = api.CountEnvelopePoints(env), playRate = it.rate, pitchMode = mode_info,
    }
  end)
end

-- -----------------------------------------------------------------------------
-- Pitch lane: the sung and target notes of a vocal as one MIDI item, so the piano roll shows them.
-- Channel 1 = what was sung (ghost, velocity 64 + cents off from the note), channel 0 = the target
-- (the notes the person edits). Times are project seconds; REAPER maps them onto the tempo map.
-- -----------------------------------------------------------------------------

M.LANE_SUNG_CHANNEL = 1
M.LANE_TARGET_CHANNEL = 0

-- The lane track remembers what was sung and how it is applied (track ext data, saved with the project), so
-- applying never needs a new detection and the bridge can re-apply when the targets are edited.
-- Format (no JSON, one line): "v1|strength|rampMs|auto|mode|subMode|sourceGUID|signature;start,stop,sung,skip,base;...;~;time,midi;..."
-- (the notes, then "~" and the voiced pitch frames: what the sung pitch was at each moment)
M.LANE_EXT = "P_EXT:mcp_pitch_lane"
M.LANE_POLL_SECONDS = 0.5

local function lane_config(api, tr)
  local ok, raw = api.GetSetMediaTrackInfo_String(tr, M.LANE_EXT, "", false)
  if not ok or type(raw) ~= "string" or raw == "" then return nil end
  local parts = {}
  for piece in (raw .. ";"):gmatch("([^;]*);") do parts[#parts + 1] = piece end
  local f = {}
  for v in (parts[1] .. "|"):gmatch("([^|]*)|") do f[#f + 1] = v end
  if f[1] ~= "v1" then return nil end
  local cfg = {
    strength = tonumber(f[2]) or 1, rampMs = tonumber(f[3]) or 20, auto = f[4] == "1",
    mode = f[5] ~= "" and f[5] or nil, subMode = f[6] ~= "" and f[6] or nil, src = f[7], sig = f[8] or "", notes = {},
  }
  cfg.contour = {}
  local in_contour = false
  for n = 2, #parts do
    if parts[n] == "~" then
      in_contour = true
    elseif in_contour then
      local t, m = parts[n]:match("^([%-%d%.]+),([%-%d%.]+)$")
      if t then cfg.contour[#cfg.contour + 1] = { t = tonumber(t), m = tonumber(m) } end
    else
      local a, b, c, d, e = parts[n]:match("^([%-%d%.]+),([%-%d%.]+),([%-%d%.]+),(%d),([%-%d%.]+)$")
      if a then
        cfg.notes[#cfg.notes + 1] = { start = tonumber(a), stop = tonumber(b), sung = tonumber(c), skip = d == "1", base = tonumber(e) }
      end
    end
  end
  return cfg
end

local function save_lane_config(api, tr, cfg)
  local parts = { table.concat({
    "v1", cfg.strength, cfg.rampMs, cfg.auto and "1" or "0", cfg.mode or "", cfg.subMode or "", cfg.src or "", cfg.sig or "",
  }, "|") }
  for _, n in ipairs(cfg.notes) do
    parts[#parts + 1] = string.format("%.4f,%.4f,%.3f,%d,%d", n.start, n.stop, n.sung, n.skip and 1 or 0, n.base)
  end
  if cfg.contour and #cfg.contour > 0 then
    parts[#parts + 1] = "~"
    for _, f in ipairs(cfg.contour) do parts[#parts + 1] = string.format("%.3f,%.2f", f.t, f.m) end
  end
  api.GetSetMediaTrackInfo_String(tr, M.LANE_EXT, table.concat(parts, ";"), true)
end

local function track_by_guid(api, guid)
  if not guid or guid == "" then return nil end
  for i = 0, api.CountTracks(0) - 1 do
    local tr = api.GetTrack(0, i)
    if api.GetTrackGUID(tr) == guid then return tr, i end
  end
end

-- The unmuted target notes (channel 0) of a lane track's items touching [start, stop], in project seconds
local function lane_targets(api, tr, start, stop)
  local out = {}
  for i = 0, api.CountTrackMediaItems(tr) - 1 do
    local take = api.GetActiveTake(api.GetTrackMediaItem(tr, i))
    if take and api.TakeIsMIDI(take) then
      local _, count = api.MIDI_CountEvts(take)
      for n = 0, count - 1 do
        local _, _, muted, a, b, chan, pitch = api.MIDI_GetNote(take, n)
        if chan == M.LANE_TARGET_CHANNEL and not muted then
          local t0, t1 = api.MIDI_GetProjTimeFromPPQPos(take, a), api.MIDI_GetProjTimeFromPPQPos(take, b)
          if t0 < stop and t1 > start then out[#out + 1] = { start = t0, stop = t1, pitch = pitch } end
        end
      end
    end
  end
  table.sort(out, function(x, y) return x.start < y.start end)
  return out
end

-- A number that changes when a target note's time or pitch does (what the lane was last applied from)
local function targets_signature(targets)
  local h = #targets
  for _, t in ipairs(targets) do
    h = (h * 31 + math.floor(t.start * 1000 + 0.5) * 7 + math.floor(t.stop * 1000 + 0.5) * 13 + t.pitch) % 2147483647
  end
  return tostring(h)
end

-- The time range a lane covers: its notes and its pitch frames
local function lane_span(cfg)
  local from, to = math.huge, -math.huge
  for _, n in ipairs(cfg.notes) do from, to = math.min(from, n.start), math.max(to, n.stop) end
  for _, f in ipairs(cfg.contour or {}) do from, to = math.min(from, f.t), math.max(to, f.t) end
  return from, to
end

local function median(values)
  table.sort(values)
  local n = #values
  if n == 0 then return nil end
  if n % 2 == 1 then return values[(n + 1) // 2] end
  return (values[n // 2] + values[n // 2 + 1]) / 2
end

local function round_to(x, digits)
  local m = 10 ^ digits
  return math.floor(x * m + 0.5) / m
end

-- The envelope points for the notes inside one item (port of pitchPoints in tools/pitch.ts): every note takes
-- part, in-tune ones at 0, each segment held at its value with the glide centred on each boundary, at most
-- rampMs long and never more than 40% of the shorter segment. notes: { start, stop, shift (cents) }.
local function pitch_points(notes, item_start, item_end, ramp_ms)
  local ramp = math.max(0, ramp_ms) / 1000
  local segs, cursor = {}, item_start
  local function push(a, b, v) if b - a > 1e-6 then segs[#segs + 1] = { s = a, e = b, v = v } end end
  table.sort(notes, function(x, y) return x.start < y.start end)
  for _, n in ipairs(notes) do
    local s, e = math.max(cursor, n.start), math.min(item_end, n.stop)
    if e > s then
      push(cursor, s, 0)
      push(s, e, n.shift / 100)
      cursor = e
    end
  end
  push(cursor, item_end, 0)
  local function toward(seg, other)
    if not other then return 0 end
    return math.min(ramp / 2, 0.4 * (seg.e - seg.s), 0.4 * (other.e - other.s))
  end
  local pts = {}
  local function add(t, v)
    local last = pts[#pts]
    t = math.min(item_end, math.max(item_start, last and math.max(t, last.time + 0.001) or t))
    if last and t <= last.time then return end
    pts[#pts + 1] = { time = round_to(t, 4), semitones = round_to(v, 3), shape = 0 }
  end
  for i, seg in ipairs(segs) do
    add(seg.s + toward(seg, segs[i - 1]), seg.v)
    add(seg.e - toward(seg, segs[i + 1]), seg.v)
  end
  return pts
end

-- notes: list of { start, stop, sung (MIDI, fractional), target (MIDI), offsetCents, skip (1 = left alone as sung) }
-- p: trackIndex = the vocal track (the lane goes right below it) or laneTrackIndex = an existing lane track;
-- strength, rampMs, pitchMode, pitchSubMode, auto (re-apply when the targets are edited) are remembered on the lane.
function M.pitch_lane_write(api, p, notes)
  if type(notes) ~= "table" or #notes == 0 then return nil, "notes must be a non-empty array" end
  local from, to = math.huge, -math.huge
  for n, nt in ipairs(notes) do
    nt.start, nt.stop = tonumber(nt.start), tonumber(nt.stop)
    nt.sung, nt.target = tonumber(nt.sung), tonumber(nt.target)
    if not nt.start or not nt.stop or nt.stop <= nt.start or not nt.sung or not nt.target then
      return nil, "note " .. (n - 1) .. ": start, stop (after start), sung and target required"
    end
    from, to = math.min(from, nt.start), math.max(to, nt.stop)
  end
  local lane_idx = int(p.laneTrackIndex)
  local src, err
  if p.trackIndex ~= nil or not lane_idx then
    src, err = get_track(api, p)
    if not src then return nil, err end
  end
  return with_undo(api, "MCP: Create pitch lane", function()
    local created = false
    if not lane_idx then
      lane_idx = int(p.trackIndex) + 1
      api.InsertTrackAtIndex(lane_idx, true)
      local tr = api.GetTrack(0, lane_idx)
      api.GetSetMediaTrackInfo_String(tr, "P_NAME", p.name or "Pitch", true)
      created = true
    end
    local lane = api.GetTrack(0, lane_idx)
    if not lane then return nil, "Track " .. lane_idx .. " not found" end
    -- An existing lane is rewritten over the notes' range, so a second run never stacks
    for i = api.CountTrackMediaItems(lane) - 1, 0, -1 do
      local it = api.GetTrackMediaItem(lane, i)
      local pos = api.GetMediaItemInfo_Value(it, "D_POSITION")
      local len = api.GetMediaItemInfo_Value(it, "D_LENGTH")
      if pos < to and pos + len > from then api.DeleteTrackMediaItem(lane, it) end
    end
    local item = api.CreateNewMIDIItemInProj(lane, from, to, false)
    local take = item and api.GetActiveTake(item)
    if not take then return nil, "Failed to create the MIDI item" end
    local function clamp(v, lo, hi) return math.max(lo, math.min(hi, v)) end
    local stored = {}
    for _, nt in ipairs(notes) do
      local a = api.MIDI_GetPPQPosFromProjTime(take, nt.start)
      local b = api.MIDI_GetPPQPosFromProjTime(take, nt.stop)
      local cents = tonumber(nt.offsetCents) or 0
      local target = clamp(math.floor(nt.target + 0.5), 0, 127)
      api.MIDI_InsertNote(take, false, false, a, b, M.LANE_SUNG_CHANNEL,
        clamp(math.floor(nt.sung + 0.5), 0, 127), clamp(math.floor(64 + cents * 1.26 + 0.5), 1, 127), true)
      api.MIDI_InsertNote(take, false, false, a, b, M.LANE_TARGET_CHANNEL, target, 100, true)
      stored[#stored + 1] = { start = nt.start, stop = nt.stop, sung = nt.sung, skip = tonumber(nt.skip) == 1 or nt.skip == true, base = target }
    end
    api.MIDI_Sort(take)
    api.MarkTrackItemsDirty(lane, item)
    local old = lane_config(api, lane) or {}
    local frames = {}
    for _, f in ipairs(old.contour or {}) do
      if f.t < from or f.t > to then frames[#frames + 1] = f end
    end
    if type(p.contour) == "string" then
      for t, m in p.contour:gmatch("([%-%d%.]+),([%-%d%.]+);?") do
        frames[#frames + 1] = { t = tonumber(t), m = tonumber(m) }
      end
    else
      for _, f in ipairs(old.contour or {}) do
        if f.t >= from and f.t <= to then frames[#frames + 1] = f end
      end
    end
    table.sort(frames, function(x, y) return x.t < y.t end)
    local keep = {}
    for _, n in ipairs(old.notes or {}) do
      if n.stop <= from or n.start >= to then keep[#keep + 1] = n end
    end
    for _, n in ipairs(stored) do keep[#keep + 1] = n end
    table.sort(keep, function(x, y) return x.start < y.start end)
    local guid = src and api.GetTrackGUID(src) or old.src
    save_lane_config(api, lane, {
      strength = tonumber(p.strength) or old.strength or 1,
      rampMs = tonumber(p.rampMs) or old.rampMs or 20,
      auto = p.auto == nil and (old.auto or false) or (p.auto == true or p.auto == "true"),
      mode = p.pitchMode or old.mode, subMode = p.pitchSubMode or old.subMode,
      src = guid, sig = "", notes = keep, contour = frames,
    })
    return { laneTrackIndex = lane_idx, created = created, notes = #notes, startTime = from, endTime = to }
  end)
end

-- The target notes (channel 0) of the lane track's items in [startTime, endTime], in project seconds.
function M.pitch_lane_read(api, p)
  local tr, err = get_track(api, { trackIndex = p.laneTrackIndex })
  if not tr then return nil, err end
  return { notes = lane_targets(api, tr, tonumber(p.startTime) or -math.huge, tonumber(p.endTime) or math.huge) }
end

-- Apply a lane to its vocal: each remembered sung note goes to the target note that overlaps it most (at least
-- half of it), shift = (target - sung) cents * strength; a note no target covers, or an untouched in-tune one,
-- is left as sung. Writes each item's Pitch envelope. p.dryRun only reports. Overrides in p (strength, rampMs,
-- pitchMode, pitchSubMode, auto) are remembered. Fails with "NO_STORED_LANE" for a lane made before notes were stored.
function M.pitch_lane_apply(api, p)
  local lane, err = get_track(api, { trackIndex = p.laneTrackIndex })
  if not lane then return nil, err end
  local cfg = lane_config(api, lane)
  if not cfg or #cfg.notes == 0 then return nil, "NO_STORED_LANE" end
  local changed = false
  for _, key in ipairs({ "strength", "rampMs" }) do
    if p[key] ~= nil and tonumber(p[key]) then cfg[key] = tonumber(p[key]); changed = true end
  end
  if p.pitchMode ~= nil then cfg.mode = p.pitchMode; changed = true end
  if p.pitchSubMode ~= nil then cfg.subMode = p.pitchSubMode; changed = true end
  if p.auto ~= nil then cfg.auto = p.auto == true or p.auto == "true"; changed = true end
  local src, src_idx = track_by_guid(api, cfg.src)
  if not src then return nil, "The vocal track this lane was made for no longer exists" end

  local from, to = lane_span(cfg)
  local targets = lane_targets(api, lane, from, to)
  local shifted = {}
  for _, t in ipairs(targets) do
    -- Each target note is a segment. What was sung under it: the remembered note it was made for (same
    -- start and stop), else the median of the pitch frames inside it (a slide no note could hold), else
    -- the remembered note it overlaps most. Nothing sung there: nothing to shift.
    local sung, skip, exact
    for _, n in ipairs(cfg.notes) do
      if math.abs(n.start - t.start) < 0.01 and math.abs(n.stop - t.stop) < 0.01 then exact = n break end
    end
    if exact then
      sung, skip = exact.sung, exact.skip and t.pitch == exact.base
    else
      local vals = {}
      for _, f in ipairs(cfg.contour) do
        if f.t >= t.start and f.t <= t.stop then vals[#vals + 1] = f.m end
      end
      if #vals >= 3 then
        sung = median(vals)
      else
        local best, best_overlap = nil, 0
        for _, n in ipairs(cfg.notes) do
          local overlap = math.min(n.stop, t.stop) - math.max(n.start, t.start)
          if overlap > best_overlap then best, best_overlap = n, overlap end
        end
        if best and best_overlap >= 0.5 * math.min(best.stop - best.start, t.stop - t.start) then sung = best.sung end
      end
    end
    local shift = 0
    if sung and not skip then
      local diff = (t.pitch - sung) * 100
      if math.abs(diff) >= 1 then shift = round_to(diff * cfg.strength, 1) end
    end
    shifted[#shifted + 1] = { start = t.start, stop = t.stop, sung = sung, target = t.pitch, shift = shift }
  end

  local corrected = 0
  for _, n in ipairs(shifted) do if n.shift ~= 0 then corrected = corrected + 1 end end
  if p.dryRun then return { dryRun = true, notes = shifted, corrected = corrected } end

  local written = {}
  for i = 0, api.CountTrackMediaItems(src) - 1 do
    local item = api.GetTrackMediaItem(src, i)
    local take = api.GetActiveTake(item)
    local pos = api.GetMediaItemInfo_Value(item, "D_POSITION")
    local len = api.GetMediaItemInfo_Value(item, "D_LENGTH")
    if take and not api.TakeIsMIDI(take) and pos < to and pos + len > from then
      local inside = {}
      for _, n in ipairs(shifted) do
        if n.start >= pos - 0.001 and n.stop <= pos + len + 0.001 then inside[#inside + 1] = n end
      end
      -- No target left in the item (all deleted or muted): the envelope is cleared, nothing is shifted
      local keep_mode = cfg.mode == nil or tostring(cfg.mode):lower() == "keep"
      local res, werr = M.set_take_pitch(api, {
        trackIndex = src_idx, itemIndex = i, replace = true,
        pitchMode = (not keep_mode) and cfg.mode or nil, pitchSubMode = (not keep_mode) and cfg.subMode or nil,
      }, #inside > 0 and pitch_points(inside, pos, pos + len, cfg.rampMs) or {})
      if not res then return nil, werr end
      written[#written + 1] = { itemIndex = i, notes = #inside, points = res.insertedPoints }
    end
  end
  cfg.sig = targets_signature(targets)
  save_lane_config(api, lane, cfg)
  return { corrected = corrected, items = written, notes = shifted }
end

-- Bridge tick: re-apply every auto lane whose targets differ from what it was last applied from.
-- Cheap when idle (one ext read per track, a notes pass only for lanes).
-- Pause and read-only stop the re-apply: it writes the vocal's Pitch envelope, same as _pitch_lane_apply.
M._poll_at = 0
function M.pitch_lane_poll(api)
  if api.GetExtState then
    if api.GetExtState("MCPBridge", "cfg_paused") == "1"
      or api.GetExtState("MCPBridge", "cfg_readonly") == "1" then
      return
    end
  end
  local now = api.time_precise and api.time_precise() or 0
  if now - M._poll_at < M.LANE_POLL_SECONDS then return end
  M._poll_at = now
  for i = 0, api.CountTracks(0) - 1 do
    local tr = api.GetTrack(0, i)
    local cfg = lane_config(api, tr)
    if cfg and cfg.auto and #cfg.notes > 0 then
      local from, to = lane_span(cfg)
      if targets_signature(lane_targets(api, tr, from, to)) ~= cfg.sig then
        pcall(M.pitch_lane_apply, api, { laneTrackIndex = i })
      end
    end
  end
end

return M
