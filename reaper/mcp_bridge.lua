-- =============================================================================
-- MCP Bridge for REAPER
-- =============================================================================
-- This script runs as a persistent defer loop inside REAPER.
-- It polls a bridge directory for JSON command files from the MCP server,
-- executes the corresponding ReaScript API calls, and writes response files.
--
-- Install: Actions > Show action list > Load ReaScript > select this file > Run
-- The script will keep running in the background via defer().
-- =============================================================================

local POLL_INTERVAL = 0 -- scan every defer cycle; the notify file makes this cheap
local HEARTBEAT_INTERVAL = 1.0 -- write heartbeat every 1s
local MCP_ANALYZER_FX_NAME = "reaper-mcp/mcp_analyzer" -- JSFX analyzer name
local OPEN_UI_ON_START = true -- open the status window (reaper_www_root/mcp_bridge.html) when the bridge starts

-- Determine bridge directory (REAPER resource path / Scripts / mcp_bridge_data)
local bridge_dir = reaper.GetResourcePath() .. "/Scripts/mcp_bridge_data/"

-- Ensure bridge directory exists
reaper.RecursiveCreateDirectory(bridge_dir, 0)

-- Plan executor library (run_plan), installed next to this script by `reaper-mcp setup`.
-- Loaded under pcall so an older install without the file keeps every other tool working.
local script_dir = debug.getinfo(1, "S").source:match("@?(.*[\\/])") or ""
local plan_lib_ok, plan_lib = pcall(dofile, script_dir .. "mcp_plan_lib.lua")
-- Action proxy + selection setters (search/get/run_action, set_selected_*), same install rules.
local actions_lib_ok, actions_lib = pcall(dofile, script_dir .. "mcp_actions_lib.lua")
-- Track structure + routing setters (add/delete/move track, sends, groups), same install rules.
local tracks_lib_ok, tracks_lib = pcall(dofile, script_dir .. "mcp_tracks_lib.lua")

-- Track index -1 means the master track, for every tool that takes a
-- trackIndex. REAPER's own GetTrack returns nil for -1, so nothing relied on it.
do
  local get_track = reaper.GetTrack
  reaper.GetTrack = function(proj, idx)
    if idx == -1 then return reaper.GetMasterTrack(proj) end
    return get_track(proj, idx)
  end
end
-- Project ops, tempo map and marker editing (undo/redo, save, render, settings), same install rules.
local project_lib_ok, project_lib = pcall(dofile, script_dir .. "mcp_project_lib.lua")
-- Items, takes, take FX, FX move/copy/rename, .RfxChain and track templates, same install rules.
local items_lib_ok, items_lib = pcall(dofile, script_dir .. "mcp_items_lib.lua")
-- Record setup (arm, input, monitoring, record mode), fixed lanes and comping, same install rules.
-- One local (the main chunk is near Lua's 200-locals limit): the lib, or { load_error = why }.
-- Lib wrappers added since the main chunk reached the 200-locals limit live here, one field each
local ext = {}
ext.fx_pending = function(value, lo, hi, was, asked)
  if value == nil or value ~= was then return false end
  local want = math.max(lo or asked, math.min(hi or asked, asked)) -- at its limit already: clamped, not late
  return math.abs(value - want) > 1e-4 * math.max(1, math.abs(want))
end
-- What an FX parameter reads now, and the text the plugin shows for it. TrackFX_SetParam answers true
-- even when the plugin clamps or snaps the value (seen live: ReaEQ, JSFX sliders), so writes report this.
-- `was` is the value before the write: one that has not moved is unconfirmed, because some plugins take it
-- a moment later (seen live: Ozone 12).
ext.read_fx_param = function(track, fx_idx, param_idx, was, asked)
  local value, lo, hi = reaper.TrackFX_GetParam(track, fx_idx, param_idx)
  local _, formatted = reaper.TrackFX_GetFormattedParamValue(track, fx_idx, param_idx, "")
  return value, formatted or "", ext.fx_pending(value, lo, hi, was, asked) or nil
end
ext.settle_fx = function(writes)
  if plan_lib_ok and plan_lib.settle_fx then return plan_lib.settle_fx(reaper, writes, ext.fx_pending) end
end
-- A parameter name in one spelling: lower case, words apart ("Band_2 HPF.enabled", "bank0" -> "band 2 hpf enabled", "bank 0")
ext.plain_name = function(name)
  local s = (name or ""):lower():gsub("[%s_%./:%-]+", " "):gsub("(%a)(%d)", "%1 %2")
  return (s:match("^%s*(.-)%s*$"))
end
-- Is what this switch controls off? The shown text decides, because some plugins count the other way round
-- (Darkglass Ultra's "Pedal Bypass" shows "Off" at 1, with the pedal on); the value does when the text says neither.
-- "Inactive" on a bypass can mean both, so it is not listed.
ext.off_texts = {
  bypass = { on = true, bypassed = true, off = false, active = false },
  switch = { off = true, inactive = true, disabled = true, on = false, active = false, enabled = false },
}
ext.is_off = function(track, fx_idx, p, bypass)
  local _, text = reaper.TrackFX_GetFormattedParamValue(track, fx_idx, p, "")
  local off = ext.off_texts[bypass and "bypass" or "switch"][ext.plain_name(text)]
  if off ~= nil then return off end
  local value, lo, hi = reaper.TrackFX_GetParam(track, fx_idx, p)
  return value ~= nil and value == (bypass and (hi or 1) or (lo or 0))
end
-- Settings behind a switched-off module or band ("Equalizer Band 3 enabled" off, "Limiter bypass" on) are not
-- heard. Returns a function: is this parameter behind one? The switches themselves are not. Also returns the
-- outermost of those switches, so a summary can tell what is off and by which parameter it is turned on.
-- "Chorus Active" does not switch "Chorus 2" when that has a switch of its own: it is another module. Where the
-- numbers start at the first one ("Cab 1", "Cab 2"), the plain switch is the master of them all.
ext.inactive = function(track, fx_idx, param_count)
  local off, own, any, switched = {}, {}, false, {}
  local switches = { included = true, enabled = true, used = true, active = true, on = true, enable = true }
  for p = 0, param_count - 1 do
    local _, name = reaper.TrackFX_GetParamName(track, fx_idx, p, "")
    local group, last = ext.plain_name(name):match("^(.+) (%S+)$")
    if group and (switches[last] or last == "bypass") then
      group = group:match("^(.+) soft$") or group -- "Equalizer soft_bypass" switches the Equalizer
      own[group] = true
      if ext.is_off(track, fx_idx, p, last == "bypass") then
        off[group] = off[group] or {}
        off[group][p], any = true, true
        switched[#switched + 1] = { index = p, name = name }
      end
    end
  end
  local function behind(name, p)
    if not any then return false end
    local plain = ext.plain_name(name)
    local space = plain:find(" ", 1, true)
    while space do
      local by = off[plain:sub(1, space - 1)]
      if by and not by[p] then
        local head, number = plain:sub(1, space), plain:match("^%d%S*", space + 1)
        local separate = number and own[head .. number] and not (own[head .. "0"] or own[head .. "1"])
        if not separate then return true end
      end
      space = plain:find(" ", space + 1, true)
    end
    return false
  end
  local outer = {}
  for _, s in ipairs(switched) do
    if #outer < 64 and not behind(s.name, s.index) then outer[#outer + 1] = s end
  end
  return behind, outer
end
-- The texts of a stepped parameter with the value each one stands for; nil when they are only numbers
ext.param_options = function(track, fx_idx, p, lo, hi)
  if not (reaper.TrackFX_GetParameterStepSizes and reaper.TrackFX_FormatParamValueNormalized) then return nil end
  local ok, step = reaper.TrackFX_GetParameterStepSizes(track, fx_idx, p)
  if not ok or not step or step <= 0 or not lo or not hi or hi <= lo then return nil end
  local count = math.floor((hi - lo) / step + 0.5)
  if count < 1 or count > 64 then return nil end
  local options, named = {}, false
  for k = 0, count do
    local shown, text = reaper.TrackFX_FormatParamValueNormalized(track, fx_idx, p, k / count, "")
    if not shown then return nil end
    named = named or not tonumber(text)
    options[k + 1] = { value = lo + k * step, text = text }
  end
  return named and options or nil
end
ext.recording = (function()
  local ok, lib = pcall(dofile, script_dir .. "mcp_recording_lib.lua")
  if ok then return lib end
  return { load_error = tostring(lib) }
end)()
ext.fxstate = (function()
  local ok, lib = pcall(dofile, script_dir .. "mcp_fxstate_lib.lua")
  if ok then return lib end
  return { load_error = tostring(lib) }
end)()
-- Where the project's snapshots are, the same for the bridge and the snapshot actions
ext.snapshots = (function()
  local ok, lib = pcall(dofile, script_dir .. "mcp_snapshot_lib.lua")
  if ok then return lib end
  return { load_error = tostring(lib) }
end)()
ext.extensions = (function()
  local ok, lib = pcall(dofile, script_dir .. "mcp_extensions_lib.lua")
  if ok then return lib end
  return { load_error = tostring(lib) }
end)()
-- What a write changed and what a listing showed, for the status page's drawer (same install rules).
local edit_lib_ok, edit_lib = pcall(dofile, script_dir .. "mcp_edit_views_lib.lua")
-- Snapshot list, restore and save from the status page (same install rules).
local snaps_lib_ok, snaps_lib = pcall(dofile, script_dir .. "mcp_snapshots_ui_lib.lua")
-- LoreKit tokens shared through ~/.config/reaper-mcp (same install rules).
ext.prefs = (function() local ok, lib = pcall(dofile, script_dir .. "mcp_prefs_lib.lua"); return ok and lib or nil end)()
-- The phone's Navigator, and the switch for the server it talks to (same install rules).
ext.navigator = (function() local ok, lib = pcall(dofile, script_dir .. "mcp_navigator_lib.lua"); return ok and lib or nil end)()
ext.remote = (function() local ok, lib = pcall(dofile, script_dir .. "mcp_remote_lib.lua"); return ok and lib or nil end)()
-- The FX browser's categories for list_available_fx / search_fx (same install rules).
ext.fxtags = (function() local ok, lib = pcall(dofile, script_dir .. "mcp_fxtags_lib.lua"); return ok and lib or nil end)()

local last_poll = 0
local last_heartbeat = 0
local defer_count = 0
local defer_intervals = {}  -- circular buffer of last 100 defer intervals
local defer_idx = 0
local defer_buf_size = 100
local last_defer_time = 0
local scan_count = 0
local scan_durations = {}  -- last 100 scan durations
local scan_idx = 0

-- =============================================================================
-- JSON Parser (minimal, sufficient for our command format)
-- =============================================================================

-- Helper: extract a JSON string value starting at pos (after the opening quote).
-- Handles escaped quotes (\") and other escape sequences.
local function extract_json_string(str, pos)
  local result = {}
  local i = pos
  while i <= #str do
    local ch = str:sub(i, i)
    if ch == '\\' then
      local next_ch = str:sub(i + 1, i + 1)
      if next_ch == '"' then
        result[#result + 1] = '"'
      elseif next_ch == '\\' then
        result[#result + 1] = '\\'
      elseif next_ch == 'n' then
        result[#result + 1] = '\n'
      elseif next_ch == 't' then
        result[#result + 1] = '\t'
      elseif next_ch == '/' then
        result[#result + 1] = '/'
      elseif next_ch == 'r' then
        result[#result + 1] = '\r'
      elseif next_ch == 'b' then
        result[#result + 1] = '\b'
      elseif next_ch == 'f' then
        result[#result + 1] = '\f'
      elseif next_ch == 'u' and str:sub(i + 2, i + 5):match('^%x%x%x%x$') then
        result[#result + 1] = utf8.char(tonumber(str:sub(i + 2, i + 5), 16))
        i = i + 4
      else
        result[#result + 1] = next_ch
      end
      i = i + 2
    elseif ch == '"' then
      return table.concat(result), i + 1  -- return string and position after closing quote
    else
      result[#result + 1] = ch
      i = i + 1
    end
  end
  return nil, i  -- unterminated string
end

-- The balanced {...} or [...] that starts at `pos`. Unlike %b{} / %b[], it
-- skips brackets inside strings, so a "}" in a name doesn't end the object.
local function balanced(str, pos, open, close)
  local pat = open == "{" and '[\\"{}]' or '[\\"%[%]]'
  local depth, in_str, i = 0, false, pos
  while true do
    i = str:find(pat, i)
    if not i then return nil end
    local c = str:sub(i, i)
    if in_str then
      if c == "\\" then i = i + 1 elseif c == '"' then in_str = false end
    elseif c == '"' then
      in_str = true
    elseif c == open then
      depth = depth + 1
    elseif c == close then
      depth = depth - 1
      if depth == 0 then return str:sub(pos, i) end
    end
    i = i + 1
  end
end

-- Parse a flat JSON object with string/number values in params.
-- Handles escaped quotes in string values (e.g. JSON arrays passed as strings).
local function parse_flat_object(str)
  local obj = {}
  local i = 1
  while i <= #str do
    -- Find a key
    local key_start = str:find('"', i)
    if not key_start then break end
    local key_end = str:find('"', key_start + 1)
    if not key_end then break end
    local key = str:sub(key_start + 1, key_end - 1)

    -- Find the colon
    local colon = str:find(':', key_end + 1)
    if not colon then break end

    -- Skip whitespace after colon
    local val_start = str:match('^%s*()', colon + 1)

    local ch = str:sub(val_start, val_start)
    if ch == '"' then
      -- String value (handles escaped quotes)
      local val, next_pos = extract_json_string(str, val_start + 1)
      if val then
        obj[key] = val
        i = next_pos
      else
        i = val_start + 1
      end
    elseif ch == '{' then
      -- Nested object — extract with balanced braces
      local nested = balanced(str, val_start, "{", "}")
      if nested then
        obj[key] = parse_flat_object(nested)
        i = val_start + #nested
      else
        i = val_start + 1
      end
    elseif ch == '[' then
      -- Array — extract with balanced brackets
      local arr = balanced(str, val_start, "[", "]")
      if arr then
        obj[key] = arr  -- keep as string for json_decode_array to parse later
        i = val_start + #arr
      else
        i = val_start + 1
      end
    elseif ch:match('[%d%-]') then
      -- Number
      local num_str = str:match('^-?%d+%.?%d*[eE][-+]?%d+', val_start)
        or str:match('^-?%d+%.?%d*', val_start)
      if num_str then
        obj[key] = tonumber(num_str)
        i = val_start + #num_str
      else
        i = val_start + 1
      end
    elseif str:sub(val_start, val_start + 3) == 'true' then
      obj[key] = true
      i = val_start + 4
    elseif str:sub(val_start, val_start + 4) == 'false' then
      obj[key] = false
      i = val_start + 5
    elseif str:sub(val_start, val_start + 3) == 'null' then
      i = val_start + 4
    else
      i = val_start + 1
    end
  end
  return obj
end

local function json_decode(str)
  -- Use REAPER 7+ built-in JSON if available, otherwise basic parser
  if reaper.CF_Json_Parse then
    local ok, val = reaper.CF_Json_Parse(str)
    if ok then return val end
  end

  -- Fallback: parse the command JSON using our robust parser
  -- that handles escaped quotes in string values (needed for batch commands)
  return parse_flat_object(str)
end

-- Parse a JSON array of objects. Accepts either a Lua table (already parsed by
-- CF_Json_Parse) or a JSON string. Falls back to extracting each {...} and
-- parsing with parse_flat_object.
local function json_decode_array(input)
  -- If already a table (e.g. CF_Json_Parse decoded it), return directly
  if type(input) == "table" then return input end
  if type(input) ~= "string" then return nil end

  if reaper.CF_Json_Parse then
    local ok, val = reaper.CF_Json_Parse(input)
    if ok then return val end
  end

  -- Fallback: extract each {...} from the array and parse individually
  local arr = {}
  local i = 1
  while true do
    local s = input:find("{", i, true)
    local obj_str = s and balanced(input, s, "{", "}")
    if not obj_str then break end
    arr[#arr + 1] = parse_flat_object(obj_str)
    i = s + #obj_str
  end
  if #arr > 0 or input:match("^%s*%[%s*%]%s*$") then return arr end
  return nil
end

-- JSON forbids raw control characters in strings. One tab in a track or FX
-- name would otherwise make every response that carries it unparseable.
local JSON_ESCAPES = {
  ['"'] = '\\"', ['\\'] = '\\\\', ['\b'] = '\\b', ['\f'] = '\\f',
  ['\n'] = '\\n', ['\r'] = '\\r', ['\t'] = '\\t',
}

local function json_quote(s)
  -- Explicit byte range, not %c: %c follows the C locale and, under a UTF-8
  -- locale, also matches some bytes >= 0x80 (0x80-0x9F on macOS), which are
  -- UTF-8 continuation bytes ("Æ" is C3 86) and would mangle names.
  return '"' .. s:gsub('[\0-\31\127"\\]', function(c)
    return JSON_ESCAPES[c] or string.format('\\u%04x', c:byte())
  end) .. '"'
end

local function json_encode(obj)
  -- Simple JSON encoder for our response objects
  local function encode_value(v)
    local t = type(v)
    if t == "string" then
      return json_quote(v)
    elseif t == "number" then
      if v ~= v then return "null" end -- NaN
      if v == math.huge or v == -math.huge then return "null" end
      return tostring(v)
    elseif t == "boolean" then
      return tostring(v)
    elseif t == "table" then
      -- Check if array or object
      if #v > 0 or next(v) == nil then
        -- Array (or empty table treated as empty array)
        local items = {}
        for i, item in ipairs(v) do
          items[i] = encode_value(item)
        end
        return "[" .. table.concat(items, ",") .. "]"
      else
        -- Object
        local items = {}
        for k, val in pairs(v) do
          items[#items + 1] = json_quote(tostring(k)) .. ':' .. encode_value(val)
        end
        return "{" .. table.concat(items, ",") .. "}"
      end
    elseif t == "nil" then
      return "null"
    end
    return "null"
  end
  return encode_value(obj)
end

-- =============================================================================
-- File I/O helpers
-- =============================================================================

local function read_file(path)
  local f = io.open(path, "r")
  if not f then return nil end
  local content = f:read("*a")
  f:close()
  return content
end

local function write_file(path, content)
  local f = io.open(path, "w")
  if not f then return false end
  f:write(content)
  f:close()
  return true
end

-- =============================================================================
-- Telemetry event logging
-- =============================================================================

local EVENTS_LOG = bridge_dir .. "bridge_events.jsonl"

local function log_event(event_type, payload)
  local f = io.open(EVENTS_LOG, "a")
  if not f then return end
  payload = payload or {}
  payload.ts = os.time() * 1000
  payload.type = event_type
  f:write(json_encode(payload) .. "\n")
  f:close()
end

local function file_exists(path)
  local f = io.open(path, "r")
  if f then f:close() return true end
  return false
end

local function list_files(dir, prefix)
  local files = {}
  local i = 0
  while true do
    local fn = reaper.EnumerateFiles(dir, i)
    if not fn then break end
    if prefix and fn:sub(1, #prefix) == prefix then
      files[#files + 1] = fn
    end
    i = i + 1
  end
  return files
end

-- Read pending command IDs from the notify file (avoids directory listing entirely).
-- Returns a list of command filenames, or falls back to list_files if no notify file.
local notify_path = bridge_dir .. "_notify"
local function read_notify()
  local f = io.open(notify_path, "r")
  if not f then return nil end
  local content = f:read("*a")
  f:close()
  os.remove(notify_path)
  if not content or content == "" then return nil end
  local files = {}
  for id in content:gmatch("[^\n]+") do
    files[#files + 1] = "command_" .. id .. ".json"
  end
  return files
end

-- =============================================================================
-- dB conversion helpers
-- =============================================================================

local function to_db(val)
  if val <= 0 then return -150.0 end
  return 20 * math.log(val, 10)
end

local function from_db(db)
  return 10 ^ (db / 20)
end

-- =============================================================================
-- FX analysis helpers
-- =============================================================================

-- The parameter a write means by name: the whole name, in any case and with any separators. A part of a name is
-- refused with the names it could mean, so a wrong guess never changes another parameter.
-- Returns its index, or nil and why not.
ext.param_by_name = function(track, fx_idx, wanted, cache)
  local want = ext.plain_name(tostring(wanted))
  if want == "" then return nil, "paramName is empty" end
  local words, exact, found, near = {}, {}, {}, {}
  for w in want:gmatch("%S+") do words[#words + 1] = " " .. w .. " " end
  local key = tostring(track) .. ":" .. fx_idx
  local names = cache[key]
  if not names then
    names = {}
    for p = 0, reaper.TrackFX_GetNumParams(track, fx_idx) - 1 do
      local _, name = reaper.TrackFX_GetParamName(track, fx_idx, p, "")
      names[#names + 1] = { p, name, ext.plain_name(name) }
    end
    cache[key] = names
  end
  for _, entry in ipairs(names) do
    local p, name, plain = table.unpack(entry)
    if name == wanted then exact[#exact + 1] = entry end
    if plain == want then found[#found + 1] = entry end
    local all = true
    for _, w in ipairs(words) do
      if not (" " .. plain .. " "):find(w, 1, true) then all = false; break end
    end
    if all then near[#near + 1] = entry end
  end
  if #exact > 0 then found = exact end
  if #found == 1 then return found[1][1] end
  local list = #found > 0 and found or near
  if #list == 0 then
    return nil, 'no parameter is called "' .. tostring(wanted) .. '"; look it up with get_fx_parameters and namePattern'
  end
  local shown = {}
  for i = 1, math.min(#list, 8) do shown[i] = list[i][1] .. ' "' .. list[i][2] .. '"' end
  local reason = #found > 1 and " is ambiguous" or " is not a whole parameter name"
  return nil, '"' .. tostring(wanted) .. '"' .. reason .. '. Nothing was set. It could be '
    .. table.concat(shown, ", ") .. (#list > 8 and " and " .. (#list - 8) .. " more" or "")
end
-- Turns paramName and valueText of one write into paramIndex and value. Returns why it can't, or nil.
ext.resolve_fx_write = function(w, cache)
  if w.paramName == nil and w.valueText == nil then return nil end
  if w.value ~= nil and w.valueText ~= nil then return "give value or valueText, not both" end
  local track = w.trackIndex and reaper.GetTrack(0, w.trackIndex)
  if not track then return "Track " .. tostring(w.trackIndex) .. " not found" end
  if not w.fxIndex then return "fxIndex required" end
  if w.paramName ~= nil then
    if w.paramIndex ~= nil then
      local _, name = reaper.TrackFX_GetParamName(track, w.fxIndex, w.paramIndex, "")
      if ext.plain_name(name) ~= ext.plain_name(tostring(w.paramName)) then
        return "Parameter " .. w.paramIndex .. ' is "' .. tostring(name) .. '", not "' .. tostring(w.paramName) .. '": give one of the two'
      end
    else
      local index, why = ext.param_by_name(track, w.fxIndex, w.paramName, cache)
      if not index then return why end
      w.paramIndex = index
    end
  end
  if w.paramIndex == nil then return "paramIndex or paramName required" end
  if w.valueText ~= nil then
    local _, lo, hi = reaper.TrackFX_GetParam(track, w.fxIndex, w.paramIndex)
    local options = ext.param_options(track, w.fxIndex, w.paramIndex, lo, hi)
    if not options then
      -- A switch that only shows 1 and 0
      local stepped, step = false, nil
      if reaper.TrackFX_GetParameterStepSizes then stepped, step = reaper.TrackFX_GetParameterStepSizes(track, w.fxIndex, w.paramIndex) end
      local switch = ({ on = 1, off = 0 })[tostring(w.valueText):lower():match("^%s*(.-)%s*$")]
      if switch and stepped and step == 1 and lo == 0 and hi == 1 then w.value = switch; return nil end
      return "Parameter " .. w.paramIndex .. " has no named choices: give value (" .. tostring(lo) .. " to " .. tostring(hi) .. ")"
    end
    local want, texts = tostring(w.valueText):lower():match("^%s*(.-)%s*$"), {}
    for i, o in ipairs(options) do
      if o.text:lower() == want then w.value = o.value; return nil end
      texts[i] = o.text
    end
    return 'Parameter ' .. w.paramIndex .. ' has no choice "' .. tostring(w.valueText) .. '": ' .. table.concat(texts, ", ")
  end
  return nil
end
-- Before a write runs, so its edit view and its handler both see plain indices and values
ext.resolve_fx_writes = function(cmd_type, params)
  if cmd_type == "set_fx_parameter" then
    params.unresolved = ext.resolve_fx_write(params, {})
  elseif cmd_type == "set_multiple_fx_parameters" then
    local updates = json_decode_array(params.updates)
    if type(updates) ~= "table" then return end
    params.updates = updates
    local cache = {}
    for _, u in ipairs(updates) do
      if type(u) == "table" then u.unresolved = ext.resolve_fx_write(u, cache) end
    end
  end
end

-- Heuristic: detect if a parameter appears to be non-default.
-- REAPER has no TrackFX_GetParamDefault API, so we use multiple signals.
-- Intentionally permissive — better to include false positives than miss changes.
local function is_param_non_default(val, min_val, max_val, formatted)
  local range = max_val - min_val
  if range == 0 then return false end

  -- Check formatted value for common "off/default" indicators
  local lower = formatted:lower()
  if lower == "off" or lower == "none" or lower == "unused"
     or lower == "0 db" or lower == "0.0 db" or lower == "0.00 db"
     or lower == "0 %" or lower == "0.0 %" or lower == "0.00 %" then
    return false
  end

  -- Value at exact minimum is often default for "disabled" params
  if val == min_val then return false end

  return true
end

-- Detect EQ band structure by finding groups of Freq/Gain/Q params per band.
-- Works for ReaEQ, FabFilter Pro-Q, and most parametric EQs.
local function analyze_eq_bands(all_params, param_count)
  local bands = {}

  for p = 0, param_count - 1 do
    local par = all_params[p]
    local name = par.name
    local name_lower = name:lower()

    -- Extract band number from patterns like "Band 1 Frequency", "1 Frequency"
    local band_num = name:match("[Bb]and%s*(%d+)") or name:match("^(%d+)%s")
    if band_num then
      band_num = tonumber(band_num)
      if not bands[band_num] then
        bands[band_num] = { bandIndex = band_num - 1, paramIndices = {} }
      end
      local b = bands[band_num]
      b.paramIndices[#b.paramIndices + 1] = p

      if name_lower:find("freq") and not name_lower:find("side") then
        b.frequency = par.formattedValue
        b.freq_val = par.value
      elseif name_lower:find("gain") and not name_lower:find("side")
             and not name_lower:find("dynamic") then
        b.gain = par.formattedValue
        b.gain_val = par.value
        b.gain_min = par.minValue
        b.gain_max = par.maxValue
      elseif name_lower:match("^%d+ q$") or name_lower:match("band %d+ q$")
             or name_lower:find("bandwidth") then
        b.q = par.formattedValue
      elseif name_lower:find("type") or name_lower:find("shape") then
        b.shape = par.formattedValue
      elseif name_lower:find("enabled") or name_lower:find("active")
             or name_lower:find("used") then
        b.enabled_val = par.value
        b.enabled_fmt = par.formattedValue
      end
    end
  end

  -- Filter to active/used bands only
  local active_bands = {}
  local sorted_keys = {}
  for k, _ in pairs(bands) do sorted_keys[#sorted_keys + 1] = k end
  table.sort(sorted_keys)

  for _, k in ipairs(sorted_keys) do
    local b = bands[k]
    local is_active = true

    -- Check explicit enabled/used flag
    if b.enabled_val ~= nil then
      if b.enabled_fmt then
        local lower = b.enabled_fmt:lower()
        if lower == "unused" or lower == "off" or lower == "disabled" then
          is_active = false
        else
          is_active = true
        end
      else
        is_active = b.enabled_val > 0.5
      end
    elseif b.gain_val ~= nil and b.gain_min ~= nil then
      -- No enabled flag: check if gain is at midpoint (likely zero/default)
      local gain_range = b.gain_max - b.gain_min
      if gain_range > 0 then
        local gain_norm = (b.gain_val - b.gain_min) / gain_range
        is_active = math.abs(gain_norm - 0.5) > 0.01
      end
    end

    if is_active then
      active_bands[#active_bands + 1] = {
        bandIndex = b.bandIndex,
        enabled = true,
        frequency = b.frequency or "?",
        gain = b.gain or "?",
        q = b.q or "?",
        shape = b.shape or "?",
        paramIndices = b.paramIndices,
      }
    end
  end

  return active_bands
end

-- Extract key compressor parameters by name matching.
local function analyze_compressor(all_params, param_count)
  local settings = {}
  local patterns = {
    { key = "threshold", pats = { "threshold" } },
    { key = "ratio", pats = { "ratio" } },
    { key = "attack", pats = { "attack" } },
    { key = "release", pats = { "release" } },
    { key = "makeup", pats = { "makeup", "make%-up", "make up", "output gain" } },
    { key = "knee", pats = { "knee" } },
  }

  for p = 0, param_count - 1 do
    local par = all_params[p]
    local name_lower = par.name:lower()
    for _, pat in ipairs(patterns) do
      if not settings[pat.key] then
        for _, pattern in ipairs(pat.pats) do
          if name_lower:find(pattern) then
            settings[pat.key] = {
              index = par.index,
              name = par.name,
              value = par.value,
              formattedValue = par.formattedValue,
            }
            break
          end
        end
      end
    end
  end

  return settings
end

-- =============================================================================
-- Command handlers
-- =============================================================================

local handlers = {}

function handlers.get_project_info(params)
  local _, proj_name = reaper.EnumProjects(-1)
  local proj_path = reaper.GetProjectPath()
  local track_count = reaper.CountTracks(0)
  local tempo = reaper.Master_GetTempo()
  local ts_num, ts_den = reaper.TimeMap_GetTimeSigAtTime(0, 0)
  local sr = reaper.GetSetProjectInfo(0, "PROJECT_SRATE", 0, false)
  local play_state = reaper.GetPlayState() -- 0=stopped, 1=playing, 2=paused, 4=recording
  local cursor_pos = reaper.GetCursorPosition()

  return {
    name = proj_name or "",
    path = proj_path or "",
    trackCount = track_count,
    tempo = tempo,
    timeSignatureNumerator = ts_num,
    timeSignatureDenominator = ts_den,
    sampleRate = sr,
    isPlaying = (play_state & 1) ~= 0,
    isRecording = (play_state & 4) ~= 0,
    cursorPosition = cursor_pos,
  }
end

-- A track's custom color, or 0 when none is set: REAPER then still returns a number (seen live: 16576),
-- without the 0x1000000 bit that says the color is in use.
ext.custom_color = function(track)
  local color = math.floor(reaper.GetMediaTrackInfo_Value(track, "I_CUSTOMCOLOR") or 0)
  return color & 0x1000000 ~= 0 and color or 0
end

function handlers.list_tracks(params)
  local tracks = {}
  local count = reaper.CountTracks(0)
  for i = 0, count - 1 do
    local track = reaper.GetTrack(0, i)
    local _, name = reaper.GetTrackName(track)
    local vol = reaper.GetMediaTrackInfo_Value(track, "D_VOL")
    local pan = reaper.GetMediaTrackInfo_Value(track, "D_PAN")
    local mute = reaper.GetMediaTrackInfo_Value(track, "B_MUTE")
    local solo = reaper.GetMediaTrackInfo_Value(track, "I_SOLO")
    local fx_count = reaper.TrackFX_GetCount(track)
    local depth = reaper.GetMediaTrackInfo_Value(track, "I_FOLDERDEPTH")
    local parent = reaper.GetParentTrack(track)
    local parent_idx = -1
    if parent then
      parent_idx = reaper.GetMediaTrackInfo_Value(parent, "IP_TRACKNUMBER") - 1
    end
    local color = ext.custom_color(track)

    tracks[#tracks + 1] = {
      index = i,
      name = name,
      volume = to_db(vol),
      volumeRaw = vol,
      pan = pan,
      mute = mute ~= 0,
      solo = solo ~= 0,
      recordArm = reaper.GetMediaTrackInfo_Value(track, "I_RECARM") ~= 0,
      phase = reaper.GetMediaTrackInfo_Value(track, "B_PHASE") ~= 0,
      inputChannel = math.floor(reaper.GetMediaTrackInfo_Value(track, "I_RECINPUT")),
      fxCount = fx_count,
      receiveCount = reaper.GetTrackNumSends(track, -1),
      sendCount = reaper.GetTrackNumSends(track, 0),
      depth = depth,
      parentIndex = parent_idx,
      color = color,
    }
  end
  return tracks
end

function handlers.get_track_properties(params)
  local idx = params.trackIndex
  if not idx then return nil, "trackIndex required" end

  local track = reaper.GetTrack(0, idx)
  if not track then return nil, "Track " .. idx .. " not found" end

  local _, name = reaper.GetTrackName(track)
  local vol = reaper.GetMediaTrackInfo_Value(track, "D_VOL")
  local pan = reaper.GetMediaTrackInfo_Value(track, "D_PAN")
  local mute = reaper.GetMediaTrackInfo_Value(track, "B_MUTE")
  local solo = reaper.GetMediaTrackInfo_Value(track, "I_SOLO")
  local fx_count = reaper.TrackFX_GetCount(track)
  local depth = reaper.GetMediaTrackInfo_Value(track, "I_FOLDERDEPTH")
  local parent = reaper.GetParentTrack(track)
  local parent_idx = -1
  if parent then
    parent_idx = reaper.GetMediaTrackInfo_Value(parent, "IP_TRACKNUMBER") - 1
  end
  local color = ext.custom_color(track)

  -- Build FX list
  local fx_list = {}
  for i = 0, fx_count - 1 do
    local _, fx_name = reaper.TrackFX_GetFXName(track, i)
    local enabled = reaper.TrackFX_GetEnabled(track, i)
    local _, preset = reaper.TrackFX_GetPreset(track, i)
    fx_list[#fx_list + 1] = {
      index = i,
      name = fx_name,
      enabled = enabled,
      preset = preset or "",
    }
  end

  return {
    index = idx,
    name = name,
    volume = to_db(vol),
    volumeRaw = vol,
    pan = pan,
    mute = mute ~= 0,
    solo = solo ~= 0,
    recordArm = reaper.GetMediaTrackInfo_Value(track, "I_RECARM") ~= 0,
    phase = reaper.GetMediaTrackInfo_Value(track, "B_PHASE") ~= 0,
    inputChannel = math.floor(reaper.GetMediaTrackInfo_Value(track, "I_RECINPUT")),
    fxCount = fx_count,
    receiveCount = reaper.GetTrackNumSends(track, -1),
    sendCount = reaper.GetTrackNumSends(track, 0),
    depth = depth,
    parentIndex = parent_idx,
    color = color,
    fxList = fx_list,
  }
end

function handlers.set_track_property(params)
  local idx = params.trackIndex
  local prop = params.property
  local value = params.value
  if not idx or not prop or not value then
    return nil, "trackIndex, property, and value required"
  end

  local track = reaper.GetTrack(0, idx)
  if not track then return nil, "Track " .. idx .. " not found" end

  reaper.Undo_BeginBlock()

  if prop == "volume" then
    reaper.SetMediaTrackInfo_Value(track, "D_VOL", from_db(value))
  elseif prop == "pan" then
    reaper.SetMediaTrackInfo_Value(track, "D_PAN", value)
  elseif prop == "mute" then
    reaper.SetMediaTrackInfo_Value(track, "B_MUTE", value)
  elseif prop == "solo" then
    reaper.SetMediaTrackInfo_Value(track, "I_SOLO", value)
  elseif prop == "recordArm" then
    reaper.SetMediaTrackInfo_Value(track, "I_RECARM", value)
  elseif prop == "phase" then
    reaper.SetMediaTrackInfo_Value(track, "B_PHASE", value)
  elseif prop == "input" then
    reaper.SetMediaTrackInfo_Value(track, "I_RECINPUT", value)
  elseif prop == "playOffsetMs" then
    -- Track playback offset (REAPER 6.0+): D_PLAY_OFFSET is in seconds unless
    -- flag &2 says samples; &1 bypasses it. Clear both so the value applies.
    reaper.SetMediaTrackInfo_Value(track, "D_PLAY_OFFSET", value / 1000)
    local flag = reaper.GetMediaTrackInfo_Value(track, "I_PLAY_OFFSET_FLAG")
    reaper.SetMediaTrackInfo_Value(track, "I_PLAY_OFFSET_FLAG", flag & ~3)
  else
    reaper.Undo_EndBlock("MCP: Set track property", -1)
    return nil, "Unknown property: " .. tostring(prop)
  end

  reaper.Undo_EndBlock("MCP: Set track " .. prop, -1)
  return { success = true, trackIndex = idx, property = prop, value = value }
end

function handlers.add_fx(params)
  local idx = params.trackIndex
  local fx_name = params.fxName
  if not idx or not fx_name then
    return nil, "trackIndex and fxName required"
  end

  local track = reaper.GetTrack(0, idx)
  if not track then return nil, "Track " .. idx .. " not found" end

  -- TrackFX_AddByName's last argument is `instantiate`, not a slot: -1 appends, 0 only
  -- looks up an existing instance (so a new FX is "not found"), -1000 - n inserts at slot n.
  local instantiate = -1
  if params.position ~= nil and params.position >= 0 then
    instantiate = -1000 - math.floor(params.position)
  end

  -- ReaPack installs the JSFX under Effects/reaper-mcp/Meters/ (see ensure_jsfx_on_track)
  local jsfx_base = fx_name:match("^[%w%s]*:?%s*reaper%-mcp/([%w_]+)$")
  if jsfx_base and file_exists(reaper.GetResourcePath() .. "/Effects/reaper-mcp/Meters/" .. jsfx_base .. ".jsfx") then
    fx_name = fx_name:gsub("reaper%-mcp/", "reaper-mcp/Meters/", 1)
  end

  reaper.Undo_BeginBlock()
  local fx_idx = reaper.TrackFX_AddByName(track, fx_name, false, instantiate)
  if fx_idx < 0 then
    reaper.Undo_EndBlock("MCP: Add FX (failed)", -1)
    return nil, "FX not found: " .. fx_name
  end

  local _, actual_name = reaper.TrackFX_GetFXName(track, fx_idx)
  reaper.Undo_EndBlock("MCP: Add FX '" .. (actual_name or fx_name) .. "' to track " .. idx, -1)
  return {
    fxIndex = fx_idx,
    fxName = actual_name,
    trackIndex = idx,
  }
end

function handlers.remove_fx(params)
  local idx = params.trackIndex
  local fx_idx = params.fxIndex
  if not idx or not fx_idx then
    return nil, "trackIndex and fxIndex required"
  end

  local track = reaper.GetTrack(0, idx)
  if not track then return nil, "Track " .. idx .. " not found" end

  reaper.Undo_BeginBlock()
  local ok = reaper.TrackFX_Delete(track, fx_idx)
  if not ok then
    reaper.Undo_EndBlock("MCP: Remove FX (failed)", -1)
    return nil, "Failed to remove FX " .. fx_idx .. " from track " .. idx
  end

  reaper.Undo_EndBlock("MCP: Remove FX " .. fx_idx .. " from track " .. idx, -1)
  return { success = true, trackIndex = idx, fxIndex = fx_idx }
end

function handlers.get_fx_parameters(params)
  local idx = params.trackIndex
  local fx_idx = params.fxIndex
  if not idx or not fx_idx then
    return nil, "trackIndex and fxIndex required"
  end

  local track = reaper.GetTrack(0, idx)
  if not track then return nil, "Track " .. idx .. " not found" end

  local param_count = reaper.TrackFX_GetNumParams(track, fx_idx)

  -- Get FX name for context
  local _, fx_name = reaper.TrackFX_GetFXName(track, fx_idx)

  -- Optional filters
  local name_pattern = params.namePattern
  if name_pattern then name_pattern = name_pattern:lower() end
  local changed_only = params.changedOnly

  -- Every word in any place, for a pattern that is not in a name as it stands ("Compressor mode" for
  -- "Vintage Compressor Bank 0 mode"). A number is a whole one: 1 is not in "Band 10".
  local words
  if name_pattern then
    local literal = false
    for p = 0, param_count - 1 do
      local _, pname = reaper.TrackFX_GetParamName(track, fx_idx, p)
      if pname:lower():find(name_pattern, 1, true) then literal = true; break end
    end
    if not literal then
      words = {}
      for w in name_pattern:gmatch("%S+") do words[#words + 1] = w end
    end
  end
  local function named(pname)
    if not words then return pname:lower():find(name_pattern, 1, true) ~= nil end
    for _, w in ipairs(words) do
      local number = w:match("^%d+$")
      if not pname:lower():find(number and "%f[%d]" .. w .. "%f[%D]" or w, 1, not number) then return false end
    end
    return #words > 0
  end
  local inactive = changed_only and ext.inactive(track, fx_idx, param_count)

  -- Collect matching params
  local matched = {}
  local wanted -- only these indices (the server reads writes back with it)
  if type(params.paramIndices) == "string" then
    wanted = {}
    for i in params.paramIndices:gmatch("%d+") do wanted[tonumber(i)] = true end
  end
  for p = 0, param_count - 1 do
    local _, pname = reaper.TrackFX_GetParamName(track, fx_idx, p)
    local val, min_val, max_val = reaper.TrackFX_GetParam(track, fx_idx, p)
    local _, formatted = reaper.TrackFX_GetFormattedParamValue(track, fx_idx, p)

    local include = not wanted or wanted[p] == true

    -- Name filter: case-insensitive substring, else every word
    if include and name_pattern and not named(pname) then
      include = false
    end

    -- Changed-only filter
    if include and changed_only then
      include = is_param_non_default(val, min_val, max_val, formatted or "") and not inactive(pname, p)
    end

    if include then
      matched[#matched + 1] = {
        index = p,
        name = pname,
        value = val,
        formattedValue = formatted or "",
        minValue = min_val,
        maxValue = max_val,
      }
    end
  end

  -- Pagination (applied after filtering)
  local req_offset = params.offset or 0
  local total_matched = #matched
  local start_idx = math.min(req_offset + 1, total_matched + 1)
  local end_idx = total_matched
  if params.limit then
    end_idx = math.min(start_idx + params.limit - 1, total_matched)
  end

  local result_params = {}
  for i = start_idx, end_idx do
    result_params[#result_params + 1] = matched[i]
    if params.includeOptions then
      local m = matched[i]
      m.options = ext.param_options(track, fx_idx, m.index, m.minValue, m.maxValue)
    end
  end

  return {
    trackIndex = idx,
    fxIndex = fx_idx,
    fxName = fx_name or "",
    parameterCount = param_count,
    matchedCount = total_matched,
    returned = #result_params,
    offset = req_offset,
    hasMore = end_idx < total_matched,
    parameters = result_params,
  }
end

-- ReaEQ names a parameter after its band's type ("Freq-Low Shelf", "Gain-Band 2", "BW-High Pass 5"), so the
-- number patterns of analyze_eq_bands miss the shelves and passes. Returns nil when the parameters are not
-- named this way, else the enabled bands and the indices of all band parameters.
ext.reaeq_bands = function(track, fx_idx, all_params, param_count)
  local FIELDS = { Freq = "frequency", Gain = "gain", BW = "q" }
  local all, by_label, band_params = {}, {}, {}
  for p = 0, param_count - 1 do
    local kind, label = all_params[p].name:match("^(%a+)%-(.+)$")
    local field = kind and FIELDS[kind]
    if field then
      local b = by_label[label]
      if not b then
        b = {
          bandIndex = #all, enabled = true, shape = label:gsub("%s+%d+$", ""),
          frequency = "?", gain = "?", q = "?", paramIndices = {},
        }
        by_label[label] = b
        all[#all + 1] = b
      end
      b[field] = all_params[p].formattedValue .. (field == "q" and " oct (bandwidth)" or "")
      b.paramIndices[#b.paramIndices + 1] = p
      band_params[p] = true
    end
  end
  if #all == 0 then return nil end
  for _, b in ipairs(all) do -- ReaEQ gives every band all three
    if #b.paramIndices ~= 3 then return nil end
  end
  local bands = {}
  for _, b in ipairs(all) do
    local ok, on = reaper.TrackFX_GetNamedConfigParm(track, fx_idx, "BANDENABLED" .. b.bandIndex)
    if not (ok and on == "0") then bands[#bands + 1] = b end
  end
  return bands, band_params
end

function handlers.analyze_fx(params)
  local idx = params.trackIndex
  local fx_idx = params.fxIndex
  if not idx or not fx_idx then
    return nil, "trackIndex and fxIndex required"
  end

  local track = reaper.GetTrack(0, idx)
  if not track then return nil, "Track " .. idx .. " not found" end

  local param_count = reaper.TrackFX_GetNumParams(track, fx_idx)
  if param_count == 0 then return nil, "FX " .. fx_idx .. " not found or has no parameters" end

  local _, fx_name = reaper.TrackFX_GetFXName(track, fx_idx)
  local _, preset_name = reaper.TrackFX_GetPreset(track, fx_idx)

  -- Detect plugin type from name
  local fx_lower = (fx_name or ""):lower()
  local plugin_type = "generic"
  if fx_lower:find("eq") or fx_lower:find("pro%-q") or fx_lower:find("equaliz") then
    plugin_type = "eq"
  elseif fx_lower:find("comp") or fx_lower:find("pro%-c") or fx_lower:find("1176")
         or fx_lower:find("la%-2a") or fx_lower:find("limiter") or fx_lower:find("pro%-l") then
    plugin_type = "compressor"
  end

  -- Read all params once
  local all_params = {}
  for p = 0, param_count - 1 do
    local _, pname = reaper.TrackFX_GetParamName(track, fx_idx, p)
    local val, min_val, max_val = reaper.TrackFX_GetParam(track, fx_idx, p)
    local _, formatted = reaper.TrackFX_GetFormattedParamValue(track, fx_idx, p)
    all_params[p] = {
      index = p,
      name = pname or "",
      value = val,
      formattedValue = formatted or "",
      minValue = min_val,
      maxValue = max_val,
    }
  end

  local notable = {}
  local eq_bands = nil
  local comp_settings = nil
  local switched_off = nil

  if plugin_type == "eq" then
    local band_params
    eq_bands, band_params = ext.reaeq_bands(track, fx_idx, all_params, param_count)
    if not eq_bands then eq_bands, band_params = analyze_eq_bands(all_params, param_count), {} end
    -- Notable params = non-band params that are non-default
    for p = 0, param_count - 1 do
      local par = all_params[p]
      local name_lower = par.name:lower()
      if not band_params[p] and not name_lower:find("band") and not name_lower:match("^%d+ ")
         and is_param_non_default(par.value, par.minValue, par.maxValue, par.formattedValue) then
        notable[#notable + 1] = {
          index = par.index, name = par.name,
          value = par.value, formattedValue = par.formattedValue,
        }
      end
    end
  elseif plugin_type == "compressor" then
    comp_settings = analyze_compressor(all_params, param_count)
    -- Notable = all non-default, non-core-compressor params
    local core_names = {}
    if comp_settings then
      for _, v in pairs(comp_settings) do
        if v and v.index then core_names[v.index] = true end
      end
    end
    for p = 0, param_count - 1 do
      local par = all_params[p]
      if not core_names[p]
         and is_param_non_default(par.value, par.minValue, par.maxValue, par.formattedValue) then
        notable[#notable + 1] = {
          index = par.index, name = par.name,
          value = par.value, formattedValue = par.formattedValue,
        }
      end
    end
  else
    -- Generic: return all non-default params, without those behind a switched-off module or band
    local inactive
    inactive, switched_off = ext.inactive(track, fx_idx, param_count)
    for p = 0, param_count - 1 do
      local par = all_params[p]
      if is_param_non_default(par.value, par.minValue, par.maxValue, par.formattedValue) and not inactive(par.name, p) then
        notable[#notable + 1] = {
          index = par.index, name = par.name,
          value = par.value, formattedValue = par.formattedValue,
        }
      end
    end
  end

  return {
    trackIndex = idx,
    fxIndex = fx_idx,
    fxName = fx_name or "",
    presetName = preset_name or "",
    parameterCount = param_count,
    notableParamCount = #notable,
    pluginType = plugin_type,
    eqBands = eq_bands,
    compressorSettings = comp_settings,
    notableParams = notable,
    switchedOff = switched_off and #switched_off > 0 and switched_off or nil,
  }
end

function handlers.set_fx_parameter(params)
  local idx = params.trackIndex
  local fx_idx = params.fxIndex
  if params.unresolved then return nil, params.unresolved end
  local param_idx = params.paramIndex
  local value = params.value
  if not idx or not fx_idx or not param_idx or not value then
    return nil, "trackIndex, fxIndex, paramIndex (or paramName), and value (or valueText) required"
  end

  local track = reaper.GetTrack(0, idx)
  if not track then return nil, "Track " .. idx .. " not found" end

  reaper.Undo_BeginBlock()
  local was = reaper.TrackFX_GetParam(track, fx_idx, param_idx)
  local ok = reaper.TrackFX_SetParam(track, fx_idx, param_idx, value)
  if not ok then
    reaper.Undo_EndBlock("MCP: Set FX parameter (failed)", -1)
    return nil, "Failed to set param " .. param_idx .. " on FX " .. fx_idx
  end

  ext.settle_fx({ { track = track, fxIndex = fx_idx, paramIndex = param_idx, was = was, asked = value } })
  reaper.Undo_EndBlock("MCP: Set FX parameter", -1)
  local now, formatted, unconfirmed = ext.read_fx_param(track, fx_idx, param_idx, was, value)
  return {
    success = true, trackIndex = idx, fxIndex = fx_idx, paramIndex = param_idx, asked = value,
    name = select(2, reaper.TrackFX_GetParamName(track, fx_idx, param_idx, "")),
    value = now, formatted = formatted, unconfirmed = unconfirmed,
  }
end

function handlers.read_track_meters(params)
  local idx = params.trackIndex
  if not idx then return nil, "trackIndex required" end

  local track = reaper.GetTrack(0, idx)
  if not track then return nil, "Track " .. idx .. " not found" end

  local peak_l = reaper.Track_GetPeakInfo(track, 0) -- channel 0 = left
  local peak_r = reaper.Track_GetPeakInfo(track, 1) -- channel 1 = right

  -- RMS is available via D_VOL peak hold with mode flags
  -- For simplicity, use peak values (RMS requires more complex metering)
  return {
    trackIndex = idx,
    peakL = to_db(peak_l),
    peakR = to_db(peak_r),
    rmsL = to_db(peak_l * 0.707), -- approximate RMS from peak
    rmsR = to_db(peak_r * 0.707),
  }
end

-- Forward declaration: defined further below (line ~1618). Declared here so the
-- earlier handlers.read_track_spectrum can capture it as an upvalue.
local ensure_jsfx_on_track

function handlers.read_track_spectrum(params)
  local idx = params.trackIndex
  if not idx then return nil, "trackIndex required" end

  local track = reaper.GetTrack(0, idx)
  if not track then return nil, "Track " .. idx .. " not found" end

  -- Find or auto-insert analyzer (uses MCP Meters container if available)
  local analyzer_idx, err = ensure_jsfx_on_track(track, MCP_ANALYZER_FX_NAME)
  if not analyzer_idx then
    return nil, err or "MCP Spectrum Analyzer JSFX not found. Run 'reaper-mcp setup' to install it."
  end

  -- Apply the requested FFT size to the analyzer's slider1 (snapped to the sizes
  -- the JSFX supports). JSFX params via TrackFX_(Get|Set)Param use RAW slider
  -- values, not normalized 0-1 (verified: get_fx_parameters reports FFT Size in
  -- its 512..8192 range, and SetParam clamps out-of-range values to the slider
  -- min). Guard with GetParam so repeated polls at the same size don't reset the
  -- FFT accumulator (the JSFX @slider zeroes its buffers only when the size changes).
  local fft_size = params.fftSize or 4096
  fft_size = fft_size <= 512 and 512
    or fft_size <= 1024 and 1024
    or fft_size <= 2048 and 2048
    or fft_size <= 4096 and 4096
    or 8192
  local current_fft = reaper.TrackFX_GetParam(track, analyzer_idx, 0)
  if math.abs(current_fft - fft_size) > 0.5 then
    reaper.TrackFX_SetParam(track, analyzer_idx, 0, fft_size)
  end

  -- Give this instance its own gmem block (master -1 -> slot 0), as read_track_lufs
  -- does; with one shared block every track's analyzer overwrote the others.
  local slot = idx + 1
  local current_slot = reaper.TrackFX_GetParam(track, analyzer_idx, 3)
  if math.abs(current_slot - slot) > 0.5 then
    reaper.TrackFX_SetParam(track, analyzer_idx, 3, slot)
  end

  -- Read spectrum data from gmem
  -- JSFX writes at base = slot * 4100: [base] = bin_count, [base+1] = peak_db,
  -- [base+2] = rms_db, [base+3..] = bins
  reaper.gmem_attach("MCPAnalyzer")
  local base = slot * 4100

  local bin_count = reaper.gmem_read(base)
  if bin_count <= 0 then
    return nil, "Spectrum analyzer not producing data yet. Ensure audio is playing."
  end

  local peak_db = reaper.gmem_read(base + 1)
  local rms_db = reaper.gmem_read(base + 2)
  local sr = reaper.GetSetProjectInfo(0, "PROJECT_SRATE", 0, false)

  local bins = {}
  for i = 0, bin_count - 1 do
    bins[#bins + 1] = reaper.gmem_read(base + 3 + i)
  end

  return {
    trackIndex = idx,
    fftSize = fft_size,
    sampleRate = sr,
    binCount = bin_count,
    frequencyResolution = sr / fft_size,
    peakDb = peak_db,
    rmsDb = rms_db,
    bins = bins,
  }
end

-- =============================================================================
-- Transport handlers
-- =============================================================================

function handlers.play(params)
  -- Action 1007 = Transport: Play
  reaper.Main_OnCommand(1007, 0)
  return { success = true }
end

function handlers.stop(params)
  -- Action 1016 = Transport: Stop
  reaper.Main_OnCommand(1016, 0)
  return { success = true }
end

function handlers.record(params)
  -- With no track armed REAPER opens a modal "Record Warning", which blocks the
  -- main thread and with it the bridge until a person closes it (seen in 7.40).
  local armed = false
  for i = 0, reaper.CountTracks(0) - 1 do
    if reaper.GetMediaTrackInfo_Value(reaper.GetTrack(0, i), "I_RECARM") ~= 0 then armed = true break end
  end
  if not armed then
    return nil, "No track is armed for recording (REAPER would open a dialog that blocks the bridge). Arm a track first with set_track_record or set_track_property recordArm"
  end
  -- Action 1013 = Transport: Record
  reaper.Main_OnCommand(1013, 0)
  return { success = true }
end

function handlers.get_transport_state(params)
  local play_state = reaper.GetPlayState() -- 0=stopped, 1=playing, 2=paused, 4=recording, 5=recording+playing
  local cursor_pos = reaper.GetCursorPosition()
  local play_pos = reaper.GetPlayPosition()
  local tempo = reaper.Master_GetTempo()
  local ts_num, ts_den = reaper.TimeMap_GetTimeSigAtTime(0, 0)

  local out = {
    playing = (play_state & 1) ~= 0,
    recording = (play_state & 4) ~= 0,
    paused = (play_state & 2) ~= 0,
    cursorPosition = cursor_pos,
    playPosition = play_pos,
    tempo = tempo,
    timeSignatureNumerator = ts_num,
    timeSignatureDenominator = ts_den,
  }
  return ext.navigator and ext.navigator.add_bars(reaper, out, { cursorBar = cursor_pos, playBar = play_pos }) or out
end

-- The phone's Navigator (apps/reaper-mcp-server/src/remote)
handlers._navigator_feed = function()
  if not ext.navigator then return nil, "mcp_navigator_lib.lua is missing: run reaper-mcp setup" end
  return ext.navigator.feed(reaper, ext.navigator.stamp(reaper), (select(2, reaper.EnumProjects(-1)) or ""):match("([^/\\]+)$") or "")
end

handlers._navigator_state = function()
  if not ext.navigator then return nil, "mcp_navigator_lib.lua is missing: run reaper-mcp setup" end
  return ext.navigator.state(reaper, ext.navigator.stamp(reaper))
end

handlers._navigator_transport = function(params)
  if not ext.navigator then return nil, "mcp_navigator_lib.lua is missing: run reaper-mcp setup" end
  return ext.navigator.transport(reaper, params, function() return ext.navigator.stamp(reaper) end)
end

-- The whole mix, through the analysis tools' render cache. Its length and changes (the song it rendered) are read
-- here, before anyone can switch to another project tab.
handlers._navigator_render = function(params)
  if not ext.navigator then return nil, "mcp_navigator_lib.lua is missing: run reaper-mcp setup" end
  local length = ext.navigator.length(reaper)
  if length <= 0 then return { length = 0, changes = ext.navigator.stamp(reaper) } end
  local out, err = ext.render.run("render_track", { trackIndex = -1, startTime = 0, endTime = length, commandId = params.commandId, feeders = false })
  if out then out.length, out.changes = length, ext.navigator.stamp(reaper) end
  return out, err
end

function handlers.set_cursor_position(params)
  local pos = params.position
  if not pos then return nil, "position required" end
  if pos < 0 then pos = 0 end
  reaper.SetEditCurPos(pos, true, false) -- moveview=true, seekplay=false
  return { success = true, position = pos }
end

-- =============================================================================
-- Phase 1: Mix agent handlers
-- =============================================================================

-- Helper: detect FX type prefix from name
local function fx_type_from_name(name)
  -- Instruments carry an "i" (VST3i:, VSTi:, AUi:, CLAPi:) but are the same plugin formats
  if name:match("^VST3i?:") then return "VST3"
  elseif name:match("^VSTi?:") then return "VST"
  elseif name:match("^JS:") then return "JS"
  elseif name:match("^AUi?:") then return "AU"
  elseif name:match("^CLAPi?:") then return "CLAP"
  else return "JS" end  -- default for bare JSFX names
end

-- Every installed FX as REAPER lists it in the FX browser ("VST3: Pro-Q 3 (FabFilter)"), via the native
-- EnumInstalledFX (REAPER 6.37+). nil when this REAPER is too old to enumerate.
-- Not reaper-fxfolders.ini: that file holds the FX browser's folder layout (paths, filters), not plugins.
local function enumerate_installed_fx()
  if type(reaper.EnumInstalledFX) ~= "function" then return nil end
  local list, i = {}, 0
  while true do
    local ok, name, ident = reaper.EnumInstalledFX(i)
    if not ok or type(name) ~= "string" or name == "" then break end
    -- JSFX libraries (.jsfx-inc) show up in the list but can't be loaded as effects
    if not (name:find("%.jsfx%-inc") or (ident and ident:find("%.jsfx%-inc"))) then
      list[#list + 1] = { name = name, type = fx_type_from_name(name), ident = ident or "" }
    end
    i = i + 1
  end
  return list
end

function handlers.list_available_fx(params)
  local category_filter = params.category
  local all = enumerate_installed_fx()
  if not all then
    return { fxList = {}, total = 0, source = "none",
             warning = "This REAPER cannot enumerate installed FX (EnumInstalledFX needs REAPER 6.37+)." }
  end
  local tags = ext.fxtags
  local categories = tags and tags.load(reaper.GetResourcePath()) or {}
  local every, fx_list = {}, {}
  for _, fx in ipairs(all) do
    local entry = { name = fx.name, type = fx.type, path = fx.ident,
                    categories = tags and categories[tags.key(fx.type, fx.ident) or ""] }
    every[#every + 1] = entry
    -- The filter is a plugin format ("VST3") or one of the FX browser's categories ("EQ")
    if not category_filter or fx.type:lower() == category_filter:lower()
      or (tags and tags.matches(entry.categories, category_filter)) then
      fx_list[#fx_list + 1] = entry
    end
  end
  local result = { fxList = fx_list, total = #fx_list, source = "reaper" }
  if #fx_list == 0 and category_filter and tags then
    local in_use = tags.in_use(every)
    if #in_use > 0 then
      result.warning = "No installed FX has the category or format '" .. category_filter
        .. "'. Categories here: " .. table.concat(in_use, ", ") .. "."
    end
  end
  return result
end

function handlers.search_fx(params)
  local query = params.query
  if not query or query == "" then
    return nil, "query required"
  end

  -- Get full list first (reuse list_available_fx logic)
  local all_result = handlers.list_available_fx({})
  local matches = {}
  local q_lower = query:lower()

  for _, fx in ipairs(all_result.fxList) do
    if fx.name:lower():find(q_lower, 1, true) then
      matches[#matches + 1] = fx
    end
  end

  return { query = query, matches = matches, total = #matches }
end

local PRESET_LIST_MAX = 256

function handlers.get_fx_preset_list(params)
  local track_idx = params.trackIndex
  local fx_idx = params.fxIndex
  if track_idx == nil or fx_idx == nil then
    return nil, "trackIndex and fxIndex required"
  end

  local track = reaper.GetTrack(0, track_idx)
  if not track then return nil, "Track " .. track_idx .. " not found" end

  local presets = {}

  -- Names are only readable by loading each preset, so the FX state is saved first and put back
  -- afterwards. Restoring the starting preset index alone is not enough: with no preset active
  -- it is -1, which loads REAPER's default preset instead of the previous settings.
  local current, total = reaper.TrackFX_GetPresetIndex(track, fx_idx)
  if total and total > PRESET_LIST_MAX then
    -- e.g. Kontakt's 2048 "Program N" slots: cycling them is slow, and each load can send
    -- program changes, so only report the current preset
    local _, current_preset = reaper.TrackFX_GetPreset(track, fx_idx)
    return {
      trackIndex = track_idx, fxIndex = fx_idx, total = total, truncated = true,
      currentPreset = current_preset,
      presets = {},
      note = "More than " .. PRESET_LIST_MAX .. " presets (usually generic program slots); not enumerated",
    }
  end
  if total and total > 0 then
    local chunk
    if reaper.TrackFX_GetNamedConfigParm then
      local ok, c = reaper.TrackFX_GetNamedConfigParm(track, fx_idx, "vst_chunk")
      if ok and c ~= "" then chunk = c end
    end
    local params = {}
    for p = 0, reaper.TrackFX_GetNumParams(track, fx_idx) - 1 do
      params[p] = reaper.TrackFX_GetParamNormalized(track, fx_idx, p)
    end

    -- Undo block keeps the intermediate preset loads out of the undo history
    reaper.Undo_BeginBlock()
    for i = 0, total - 1 do
      reaper.TrackFX_SetPresetByIndex(track, fx_idx, i)
      local _, preset_name = reaper.TrackFX_GetPreset(track, fx_idx)
      presets[#presets + 1] = { index = i, name = preset_name or ("Preset " .. i) }
    end
    if current and current >= 0 then reaper.TrackFX_SetPresetByIndex(track, fx_idx, current) end
    if chunk then reaper.TrackFX_SetNamedConfigParm(track, fx_idx, "vst_chunk", chunk) end
    -- Params too: JSFX have no vst_chunk, and a plugin may not apply the chunk to its params
    for p, v in pairs(params) do
      if reaper.TrackFX_GetParamNormalized(track, fx_idx, p) ~= v then
        reaper.TrackFX_SetParamNormalized(track, fx_idx, p, v)
      end
    end
    reaper.Undo_EndBlock("MCP: Get FX preset list", -1)
  else
    -- Plugin doesn't report preset count; return current preset only
    local _, current_preset = reaper.TrackFX_GetPreset(track, fx_idx)
    if current_preset and current_preset ~= "" then
      presets[#presets + 1] = { index = 0, name = current_preset }
    end
  end

  return { trackIndex = track_idx, fxIndex = fx_idx, presets = presets, total = #presets }
end

function handlers.set_fx_preset(params)
  local track_idx = params.trackIndex
  local fx_idx = params.fxIndex
  local preset_name = params.presetName
  if track_idx == nil or fx_idx == nil or not preset_name then
    return nil, "trackIndex, fxIndex, and presetName required"
  end

  local track = reaper.GetTrack(0, track_idx)
  if not track then return nil, "Track " .. track_idx .. " not found" end

  -- TrackFX_SetPreset returns true on success
  reaper.Undo_BeginBlock()
  local ok = reaper.TrackFX_SetPreset(track, fx_idx, preset_name)
  if not ok then
    reaper.Undo_EndBlock("MCP: Set FX preset (failed)", -1)
    return nil, "Preset not found: " .. preset_name
  end

  local _, applied = reaper.TrackFX_GetPreset(track, fx_idx)
  reaper.Undo_EndBlock("MCP: Set FX preset '" .. (applied or preset_name) .. "'", -1)
  return { success = true, trackIndex = track_idx, fxIndex = fx_idx, presetName = applied or preset_name }
end

-- =============================================================================
-- Snapshot handlers
-- =============================================================================

-- Where snapshots live is decided in mcp_snapshot_lib.lua, shared with the actions bound to keys

-- Base64 (standard alphabet). Used to store REAPER track state chunks inside the
-- snapshot JSON: chunks contain quotes, newlines and {GUID} braces that would
-- break json_encode and especially the fallback %b{} decoder. Base64's alphabet
-- (A-Za-z0-9+/=) is safe for both the encoder and either decoder.
local B64_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'
local B64_LOOKUP = {}
for _b = 1, #B64_CHARS do B64_LOOKUP[B64_CHARS:sub(_b, _b)] = _b - 1 end

local function base64_encode(data)
  if not data or data == "" then return "" end
  local out = {}
  local len = #data
  local i = 1
  while i <= len do
    local b1 = data:byte(i)
    local b2 = (i + 1 <= len) and data:byte(i + 1) or 0
    local b3 = (i + 2 <= len) and data:byte(i + 2) or 0
    local n = b1 * 65536 + b2 * 256 + b3
    local c1 = math.floor(n / 262144) % 64
    local c2 = math.floor(n / 4096) % 64
    local c3 = math.floor(n / 64) % 64
    local c4 = n % 64
    out[#out + 1] = B64_CHARS:sub(c1 + 1, c1 + 1)
    out[#out + 1] = B64_CHARS:sub(c2 + 1, c2 + 1)
    out[#out + 1] = (i + 1 <= len) and B64_CHARS:sub(c3 + 1, c3 + 1) or '='
    out[#out + 1] = (i + 2 <= len) and B64_CHARS:sub(c4 + 1, c4 + 1) or '='
    i = i + 3
  end
  return table.concat(out)
end

local function base64_decode(data)
  if not data or data == "" then return "" end
  data = data:gsub('[^A-Za-z0-9+/]', '')  -- strip padding/whitespace/newlines
  local out = {}
  local len = #data
  local i = 1
  while i <= len do
    local c1 = B64_LOOKUP[data:sub(i, i)] or 0
    local c2 = B64_LOOKUP[data:sub(i + 1, i + 1)] or 0
    local c3 = B64_LOOKUP[data:sub(i + 2, i + 2)]
    local c4 = B64_LOOKUP[data:sub(i + 3, i + 3)]
    local n = c1 * 262144 + c2 * 4096 + (c3 or 0) * 64 + (c4 or 0)
    out[#out + 1] = string.char(math.floor(n / 65536) % 256)
    if c3 ~= nil then out[#out + 1] = string.char(math.floor(n / 256) % 256) end
    if c4 ~= nil then out[#out + 1] = string.char(n % 256) end
    i = i + 4
  end
  return table.concat(out)
end

-- Parse the trackIndices param, which under the fallback JSON parser arrives as a
-- raw "[...]" string and under CF_Json_Parse as a Lua table. Returns a list of
-- 0-based indices, or nil if not provided.
local function parse_track_indices(value)
  if value == nil then return nil end
  if type(value) == "table" then
    local out = {}
    for _, v in ipairs(value) do
      local n = tonumber(v)
      if n then out[#out + 1] = math.floor(n) end
    end
    return (#out > 0) and out or nil
  end
  if type(value) == "string" then
    local out = {}
    for n in value:gmatch("%-?%d+") do out[#out + 1] = tonumber(n) end
    return (#out > 0) and out or nil
  end
  return nil
end

local function capture_mixer_state(params)
  params = params or {}
  local include_fx_params = params.includeFxParams ~= false  -- default true
  local max_params = params.maxParamsPerFx or 500

  -- Optional scope: capture only these 0-based track indices (omit = all tracks).
  local scope = parse_track_indices(params.trackIndices)

  -- fullChunk: capture exact track state chunks (faithful plugin internal state,
  -- e.g. Helix Native snapshots) instead of parameter values. Defaults to true
  -- when scoped (the user wants an exact A/B of specific tracks), false otherwise
  -- (whole-project chunk snapshots would be very large).
  local full_chunk = params.fullChunk
  if full_chunk == nil then full_chunk = (scope ~= nil) end

  local state = { version = 2, tracks = {}, fullChunk = full_chunk and true or false }
  local count = reaper.CountTracks(0)

  -- Build the ordered list of track indices to capture; -1 is the master.
  local indices, with_master = {}, not scope
  if scope then
    state.scoped = true
    for _, idx in ipairs(scope) do
      if idx == -1 then with_master = true
      elseif idx >= 0 and idx < count then indices[#indices + 1] = idx end
    end
  else
    for i = 0, count - 1 do indices[#indices + 1] = i end
  end
  if with_master then table.insert(indices, 1, -1) end

  for _, i in ipairs(indices) do
    local track
    if i == -1 then track = reaper.GetMasterTrack(0) else track = reaper.GetTrack(0, i) end
    if track then
      local _, name = reaper.GetTrackName(track)
      local track_entry = {
        index = i,
        name = name,
        color = reaper.GetMediaTrackInfo_Value(track, "I_CUSTOMCOLOR"),
        volume = reaper.GetMediaTrackInfo_Value(track, "D_VOL"),
        pan = reaper.GetMediaTrackInfo_Value(track, "D_PAN"),
        mute = reaper.GetMediaTrackInfo_Value(track, "B_MUTE") ~= 0,
        solo = reaper.GetMediaTrackInfo_Value(track, "I_SOLO") ~= 0,
      }

      if full_chunk then
        -- Exact, complete track state: FX chain + each plugin's internal VST
        -- state (incl. Helix snapshot selection), routing, envelopes. Base64 so
        -- the chunk's quotes/newlines/{GUID} braces survive the JSON round-trip.
        local ok, chunk = reaper.GetTrackStateChunk(track, "", false)
        if ok and chunk and chunk ~= "" then
          track_entry.chunkB64 = base64_encode(chunk)
        end
      else
        -- Lightweight: FX bypass/offline + parameter values + send levels (the
        -- original, backward-compatible capture).
        local fx_count = reaper.TrackFX_GetCount(track)
        local fx_states = {}
        for j = 0, fx_count - 1 do
          local _, preset = reaper.TrackFX_GetPreset(track, j)
          local _, fx_name = reaper.TrackFX_GetFXName(track, j)
          local params_data = {}
          if include_fx_params then
            local param_count = reaper.TrackFX_GetNumParams(track, j)
            local limit = math.min(param_count, max_params)
            for p = 0, limit - 1 do
              params_data[p + 1] = reaper.TrackFX_GetParam(track, j, p)
            end
          end
          fx_states[j + 1] = {
            name = fx_name,
            enabled = reaper.TrackFX_GetEnabled(track, j),
            offline = reaper.TrackFX_GetOffline(track, j),
            preset = preset or "",
            params = params_data,
          }
        end

        local send_count = reaper.GetTrackNumSends(track, 0)
        local sends = {}
        for s = 0, send_count - 1 do
          local dest_track = reaper.GetTrackSendInfo_Value(track, 0, s, "P_DESTTRACK")
          local dest_idx = -1
          local dest_name = ""
          if dest_track then
            dest_idx = reaper.GetMediaTrackInfo_Value(dest_track, "IP_TRACKNUMBER") - 1
            local _, dname = reaper.GetTrackName(dest_track)
            dest_name = dname or ""
          end
          sends[s + 1] = {
            destTrackIndex = dest_idx,
            destTrackName = dest_name,
            volume = reaper.GetTrackSendInfo_Value(track, 0, s, "D_VOL"),
            pan = reaper.GetTrackSendInfo_Value(track, 0, s, "D_PAN"),
            muted = reaper.GetTrackSendInfo_Value(track, 0, s, "B_MUTE") ~= 0,
          }
        end

        track_entry.fx = fx_states
        track_entry.sends = sends
        track_entry.fxEnabled = (function()
          local arr = {}
          for j = 1, #fx_states do arr[j] = fx_states[j].enabled end
          return arr
        end)()
      end

      -- The master has a key of its own: earlier versions read `tracks` and leave it alone
      if i == -1 then state.master = track_entry
      else state.tracks[#state.tracks + 1] = track_entry end
    end
  end
  return state
end

function handlers.snapshot_save(params)
  local name = params.name
  if not name or name == "" then
    return nil, "name required"
  end

  local timestamp = os.time() * 1000
  local mixer_state = capture_mixer_state({
    includeFxParams = params.includeFxParams ~= false,
    maxParamsPerFx = params.maxParamsPerFx or 500,
    trackIndices = params.trackIndices,
    fullChunk = params.fullChunk,
  })
  -- Stretch markers of the audio items on the captured tracks, kept apart from the track chunk (REAPER
  -- refuses to apply a chunk on tracks whose items carry Melodyne take FX)
  local marker_items = 0
  if params.stretchMarkers == true then
    local captured = {}
    for _, t in ipairs(mixer_state.tracks) do captured[#captured + 1] = t.index end
    local entries, err = ext.mix.run("capture_stretch_markers", captured)
    if not entries then return nil, err end
    mixer_state.stretchMarkers = entries
    marker_items = #entries
  end
  -- Metadata first, mixerState last: a lister can read name/description/trackCount from the
  -- head of the file (mcp_snapshot_lib.lua's read_snapshot_meta reads only that prefix)
  local content = "{" .. table.concat({
    '"name":' .. json_encode(name),
    '"description":' .. json_encode(params.description or ""),
    '"timestamp":' .. json_encode(timestamp),
    '"trackCount":' .. #mixer_state.tracks,
    '"scoped":' .. tostring(mixer_state.scoped == true),
    '"fullChunk":' .. tostring(mixer_state.fullChunk == true),
    '"mixerState":' .. json_encode(mixer_state),
  }, ",") .. "}"

  local path, err = ext.snapshots.save_path(name)
  if not path then return nil, err end
  local ok = write_file(path, content)
  if not ok then
    return nil, "Failed to write snapshot file: " .. path
  end

  return {
    success = true,
    name = name,
    timestamp = timestamp,
    path = path,
    storageLocation = ext.snapshots.storage_location(),
    scoped = mixer_state.scoped == true,
    fullChunk = mixer_state.fullChunk == true,
    tracksCaptured = #mixer_state.tracks,
    masterCaptured = mixer_state.master ~= nil,
    stretchMarkerItems = params.stretchMarkers == true and marker_items or nil,
  }
end

function handlers.snapshot_restore(params)
  local name = params.name
  if not name or name == "" then
    return nil, "name required"
  end

  local path = ext.snapshots.find_snapshot(name)
  local content = path and read_file(path)
  if not content then
    return nil, "Snapshot not found: " .. name
  end

  -- The full parser: the basic one leaves a list inside a list as text, and the FX parameter
  -- values are one, so they were skipped without a word
  local ok, snapshot = pcall(plan_lib_ok and plan_lib.json_decode or json_decode, content)
  if not ok or type(snapshot) ~= "table" or not snapshot.mixerState then
    return nil, "Invalid snapshot file for: " .. name
  end

  local state = snapshot.mixerState
  local version = state.version or 1
  local restore_meta = params.restoreTrackMeta == true  -- default false
  local restore_sends = params.restoreSendLevels ~= false  -- default true
  local warnings = {}

  reaper.Undo_BeginBlock()

  local restored = 0

  -- Decode tracks array if the fallback JSON parser left it as a raw string
  local tracks = state.tracks
  if type(tracks) == "string" then
    tracks = json_decode_array(tracks)
  end

  local master = type(state.master) == "table" and state.master or nil -- not in files from earlier versions
  local master_restored = false

  if tracks then
    local entries = { master }
    for _, t in ipairs(tracks) do entries[#entries + 1] = t end
    for _, track_state in ipairs(entries) do
      local is_master = track_state == master
      local label = is_master and "Master" or "Track " .. tostring(track_state.index)
      local function done()
        if is_master then master_restored = true else restored = restored + 1 end
      end
      -- Decode nested arrays that may also be raw strings from fallback parser
      if type(track_state.fx) == "string" then
        track_state.fx = json_decode_array(track_state.fx)
      end
      if type(track_state.sends) == "string" then
        track_state.sends = json_decode_array(track_state.sends)
      end
      if type(track_state.fxEnabled) == "string" then
        track_state.fxEnabled = json_decode_array(track_state.fxEnabled)
      end

      local track
      if is_master then track = reaper.GetMasterTrack(0) else track = reaper.GetTrack(0, track_state.index) end
      if track then
        if track_state.chunkB64 then
          -- Exact restore: replace the entire track state from the saved chunk.
          -- This faithfully reproduces each plugin's internal state (incl. Helix
          -- Native snapshot selection) which parameter-value restore cannot. The
          -- chunk is this track's own state only, so children (e.g. guitars under
          -- a folder) are untouched.
          if reaper.SetTrackStateChunk(track, base64_decode(track_state.chunkB64), false) then
            -- The master's chunk does not hold its mute
            if is_master then reaper.SetMediaTrackInfo_Value(track, "B_MUTE", track_state.mute and 1 or 0) end
            done()
          else
            warnings[#warnings + 1] = label .. " '" .. tostring(track_state.name)
              .. "': REAPER refused the saved track state (SetTrackStateChunk failed), the track is unchanged"
              .. (state.stretchMarkers and params.restoreStretchMarkers ~= false and "; its stretch markers are restored separately" or
                  "; tracks with Melodyne (ARA) take FX can do this: save with stretchMarkers for their item edits")
          end
        else
        -- Basic mixer state (all versions)
        reaper.SetMediaTrackInfo_Value(track, "D_VOL", track_state.volume)
        reaper.SetMediaTrackInfo_Value(track, "D_PAN", track_state.pan)
        reaper.SetMediaTrackInfo_Value(track, "B_MUTE", track_state.mute and 1 or 0)
        reaper.SetMediaTrackInfo_Value(track, "I_SOLO", track_state.solo and 1 or 0)

        -- Track metadata (v2, opt-in)
        if restore_meta and version >= 2 then
          if track_state.name and not is_master then
            reaper.GetSetMediaTrackInfo_String(track, "P_NAME", track_state.name, true)
          end
          if track_state.color and track_state.color ~= 0 then
            reaper.SetMediaTrackInfo_Value(track, "I_CUSTOMCOLOR", track_state.color)
          end
        end

        -- FX state (v2: full params; v1: bypass only)
        if version >= 2 and track_state.fx then
          for j, fx_state in ipairs(track_state.fx) do
            local fx_idx = j - 1
            if fx_idx < reaper.TrackFX_GetCount(track) then
              -- Restore enabled/offline state
              reaper.TrackFX_SetEnabled(track, fx_idx, fx_state.enabled)
              if fx_state.offline ~= nil then
                reaper.TrackFX_SetOffline(track, fx_idx, fx_state.offline)
              end

              -- Restore FX parameters only if plugin name matches
              if fx_state.params and #fx_state.params > 0 then
                local _, current_name = reaper.TrackFX_GetFXName(track, fx_idx)
                if current_name == fx_state.name then
                  for p, val in ipairs(fx_state.params) do
                    reaper.TrackFX_SetParam(track, fx_idx, p - 1, val)
                  end
                else
                  warnings[#warnings + 1] = "Track " .. track_state.index .. " FX " .. fx_idx .. ": name mismatch ('" .. (current_name or "?") .. "' vs '" .. (fx_state.name or "?") .. "'), skipped params"
                end
              end
            end
          end
        elseif track_state.fxEnabled then
          -- Legacy v1: bypass state only
          for j, enabled in ipairs(track_state.fxEnabled) do
            local fx_idx = j - 1
            if fx_idx < reaper.TrackFX_GetCount(track) then
              reaper.TrackFX_SetEnabled(track, fx_idx, enabled)
            end
          end
        end

        -- Send levels (v2, default on)
        if version >= 2 and restore_sends and track_state.sends then
          local send_count = reaper.GetTrackNumSends(track, 0)
          for _, saved_send in ipairs(track_state.sends) do
            for s = 0, send_count - 1 do
              local dest = reaper.GetTrackSendInfo_Value(track, 0, s, "P_DESTTRACK")
              if dest then
                local dest_idx = reaper.GetMediaTrackInfo_Value(dest, "IP_TRACKNUMBER") - 1
                if dest_idx == saved_send.destTrackIndex then
                  reaper.SetTrackSendInfo_Value(track, 0, s, "D_VOL", saved_send.volume)
                  reaper.SetTrackSendInfo_Value(track, 0, s, "D_PAN", saved_send.pan)
                  reaper.SetTrackSendInfo_Value(track, 0, s, "B_MUTE", saved_send.muted and 1 or 0)
                  break
                end
              end
            end
          end
        end

        done()
        end
      end
    end
  end

  -- Stretch markers saved with the snapshot (snapshot_save stretchMarkers): put back after the tracks,
  -- also on tracks whose chunk could not be applied
  local marker_result
  if params.restoreStretchMarkers ~= false and state.stretchMarkers then
    local entries = state.stretchMarkers
    if type(entries) == "string" then entries = json_decode_array(entries) end
    if type(entries) == "table" then
      local res, err = ext.mix.run("restore_stretch_markers", entries)
      if res then
        marker_result = res
        if res.missing > 0 then
          warnings[#warnings + 1] = res.missing .. " saved item(s) no longer exist, their stretch markers were not restored"
        end
      else
        warnings[#warnings + 1] = "Stretch markers not restored: " .. tostring(err)
      end
    end
  end

  reaper.Undo_EndBlock("MCP: Restore snapshot '" .. name .. "'", -1)

  reaper.TrackList_AdjustWindows(false)
  reaper.UpdateArrange()

  local result = {
    success = true,
    name = name,
    timestamp = snapshot.timestamp,
    tracksRestored = restored,
    masterRestored = master_restored,
    version = version,
    stretchMarkers = marker_result,
  }
  if #warnings > 0 then result.warnings = warnings end
  return result
end

function handlers.snapshot_list(params)
  local snapshots = {}
  for _, path in ipairs(ext.snapshots.snapshot_files()) do
    local content = read_file(path)
    local snap = content and json_decode(content)
    if snap and snap.name then
      snapshots[#snapshots + 1] = {
        name = snap.name,
        description = snap.description or "",
        timestamp = snap.timestamp or 0,
      }
    end
  end

  -- Sort by timestamp descending (newest first)
  table.sort(snapshots, function(a, b) return a.timestamp > b.timestamp end)

  return { snapshots = snapshots, total = #snapshots, storageLocation = ext.snapshots.storage_location() }
end

function handlers.snapshot_delete(params)
  local name = params.name
  if not name or name == "" then
    return nil, "name required"
  end

  local path, locked = ext.snapshots.find_snapshot(name)
  if locked then return nil, "Not changed: " .. locked end
  local content = path and read_file(path)
  if not content then
    return nil, "Snapshot not found: " .. name
  end

  local ok, err = os.remove(path)
  if not ok then
    return nil, "Failed to delete snapshot: " .. (err or "unknown error")
  end

  return { name = name, deleted = true }
end

-- Rename a snapshot and/or change its description; the mixer state is kept. A new name that saves to
-- another snapshot's file is refused (pass the same name to change only the description).
function handlers.snapshot_edit(params)
  local name = params.name
  if not name or name == "" then
    return nil, "name required"
  end
  local new_name = params.newName
  if new_name ~= nil then
    new_name = tostring(new_name):match("^%s*(.-)%s*$")
    if new_name == "" then return nil, "newName must not be empty" end
  else
    new_name = name
  end

  local path, locked = ext.snapshots.find_snapshot(name)
  if locked then return nil, "Not changed: " .. locked end
  local content = path and read_file(path)
  if not content then
    return nil, "Snapshot not found: " .. name
  end
  -- The mixer state is copied as written: the bridge's fallback decoder is flat, so it is never re-encoded.
  -- A JSON string can't hold a bare `"mixerState":` (its quotes would be escaped), so the first one is the key.
  local snapshot = json_decode(content)
  local key_end = select(2, content:find('"mixerState"%s*:%s*'))
  local raw_state
  if key_end and content:sub(key_end + 1, key_end + 1) == "{" then
    local depth, in_str, i = 0, false, key_end + 1
    while i <= #content do
      local c = content:sub(i, i)
      if in_str then
        if c == "\\" then i = i + 1 elseif c == '"' then in_str = false end
      elseif c == '"' then in_str = true
      elseif c == "{" or c == "[" then depth = depth + 1
      elseif c == "}" or c == "]" then
        depth = depth - 1
        if depth == 0 then raw_state = content:sub(key_end + 1, i); break end
      end
      i = i + 1
    end
  end
  if not snapshot or not raw_state then
    return nil, "Invalid snapshot file for: " .. name
  end
  local new_path = ext.snapshots.renamed_path(path, new_name)
  -- A case-only rename is the same file on macOS and Windows: never remove it after writing
  local same_file = new_path:lower() == path:lower()
  if not same_file and ext.snapshots.find_snapshot(new_name) then
    return nil, "A snapshot already saves to that name's file: " .. new_name
  end

  local description = params.description
  if description == nil then description = snapshot.description or "" end
  local ok, state = pcall(plan_lib_ok and plan_lib.json_decode or json_decode, raw_state)
  if not ok or type(state) ~= "table" then state = {} end
  local edited = "{" .. table.concat({
    '"name":' .. json_encode(new_name),
    '"description":' .. json_encode(tostring(description)),
    '"timestamp":' .. json_encode(snapshot.timestamp or os.time() * 1000),
    '"trackCount":' .. (type(state.tracks) == "table" and #state.tracks or tonumber(snapshot.trackCount) or 0),
    '"scoped":' .. tostring(state.scoped == true or snapshot.scoped == true),
    '"fullChunk":' .. tostring(state.fullChunk == true or snapshot.fullChunk == true),
    '"mixerState":' .. raw_state,
  }, ",") .. "}"
  if not write_file(new_path, edited) then
    return nil, "Failed to write snapshot file: " .. new_path
  end
  if not same_file then os.remove(path) end
  -- The next/prev actions continue from the current snapshot by name
  if new_name ~= name and reaper.GetExtState("MCP_Snapshots", "current_name") == name then
    reaper.SetExtState("MCP_Snapshots", "current_name", new_name, false)
  end
  return { name = new_name, previousName = name, description = tostring(description), path = new_path }
end

if ext.snapshots.load_error then
  snaps_lib_ok = false -- no Snapshots view either
  for _, op in ipairs({ "save", "restore", "list", "delete", "edit" }) do
    handlers["snapshot_" .. op] = function()
      return nil, "mcp_snapshot_lib.lua is not installed next to mcp_bridge.lua — run `reaper-mcp setup` and restart the bridge (" .. ext.snapshots.load_error .. ")"
    end
  end
end

-- =============================================================================
-- Routing handler
-- =============================================================================

function handlers.get_track_routing(params)
  local track_idx = params.trackIndex
  if track_idx == nil then
    return nil, "trackIndex required"
  end

  local track = reaper.GetTrack(0, track_idx)
  if not track then return nil, "Track " .. track_idx .. " not found" end

  -- Sends (category 0)
  local send_count = reaper.GetTrackNumSends(track, 0)
  local sends = {}
  for i = 0, send_count - 1 do
    local dest_track = reaper.GetTrackSendInfo_Value(track, 0, i, "P_DESTTRACK")
    local dest_idx = -1
    local dest_name = ""
    if dest_track then
      dest_idx = reaper.GetMediaTrackInfo_Value(dest_track, "IP_TRACKNUMBER") - 1
      local _, dname = reaper.GetTrackName(dest_track)
      dest_name = dname or ""
    end
    local send_vol = reaper.GetTrackSendInfo_Value(track, 0, i, "D_VOL")
    local send_pan = reaper.GetTrackSendInfo_Value(track, 0, i, "D_PAN")
    local send_mute = reaper.GetTrackSendInfo_Value(track, 0, i, "B_MUTE")
    sends[#sends + 1] = {
      destTrackIndex = dest_idx,
      destTrackName = dest_name,
      volume = to_db(send_vol),
      pan = send_pan,
      muted = send_mute ~= 0,
    }
  end

  -- Receives (category -1)
  local recv_count = reaper.GetTrackNumSends(track, -1)
  local receives = {}
  for i = 0, recv_count - 1 do
    local src_track = reaper.GetTrackSendInfo_Value(track, -1, i, "P_SRCTRACK")
    local src_idx = -1
    local src_name = ""
    if src_track then
      src_idx = reaper.GetMediaTrackInfo_Value(src_track, "IP_TRACKNUMBER") - 1
      local _, sname = reaper.GetTrackName(src_track)
      src_name = sname or ""
    end
    local recv_vol = reaper.GetTrackSendInfo_Value(track, -1, i, "D_VOL")
    local recv_pan = reaper.GetTrackSendInfo_Value(track, -1, i, "D_PAN")
    local recv_mute = reaper.GetTrackSendInfo_Value(track, -1, i, "B_MUTE")
    receives[#receives + 1] = {
      srcTrackIndex = src_idx,
      srcTrackName = src_name,
      volume = to_db(recv_vol),
      pan = recv_pan,
      muted = recv_mute ~= 0,
    }
  end

  local parent = reaper.GetParentTrack(track)
  local parent_idx = -1
  if parent then
    parent_idx = reaper.GetMediaTrackInfo_Value(parent, "IP_TRACKNUMBER") - 1
  end

  local folder_depth = reaper.GetMediaTrackInfo_Value(track, "I_FOLDERDEPTH")

  return {
    trackIndex = track_idx,
    sends = sends,
    receives = receives,
    parentTrackIndex = parent_idx,
    isFolder = folder_depth > 0,
    folderDepth = folder_depth,
  }
end

-- =============================================================================
-- Phase 4: Custom JSFX analyzer handlers
-- =============================================================================

local MCP_LUFS_METER_FX_NAME        = "reaper-mcp/mcp_lufs_meter"
local MCP_CORRELATION_METER_FX_NAME = "reaper-mcp/mcp_correlation_meter"
local MCP_CREST_FACTOR_FX_NAME      = "reaper-mcp/mcp_crest_factor"
local MCP_MIDI_EMITTER_FX_NAME      = "reaper-mcp/mcp_midi_emitter"
-- Lua pattern matching the JSFX `desc:` line — that's what TrackFX_GetFXName
-- returns, not the on-disk path. Every MCP JSFX starts its desc with "MCP ".
-- (The outer container is renamed to "MCP Meters", but this prefix is only used
-- to identify the JSFX *inside* a container, so collisions are not possible.)
local MCP_FX_PREFIX                 = "MCP "

-- Per-track cache of MCP container FX index to avoid rescanning on every read.
-- Keyed by track pointer (userdata), value is container FX index or false (no container).
-- Invalidated when the FX chain changes (checked via TrackFX_GetCount).
local container_cache = {}

-- Find or create the MCP Meters container on a track.
-- Uses REAPER 7.06+ container_item.X API. Returns container FX index, or nil
-- if containers are not supported (REAPER < 7.06).
local function find_or_create_mcp_container(track)
  -- Check cache first
  local cache_entry = container_cache[tostring(track)]
  if cache_entry then
    local cached_idx, cached_fx_count = cache_entry[1], cache_entry[2]
    local current_fx_count = reaper.TrackFX_GetCount(track)
    if current_fx_count == cached_fx_count then
      if cached_idx == false then return nil end  -- cached negative result
      return cached_idx
    end
    -- FX count changed — invalidate cache
    container_cache[tostring(track)] = nil
  end

  local fx_count = reaper.TrackFX_GetCount(track)

  -- Search for existing container that holds MCP JSFX
  for i = 0, fx_count - 1 do
    local _, name = reaper.TrackFX_GetFXName(track, i)
    if name and (name:find("Container") or name:find("MCP Meters")) then
      local ok, count_str = reaper.TrackFX_GetNamedConfigParm(track, i, "container_count")
      if ok then
        local count = tonumber(count_str) or 0
        for j = 0, count - 1 do
          local _, addr_str = reaper.TrackFX_GetNamedConfigParm(track, i, "container_item." .. j)
          local addr = tonumber(addr_str)
          if addr then
            local _, fx_name = reaper.TrackFX_GetFXName(track, addr)
            if fx_name and fx_name:find(MCP_FX_PREFIX) then
              -- Found our container — cache and return
              container_cache[tostring(track)] = { i, fx_count }
              return i
            end
          end
        end
      end
    end
  end

  -- No existing MCP container — create one at end of chain
  local idx = reaper.TrackFX_AddByName(track, "Container", false, -1)
  if idx < 0 then
    -- Container FX not available (REAPER < 7)
    container_cache[tostring(track)] = { false, fx_count }
    return nil
  end

  -- Name the container "MCP Meters" for easy identification
  reaper.TrackFX_SetNamedConfigParm(track, idx, "renamed_name", "MCP Meters")

  -- Verify container API works (confirms REAPER 7.06+)
  local ok = reaper.TrackFX_GetNamedConfigParm(track, idx, "container_count")
  if not ok then
    -- API not available — remove the container and fall back
    reaper.TrackFX_Delete(track, idx)
    container_cache[tostring(track)] = { false, fx_count }
    return nil
  end

  -- Cache the new container (fx_count + 1 because we just added the container)
  container_cache[tostring(track)] = { idx, reaper.TrackFX_GetCount(track) }
  return idx
end

-- remove_mcp_meters: delete the "MCP Meters" container and any loose MCP meter
-- JSFX that the metering reads inserted. Leaves the MIDI emitter alone.
-- params.trackIndices: list of track indices (-1 = master)
function handlers.remove_mcp_meters(params)
  local indices = params.trackIndices
  -- Without CF_Json_Parse the command parser hands arrays over as a JSON string
  if type(indices) == "string" then
    local list = {}
    for n in indices:gmatch("%-?%d+") do list[#list + 1] = tonumber(n) end
    indices = list
  end
  if type(indices) ~= "table" or #indices == 0 then
    return nil, "trackIndices required"
  end
  local removed = {}
  reaper.Undo_BeginBlock()
  for _, idx in ipairs(indices) do
    local track = reaper.GetTrack(0, idx)
    local count = 0
    if track then
      for i = reaper.TrackFX_GetCount(track) - 1, 0, -1 do
        local _, name = reaper.TrackFX_GetFXName(track, i)
        local is_meter = name and (name == "MCP Meters"
          or (name:find(MCP_FX_PREFIX, 1, true) and not name:find("MIDI Emitter", 1, true)))
        if is_meter then
          reaper.TrackFX_Delete(track, i)
          count = count + 1
        end
      end
      container_cache[tostring(track)] = nil
    end
    removed[#removed + 1] = { trackIndex = idx, removed = count, found = track ~= nil }
  end
  reaper.Undo_EndBlock("MCP: Remove meters", -1)
  return { tracks = removed }
end

-- Helper: find or auto-insert a named JSFX on a track.
-- Tries to place inside an "MCP Meters" FX Container (REAPER 7.06+).
-- Falls back to direct insertion on older REAPER versions.
-- Returns the FX index (possibly container-addressed) on success, or nil + error.
function ensure_jsfx_on_track(track, fx_name)
  -- The JSFX live in Effects/reaper-mcp/ when `reaper-mcp setup` installed them and in
  -- Effects/reaper-mcp/Meters/ when ReaPack did (it adds the package's category as a folder). ReaPack's copy wins:
  -- it is the one that gets updates, while setup's older copy may still sit in the plain folder.
  local logical_name = fx_name
  local base = fx_name:match("^reaper%-mcp/(.+)$")
  if base and file_exists(reaper.GetResourcePath() .. "/Effects/reaper-mcp/Meters/" .. base .. ".jsfx") then
    fx_name = "reaper-mcp/Meters/" .. base
  end
  -- REAPER names a JSFX "JS: <desc> [<path>]" but leaves the path out for some
  -- (seen live: the MIDI emitter is just "JS: MCP MIDI Emitter"), so match either.
  local desc = ({
    ["reaper-mcp/mcp_analyzer"] = "JS: MCP Spectrum Analyzer",
    ["reaper-mcp/mcp_lufs_meter"] = "JS: MCP LUFS Meter",
    ["reaper-mcp/mcp_correlation_meter"] = "JS: MCP Correlation Meter",
    ["reaper-mcp/mcp_crest_factor"] = "JS: MCP Crest Factor Meter",
    ["reaper-mcp/mcp_midi_emitter"] = "JS: MCP MIDI Emitter",
  })[logical_name]
  local function is_it(name)
    return name and (name:find(fx_name, 1, true) or (desc and name:find(desc, 1, true) == 1))
  end

  -- Try container approach first (REAPER 7.06+)
  local container_idx = find_or_create_mcp_container(track)
  if container_idx then
    -- Seen live (REAPER 7.40): a container added as a track's only FX comes up
    -- bypassed, so the meters inside never see audio and read zeros. It only
    -- holds pass-through meters, so it is safe to keep it enabled.
    if not reaper.TrackFX_GetEnabled(track, container_idx) then
      reaper.TrackFX_SetEnabled(track, container_idx, true)
    end
    local ok, count_str = reaper.TrackFX_GetNamedConfigParm(track, container_idx, "container_count")
    local count = tonumber(count_str) or 0

    local function find_in_container()
      local _, n_str = reaper.TrackFX_GetNamedConfigParm(track, container_idx, "container_count")
      for i = 0, (tonumber(n_str) or 0) - 1 do
        local _, addr_str = reaper.TrackFX_GetNamedConfigParm(track, container_idx, "container_item." .. i)
        local addr = tonumber(addr_str)
        if addr then
          local _, name = reaper.TrackFX_GetFXName(track, addr)
          if is_it(name) then return addr end
        end
      end
    end

    local found = find_in_container()
    if found then return found end

    -- Not found — insert inside container
    -- Use legacy addressing: 0x2000000 + (1-based slot) * (top_chain_count + 1) + (1-based container pos)
    local top_count = reaper.TrackFX_GetCount(track)
    local slot = count + 1  -- 1-based, next empty slot
    local container_pos = container_idx + 1  -- 1-based
    local insert_addr = 0x2000000 + slot * (top_count + 1) + container_pos
    if reaper.TrackFX_AddByName(track, fx_name, false, insert_addr) >= 0 then
      -- Invalidate cache since FX count changed
      container_cache[tostring(track)] = nil
      -- Look the new meter up by name: the index TrackFX_AddByName returns for a
      -- container insert is not its address. Callers set slider params on the
      -- returned index, and the wrong index wrote them into the track's first FX
      -- (seen live: Pro-Q 4 band 1 gain pushed to +30 dB).
      found = find_in_container()
      if found then return found end
      return nil, "Internal error: " .. fx_name .. " was inserted but could not be found in the MCP Meters container"
    end
    -- Container insertion failed — fall through to direct
  end

  -- Fallback: direct insertion (REAPER < 7.06 or container failed)
  local fx_count = reaper.TrackFX_GetCount(track)
  for i = 0, fx_count - 1 do
    local _, name = reaper.TrackFX_GetFXName(track, i)
    if is_it(name) then
      return i
    end
  end
  local idx = reaper.TrackFX_AddByName(track, fx_name, false, -1)
  if idx < 0 then
    return nil, fx_name .. " JSFX not found. Run 'reaper-mcp setup' to install it."
  end
  return idx
end

function handlers.read_track_lufs(params)
  local idx = params.trackIndex
  if idx == nil then return nil, "trackIndex required" end

  local track = reaper.GetTrack(0, idx)
  if not track then return nil, "Track " .. idx .. " not found" end

  local fx_idx, err = ensure_jsfx_on_track(track, MCP_LUFS_METER_FX_NAME)
  if not fx_idx then return nil, err end

  -- Give this instance its own gmem slot (master -1 -> 0). TrackFX_SetParam
  -- takes the RAW slider value; changing it resets the measurement.
  local slot = idx + 1
  local current_slot = reaper.TrackFX_GetParam(track, fx_idx, 1)
  if math.abs(current_slot - slot) > 0.5 then
    reaper.TrackFX_SetParam(track, fx_idx, 1, slot)
  end
  if params.reset then
    reaper.TrackFX_SetParam(track, fx_idx, 0, 1)  -- the Reset slider; the JSFX sets it back to 0
  end

  -- Read from gmem (JSFX writes here from @sample)
  reaper.gmem_attach("MCPLufsMeter")

  local base = slot * 8
  local integrated  = reaper.gmem_read(base + 0)
  local short_term  = reaper.gmem_read(base + 1)
  local momentary   = reaper.gmem_read(base + 2)
  local true_peak_l = reaper.gmem_read(base + 3)
  local true_peak_r = reaper.gmem_read(base + 4)
  local duration    = reaper.gmem_read(base + 5)

  return {
    trackIndex  = idx,
    integrated  = integrated,
    shortTerm   = short_term,
    momentary   = momentary,
    truePeakL   = true_peak_l,
    truePeakR   = true_peak_r,
    duration    = duration,
    measuring   = duration > 0,
  }
end

-- Give a crest or correlation meter its own gmem slot (master -1 -> 0), as read_track_lufs does,
-- and return the slot to read. Only written when it differs: writing a slider restarts the meter.
-- A meter from before the slot slider has REAPER's own Bypass at that index, so check the name;
-- such a meter always writes slot 0.
ext.claim_meter_slot = function(track, fx_idx, param_idx, slot)
  local _, name = reaper.TrackFX_GetParamName(track, fx_idx, param_idx, "")
  if name ~= "gmem Slot" then return 0 end
  if math.abs(reaper.TrackFX_GetParam(track, fx_idx, param_idx) - slot) > 0.5 then
    reaper.TrackFX_SetParam(track, fx_idx, param_idx, slot)
  end
  return slot
end

function handlers.read_track_correlation(params)
  local idx = params.trackIndex
  if idx == nil then return nil, "trackIndex required" end

  local track = reaper.GetTrack(0, idx)
  if not track then return nil, "Track " .. idx .. " not found" end

  local fx_idx, err = ensure_jsfx_on_track(track, MCP_CORRELATION_METER_FX_NAME)
  if not fx_idx then return nil, err end

  local slot = ext.claim_meter_slot(track, fx_idx, 1, idx + 1)

  -- Read from gmem (JSFX writes here from @sample)
  reaper.gmem_attach("MCPCorrelationMeter")

  local base = slot * 8
  local correlation  = reaper.gmem_read(base + 0)
  local stereo_width = reaper.gmem_read(base + 1)
  local mid_level    = reaper.gmem_read(base + 2)
  local side_level   = reaper.gmem_read(base + 3)

  return {
    trackIndex   = idx,
    correlation  = correlation,
    stereoWidth  = stereo_width,
    midLevel     = mid_level,
    sideLevel    = side_level,
  }
end

function handlers.read_track_crest(params)
  local idx = params.trackIndex
  if idx == nil then return nil, "trackIndex required" end

  local track = reaper.GetTrack(0, idx)
  if not track then return nil, "Track " .. idx .. " not found" end

  local fx_idx, err = ensure_jsfx_on_track(track, MCP_CREST_FACTOR_FX_NAME)
  if not fx_idx then return nil, err end

  local slot = ext.claim_meter_slot(track, fx_idx, 2, idx + 1)

  -- Read from gmem (JSFX writes here from @sample)
  reaper.gmem_attach("MCPCrestFactor")

  local base = slot * 8
  local crest_factor = reaper.gmem_read(base + 0)
  local peak_level   = reaper.gmem_read(base + 1)
  local rms_level    = reaper.gmem_read(base + 2)

  return {
    trackIndex   = idx,
    crestFactor  = crest_factor,
    peakLevel    = peak_level,
    rmsLevel     = rms_level,
  }
end

-- =============================================================================
-- MIDI editing handlers
-- =============================================================================

-- Helper: get a MIDI take from track/item indices, with validation
local function get_midi_take(params)
  local track_idx = params.trackIndex
  local item_idx = params.itemIndex
  if track_idx == nil then return nil, nil, nil, "trackIndex required" end
  if item_idx == nil then return nil, nil, nil, "itemIndex required" end

  local track = reaper.GetTrack(0, track_idx)
  if not track then return nil, nil, nil, "Track " .. track_idx .. " not found" end

  local item_count = reaper.CountTrackMediaItems(track)
  if item_idx >= item_count then
    return nil, nil, nil, "Item " .. item_idx .. " not found (track has " .. item_count .. " items)"
  end

  local item = reaper.GetTrackMediaItem(track, item_idx)
  if not item then return nil, nil, nil, "Item " .. item_idx .. " not found" end

  local take = reaper.GetActiveTake(item)
  if not take then return nil, nil, nil, "Item has no active take" end

  if not reaper.TakeIsMIDI(take) then
    return nil, nil, nil, "Item is not a MIDI item"
  end

  return track, item, take, nil
end

-- Helper: get a media item from track/item indices, with validation
local function get_media_item(params)
  local track_idx = params.trackIndex
  local item_idx = params.itemIndex
  if track_idx == nil then return nil, nil, "trackIndex required" end
  if item_idx == nil then return nil, nil, "itemIndex required" end

  local track = reaper.GetTrack(0, track_idx)
  if not track then return nil, nil, "Track " .. track_idx .. " not found" end

  local item_count = reaper.CountTrackMediaItems(track)
  if item_idx >= item_count then
    return nil, nil, "Item " .. item_idx .. " not found (track has " .. item_count .. " items)"
  end

  local item = reaper.GetTrackMediaItem(track, item_idx)
  if not item then return nil, nil, "Item " .. item_idx .. " not found" end

  return track, item, nil
end

-- Helper: convert beats from item start to PPQ ticks
local function beats_to_ppq(take, item, beats)
  local item_start = reaper.GetMediaItemInfo_Value(item, "D_POSITION")
  -- Convert beats to project time (using project tempo), then to PPQ
  local proj_time = item_start + reaper.TimeMap2_QNToTime(0, reaper.TimeMap2_timeToQN(0, item_start) + beats) - item_start
  return reaper.MIDI_GetPPQPosFromProjTime(take, proj_time)
end

-- Helper: convert PPQ ticks to beats from item start
local function ppq_to_beats(take, item)
  local item_start = reaper.GetMediaItemInfo_Value(item, "D_POSITION")
  local item_start_qn = reaper.TimeMap2_timeToQN(0, item_start)
  return function(ppq)
    local proj_time = reaper.MIDI_GetProjTimeFromPPQPos(take, ppq)
    local proj_qn = reaper.TimeMap2_timeToQN(0, proj_time)
    return proj_qn - item_start_qn
  end
end

-- Helper: count a take's channel events by type. MIDI_CountEvts' "cc" count is
-- every channel event MIDI_GetCC enumerates (CC, pitch bend, program change,
-- channel/poly pressure), so ccCount comes from here: CC messages (0xB0) only.
local CHANNEL_EVENT_KINDS = {
  [176] = "cc", [224] = "pitchBend", [192] = "programChange",
  [208] = "channelPressure", [160] = "polyAftertouch",
}

local function count_channel_events(take)
  local _, _, evt_cnt, _ = reaper.MIDI_CountEvts(take)
  local counts = { cc = 0, pitchBend = 0, programChange = 0, channelPressure = 0, polyAftertouch = 0, other = 0 }
  for i = 0, evt_cnt - 1 do
    local _, _, _, _, chanmsg = reaper.MIDI_GetCC(take, i)
    local kind = CHANNEL_EVENT_KINDS[chanmsg] or "other"
    counts[kind] = counts[kind] + 1
  end
  return counts.cc, evt_cnt, counts
end

function handlers.create_midi_item(params)
  local track_idx = params.trackIndex
  local start_pos = params.startPosition
  local end_pos = params.endPosition
  if track_idx == nil then return nil, "trackIndex required" end
  if not start_pos or not end_pos then return nil, "startPosition and endPosition required" end
  if end_pos <= start_pos then return nil, "endPosition must be greater than startPosition" end

  local track = reaper.GetTrack(0, track_idx)
  if not track then return nil, "Track " .. track_idx .. " not found" end

  reaper.Undo_BeginBlock()
  local item = reaper.CreateNewMIDIItemInProj(track, start_pos, end_pos)
  reaper.Undo_EndBlock("MCP: Create MIDI item", -1)

  if not item then return nil, "Failed to create MIDI item" end

  -- Find the index of the new item on the track
  local item_count = reaper.CountTrackMediaItems(track)
  local new_idx = -1
  for i = 0, item_count - 1 do
    if reaper.GetTrackMediaItem(track, i) == item then
      new_idx = i
      break
    end
  end

  reaper.UpdateArrange()

  return {
    trackIndex = track_idx,
    itemIndex = new_idx,
    position = start_pos,
    length = end_pos - start_pos,
  }
end

function handlers.list_midi_items(params)
  local track_idx = params.trackIndex
  if track_idx == nil then return nil, "trackIndex required" end

  local track = reaper.GetTrack(0, track_idx)
  if not track then return nil, "Track " .. track_idx .. " not found" end

  local items = {}
  local item_count = reaper.CountTrackMediaItems(track)
  for i = 0, item_count - 1 do
    local item = reaper.GetTrackMediaItem(track, i)
    local take = reaper.GetActiveTake(item)
    if take and reaper.TakeIsMIDI(take) then
      local _, note_cnt, _, _ = reaper.MIDI_CountEvts(take)
      local cc_cnt, evt_cnt, evt_counts = count_channel_events(take)
      items[#items + 1] = {
        itemIndex = i,
        position = reaper.GetMediaItemInfo_Value(item, "D_POSITION"),
        length = reaper.GetMediaItemInfo_Value(item, "D_LENGTH"),
        noteCount = note_cnt,
        ccCount = cc_cnt,
        channelEventCount = evt_cnt,
        channelEventCounts = evt_counts,
        muted = reaper.GetMediaItemInfo_Value(item, "B_MUTE") ~= 0,
      }
    end
  end

  return { trackIndex = track_idx, items = items, total = #items }
end

function handlers.get_midi_notes(params)
  local track, item, take, err = get_midi_take(params)
  if err then return nil, err end

  local _, note_cnt, _, _ = reaper.MIDI_CountEvts(take)
  local to_beats = ppq_to_beats(take, item)

  local offset = params.offset or 0
  local limit = params.limit
  local start_idx = math.min(offset, note_cnt)
  local end_idx = note_cnt - 1
  if limit then
    end_idx = math.min(start_idx + limit - 1, note_cnt - 1)
  end

  local notes = {}
  for i = start_idx, end_idx do
    local _, sel, muted, start_ppq, end_ppq, chan, pitch, vel = reaper.MIDI_GetNote(take, i)
    local start_beats = to_beats(start_ppq)
    local end_beats = to_beats(end_ppq)
    notes[#notes + 1] = {
      noteIndex = i,
      pitch = pitch,
      velocity = vel,
      startPosition = start_beats,
      duration = end_beats - start_beats,
      channel = chan,
      selected = sel,
      muted = muted,
    }
  end

  return {
    trackIndex = params.trackIndex,
    itemIndex = params.itemIndex,
    notes = notes,
    returned = #notes,
    total = note_cnt,
    offset = start_idx,
    hasMore = end_idx < note_cnt - 1,
  }
end

function handlers.analyze_midi(params)
  local track, item, take, err = get_midi_take(params)
  if err then return nil, err end

  local _, note_cnt, _, _ = reaper.MIDI_CountEvts(take)
  local cc_cnt, evt_cnt, evt_counts = count_channel_events(take)
  local to_beats = ppq_to_beats(take, item)

  -- Per-pitch accumulators
  local pitch_data = {}  -- pitch -> { count, sum_vel, sum_sq, min_vel, max_vel, last_vel, consec, max_consec, sequences }
  -- Velocity histogram: 13 buckets (0-9, 10-19, ..., 120-127)
  local vel_histogram = {}
  for i = 1, 13 do vel_histogram[i] = 0 end

  local max_end_beat = 0

  for i = 0, note_cnt - 1 do
    local _, _, _, start_ppq, end_ppq, _, pitch, vel = reaper.MIDI_GetNote(take, i)

    -- Track duration
    local end_beat = to_beats(end_ppq)
    if end_beat > max_end_beat then max_end_beat = end_beat end

    -- Velocity histogram bucket
    local bucket = math.min(math.floor(vel / 10) + 1, 13)
    vel_histogram[bucket] = vel_histogram[bucket] + 1

    -- Per-pitch stats
    if not pitch_data[pitch] then
      pitch_data[pitch] = {
        count = 0, sum_vel = 0, sum_sq = 0,
        min_vel = 127, max_vel = 0,
        last_vel = -1, consec = 1, max_consec = 1, sequences = 0,
      }
    end
    local pd = pitch_data[pitch]
    pd.count = pd.count + 1
    pd.sum_vel = pd.sum_vel + vel
    pd.sum_sq = pd.sum_sq + vel * vel
    if vel < pd.min_vel then pd.min_vel = vel end
    if vel > pd.max_vel then pd.max_vel = vel end

    -- Machine gun detection: consecutive identical velocities
    if vel == pd.last_vel then
      pd.consec = pd.consec + 1
      if pd.consec > pd.max_consec then pd.max_consec = pd.consec end
    else
      if pd.consec >= 3 then pd.sequences = pd.sequences + 1 end
      pd.consec = 1
    end
    pd.last_vel = vel
  end

  -- Build pitch stats array
  local pitch_stats = {}
  local machine_gun = {}
  local sorted_pitches = {}
  for p, _ in pairs(pitch_data) do sorted_pitches[#sorted_pitches + 1] = p end
  table.sort(sorted_pitches)

  for _, pitch in ipairs(sorted_pitches) do
    local pd = pitch_data[pitch]
    -- Close final run
    if pd.consec >= 3 then pd.sequences = pd.sequences + 1 end

    local avg = pd.sum_vel / pd.count
    local variance = (pd.sum_sq / pd.count) - (avg * avg)
    local std_dev = math.sqrt(math.max(0, variance))

    pitch_stats[#pitch_stats + 1] = {
      pitch = pitch,
      count = pd.count,
      minVelocity = pd.min_vel,
      maxVelocity = pd.max_vel,
      avgVelocity = math.floor(avg * 10 + 0.5) / 10,  -- round to 1 decimal
      stdDev = math.floor(std_dev * 10 + 0.5) / 10,
      maxConsecutiveSameVelocity = pd.max_consec,
    }

    if pd.max_consec >= 3 then
      machine_gun[#machine_gun + 1] = {
        pitch = pitch,
        maxConsecutive = pd.max_consec,
        sequences = pd.sequences,
      }
    end
  end

  return {
    trackIndex = params.trackIndex,
    itemIndex = params.itemIndex,
    totalNotes = note_cnt,
    totalCC = cc_cnt,
    channelEventCount = evt_cnt,
    channelEventCounts = evt_counts,
    durationBeats = math.floor(max_end_beat * 100 + 0.5) / 100,
    pitchStats = pitch_stats,
    velocityHistogram = vel_histogram,
    machineGunWarnings = machine_gun,
  }
end

-- A warning when written notes start at or after the end of the item (start_ppqs), else nil: REAPER keeps them, silent
ext.past_end_warning = function(take, item, start_ppqs)
  local from = reaper.GetMediaItemInfo_Value(item, "D_POSITION")
  local till = from + reaper.GetMediaItemInfo_Value(item, "D_LENGTH")
  local past = 0
  for _, ppq in ipairs(start_ppqs) do
    if reaper.MIDI_GetProjTimeFromPPQPos(take, ppq) > till - 0.0001 then past = past + 1 end
  end
  if past == 0 then return nil end
  local beats = reaper.TimeMap2_timeToQN(0, till) - reaper.TimeMap2_timeToQN(0, from)
  return string.format("%d %s past the end of the item (%.4g beats) and will not sound until the item is made longer",
    past, past == 1 and "note starts" or "notes start", beats)
end

function handlers.insert_midi_note(params)
  local track, item, take, err = get_midi_take(params)
  if err then return nil, err end

  local pitch = params.pitch
  local vel = params.velocity
  local start_pos = params.startPosition
  local dur = params.duration
  local chan = params.channel or 0

  if not pitch or not vel or not start_pos or not dur then
    return nil, "pitch, velocity, startPosition, and duration required"
  end

  -- Clamp values
  pitch = math.max(0, math.min(127, math.floor(pitch)))
  vel = math.max(1, math.min(127, math.floor(vel)))
  chan = math.max(0, math.min(15, math.floor(chan)))

  local start_ppq = beats_to_ppq(take, item, start_pos)
  local end_ppq = beats_to_ppq(take, item, start_pos + dur)

  reaper.Undo_BeginBlock()
  reaper.MIDI_InsertNote(take, false, false, start_ppq, end_ppq, chan, pitch, vel, false)
  reaper.MIDI_Sort(take)
  reaper.MarkTrackItemsDirty(track, item) -- else REAPER merges this into the previous MIDI undo point
  reaper.Undo_EndBlock("MCP: Insert MIDI note", -1)

  reaper.UpdateArrange()

  local _, note_cnt, _, _ = reaper.MIDI_CountEvts(take)
  return { success = true, noteCount = note_cnt, warning = ext.past_end_warning(take, item, { start_ppq }) }
end

function handlers.insert_midi_notes(params)
  local track, item, take, err = get_midi_take(params)
  if err then return nil, err end

  local notes_input = params.notes
  if not notes_input or notes_input == "" then return nil, "notes array required" end

  -- Parse notes array (accepts native table from CF_Json_Parse or JSON string fallback)
  local notes_list = json_decode_array(notes_input)
  if not notes_list or #notes_list == 0 then
    return nil, "Failed to parse notes array. Expected array of {pitch, velocity, startPosition, duration} objects."
  end

  reaper.Undo_BeginBlock()
  local inserted = 0
  local starts = {}
  for _, note in ipairs(notes_list) do
    local pitch = note.pitch
    local vel = note.velocity
    local start_pos = note.startPosition
    local dur = note.duration
    local chan = note.channel or 0

    if pitch and vel and start_pos and dur then
      pitch = math.max(0, math.min(127, math.floor(pitch)))
      vel = math.max(1, math.min(127, math.floor(vel)))
      chan = math.max(0, math.min(15, math.floor(chan)))

      local start_ppq = beats_to_ppq(take, item, start_pos)
      local end_ppq = beats_to_ppq(take, item, start_pos + dur)

      reaper.MIDI_InsertNote(take, false, false, start_ppq, end_ppq, chan, pitch, vel, true)
      inserted = inserted + 1
      starts[inserted] = start_ppq
    end
  end
  reaper.MIDI_Sort(take)
  reaper.MarkTrackItemsDirty(track, item) -- else REAPER merges this into the previous MIDI undo point
  reaper.Undo_EndBlock("MCP: Insert " .. inserted .. " MIDI notes", -1)

  reaper.UpdateArrange()

  local _, note_cnt, _, _ = reaper.MIDI_CountEvts(take)
  return { success = true, inserted = inserted, noteCount = note_cnt, warning = ext.past_end_warning(take, item, starts) }
end

function handlers.edit_midi_note(params)
  local track, item, take, err = get_midi_take(params)
  if err then return nil, err end

  local note_idx = params.noteIndex
  if note_idx == nil then return nil, "noteIndex required" end

  local _, note_cnt, _, _ = reaper.MIDI_CountEvts(take)
  if note_idx >= note_cnt then
    return nil, "Note index " .. note_idx .. " out of range (item has " .. note_cnt .. " notes)"
  end

  -- Get current note values
  local _, sel, muted, cur_start_ppq, cur_end_ppq, cur_chan, cur_pitch, cur_vel = reaper.MIDI_GetNote(take, note_idx)

  -- Apply changes (nil means keep current)
  local new_pitch = params.pitch and math.max(0, math.min(127, math.floor(params.pitch))) or nil
  local new_vel = params.velocity and math.max(1, math.min(127, math.floor(params.velocity))) or nil
  local new_chan = params.channel and math.max(0, math.min(15, math.floor(params.channel))) or nil

  local new_start_ppq = nil
  local new_end_ppq = nil
  if params.startPosition ~= nil then
    new_start_ppq = beats_to_ppq(take, item, params.startPosition)
    if params.duration ~= nil then
      new_end_ppq = beats_to_ppq(take, item, params.startPosition + params.duration)
    else
      -- Keep same duration
      local dur_ppq = cur_end_ppq - cur_start_ppq
      new_end_ppq = new_start_ppq + dur_ppq
    end
  elseif params.duration ~= nil then
    -- Change duration only, keep start
    local to_beats = ppq_to_beats(take, item)
    local cur_start_beats = to_beats(cur_start_ppq)
    new_end_ppq = beats_to_ppq(take, item, cur_start_beats + params.duration)
  end

  reaper.Undo_BeginBlock()
  reaper.MIDI_SetNote(take, note_idx, sel, muted, new_start_ppq, new_end_ppq, new_chan, new_pitch, new_vel, false)
  reaper.MIDI_Sort(take)
  reaper.MarkTrackItemsDirty(track, item) -- else REAPER merges this into the previous MIDI undo point
  reaper.Undo_EndBlock("MCP: Edit MIDI note " .. note_idx, -1)

  reaper.UpdateArrange()

  return { success = true, noteIndex = note_idx, warning = ext.past_end_warning(take, item, { new_start_ppq }) }
end

function handlers.edit_midi_notes(params)
  local track, item, take, err = get_midi_take(params)
  if err then return nil, err end

  local edits_input = params.edits
  if not edits_input then return nil, "edits array required" end

  local edits = json_decode_array(edits_input)
  if not edits then return nil, "Failed to parse edits array" end

  local _, note_cnt, _, _ = reaper.MIDI_CountEvts(take)
  local to_beats = ppq_to_beats(take, item)
  local edited = 0
  local errors = {}
  local starts = {}

  reaper.Undo_BeginBlock()

  for _, edit in ipairs(edits) do
    local note_idx = edit.noteIndex
    if note_idx == nil then
      errors[#errors + 1] = "edit missing noteIndex"
    elseif note_idx >= note_cnt then
      errors[#errors + 1] = "noteIndex " .. note_idx .. " out of range"
    else
      local _, sel, muted, cur_start_ppq, cur_end_ppq, cur_chan, cur_pitch, cur_vel = reaper.MIDI_GetNote(take, note_idx)

      local new_pitch = edit.pitch and math.max(0, math.min(127, math.floor(edit.pitch))) or nil
      local new_vel = edit.velocity and math.max(1, math.min(127, math.floor(edit.velocity))) or nil
      local new_chan = edit.channel and math.max(0, math.min(15, math.floor(edit.channel))) or nil

      local new_start_ppq = nil
      local new_end_ppq = nil
      if edit.startPosition ~= nil then
        new_start_ppq = beats_to_ppq(take, item, edit.startPosition)
        if edit.duration ~= nil then
          new_end_ppq = beats_to_ppq(take, item, edit.startPosition + edit.duration)
        else
          local dur_ppq = cur_end_ppq - cur_start_ppq
          new_end_ppq = new_start_ppq + dur_ppq
        end
      elseif edit.duration ~= nil then
        local cur_start_beats = to_beats(cur_start_ppq)
        new_end_ppq = beats_to_ppq(take, item, cur_start_beats + edit.duration)
      end

      reaper.MIDI_SetNote(take, note_idx, sel, muted, new_start_ppq, new_end_ppq, new_chan, new_pitch, new_vel, false)
      edited = edited + 1
      starts[#starts + 1] = new_start_ppq
    end
  end

  reaper.MIDI_Sort(take)
  reaper.MarkTrackItemsDirty(track, item) -- else REAPER merges this into the previous MIDI undo point
  reaper.Undo_EndBlock("MCP: Batch edit " .. edited .. " MIDI notes", -1)
  reaper.UpdateArrange()

  local result = { success = true, edited = edited, total = #edits, warning = ext.past_end_warning(take, item, starts) }
  if #errors > 0 then result.errors = errors end
  return result
end

function handlers.delete_midi_note(params)
  local track, item, take, err = get_midi_take(params)
  if err then return nil, err end

  local note_idx = params.noteIndex
  if note_idx == nil then return nil, "noteIndex required" end

  local _, note_cnt, _, _ = reaper.MIDI_CountEvts(take)
  if note_idx >= note_cnt then
    return nil, "Note index " .. note_idx .. " out of range (item has " .. note_cnt .. " notes)"
  end

  reaper.Undo_BeginBlock()
  reaper.MIDI_DeleteNote(take, note_idx)
  reaper.MarkTrackItemsDirty(track, item) -- else REAPER merges this into the previous MIDI undo point
  reaper.Undo_EndBlock("MCP: Delete MIDI note " .. note_idx, -1)

  reaper.UpdateArrange()

  local _, new_cnt, _, _ = reaper.MIDI_CountEvts(take)
  return { success = true, noteCount = new_cnt }
end

function handlers.get_midi_cc(params)
  local track, item, take, err = get_midi_take(params)
  if err then return nil, err end

  local _, _, cc_cnt, _ = reaper.MIDI_CountEvts(take)
  local to_beats = ppq_to_beats(take, item)
  local cc_filter = params.ccNumber
  local events = {}

  for i = 0, cc_cnt - 1 do
    local _, sel, muted, ppq, chanmsg, chan, msg2, msg3 = reaper.MIDI_GetCC(take, i)
    -- msg2 = CC number, msg3 = CC value (for standard CC messages, chanmsg=176)
    if chanmsg == 176 then -- standard CC
      if cc_filter == nil or msg2 == cc_filter then
        events[#events + 1] = {
          ccIndex = i,
          ccNumber = msg2,
          value = msg3,
          position = to_beats(ppq),
          channel = chan,
        }
      end
    end
  end

  return { trackIndex = params.trackIndex, itemIndex = params.itemIndex, events = events, total = #events }
end

function handlers.insert_midi_cc(params)
  local track, item, take, err = get_midi_take(params)
  if err then return nil, err end

  local cc_num = params.ccNumber
  local value = params.value
  local pos = params.position
  local chan = params.channel or 0

  if not cc_num or not value or not pos then
    return nil, "ccNumber, value, and position required"
  end

  cc_num = math.max(0, math.min(127, math.floor(cc_num)))
  value = math.max(0, math.min(127, math.floor(value)))
  chan = math.max(0, math.min(15, math.floor(chan)))

  local ppq = beats_to_ppq(take, item, pos)

  reaper.Undo_BeginBlock()
  -- chanmsg 176 = 0xB0 = CC message
  reaper.MIDI_InsertCC(take, false, false, ppq, 176, chan, cc_num, value)
  reaper.MIDI_Sort(take)
  reaper.MarkTrackItemsDirty(track, item) -- else REAPER merges this into the previous MIDI undo point
  reaper.Undo_EndBlock("MCP: Insert MIDI CC " .. cc_num, -1)

  reaper.UpdateArrange()

  local cc_cnt, evt_cnt = count_channel_events(take)
  return { success = true, ccCount = cc_cnt, channelEventCount = evt_cnt }
end

function handlers.delete_midi_cc(params)
  local track, item, take, err = get_midi_take(params)
  if err then return nil, err end

  local cc_idx = params.ccIndex
  if cc_idx == nil then return nil, "ccIndex required" end

  -- ccIndex addresses every channel event (as get_midi_cc reports it), not CCs only
  local _, _, evt_cnt, _ = reaper.MIDI_CountEvts(take)
  if cc_idx >= evt_cnt then
    return nil, "CC index " .. cc_idx .. " out of range (item has " .. evt_cnt .. " channel events)"
  end

  reaper.Undo_BeginBlock()
  reaper.MIDI_DeleteCC(take, cc_idx)
  reaper.MarkTrackItemsDirty(track, item) -- else REAPER merges this into the previous MIDI undo point
  reaper.Undo_EndBlock("MCP: Delete MIDI CC " .. cc_idx, -1)

  reaper.UpdateArrange()

  local cc_cnt, new_evt_cnt = count_channel_events(take)
  return { success = true, ccCount = cc_cnt, channelEventCount = new_evt_cnt }
end

function handlers.get_midi_item_properties(params)
  local track, item, take, err = get_midi_take(params)
  if err then return nil, err end

  local _, note_cnt, _, _ = reaper.MIDI_CountEvts(take)
  local cc_cnt, evt_cnt, evt_counts = count_channel_events(take)

  return {
    trackIndex = params.trackIndex,
    itemIndex = params.itemIndex,
    position = reaper.GetMediaItemInfo_Value(item, "D_POSITION"),
    length = reaper.GetMediaItemInfo_Value(item, "D_LENGTH"),
    noteCount = note_cnt,
    ccCount = cc_cnt,
    channelEventCount = evt_cnt,
    channelEventCounts = evt_counts,
    muted = reaper.GetMediaItemInfo_Value(item, "B_MUTE") ~= 0,
    loopSource = reaper.GetMediaItemInfo_Value(item, "B_LOOPSRC") ~= 0,
  }
end

function handlers.set_midi_item_properties(params)
  local track, item, take, err = get_midi_take(params)
  if err then return nil, err end

  reaper.Undo_BeginBlock()

  if params.position ~= nil then
    reaper.SetMediaItemInfo_Value(item, "D_POSITION", params.position)
  end
  if params.length ~= nil then
    reaper.SetMediaItemInfo_Value(item, "D_LENGTH", params.length)
  end
  if params.mute ~= nil then
    reaper.SetMediaItemInfo_Value(item, "B_MUTE", params.mute)
  end
  if params.loopSource ~= nil then
    reaper.SetMediaItemInfo_Value(item, "B_LOOPSRC", params.loopSource)
  end

  reaper.Undo_EndBlock("MCP: Set MIDI item properties", -1)
  reaper.UpdateArrange()

  return { success = true, trackIndex = params.trackIndex, itemIndex = params.itemIndex }
end

-- =============================================================================
-- Media item editing handlers
-- =============================================================================

function handlers.list_media_items(params)
  local track_idx = params.trackIndex
  if track_idx == nil then return nil, "trackIndex required" end

  local track = reaper.GetTrack(0, track_idx)
  if not track then return nil, "Track " .. track_idx .. " not found" end

  local items = {}
  local item_count = reaper.CountTrackMediaItems(track)
  for i = 0, item_count - 1 do
    local item = reaper.GetTrackMediaItem(track, i)
    local take = reaper.GetActiveTake(item)
    local take_name = ""
    local is_midi = false
    if take then
      take_name = reaper.GetTakeName(take) or ""
      is_midi = reaper.TakeIsMIDI(take)
    end

    local vol_raw = reaper.GetMediaItemInfo_Value(item, "D_VOL")
    local entry = {
      itemIndex = i,
      position = reaper.GetMediaItemInfo_Value(item, "D_POSITION"),
      length = reaper.GetMediaItemInfo_Value(item, "D_LENGTH"),
      name = take_name,
      volume = to_db(vol_raw),
      muted = reaper.GetMediaItemInfo_Value(item, "B_MUTE") ~= 0,
      fadeInLength = reaper.GetMediaItemInfo_Value(item, "D_FADEINLEN"),
      fadeOutLength = reaper.GetMediaItemInfo_Value(item, "D_FADEOUTLEN"),
      playRate = take and reaper.GetMediaItemTakeInfo_Value(take, "D_PLAYRATE") or 1.0,
      isMidi = is_midi,
      takeName = take_name,
    }
    -- `volume` is the item's own gain; the take has one too, and the item plays both
    if items_lib_ok then
      local lv = items_lib.item_levels(reaper, item)
      entry.takeVolume, entry.totalGainDb = lv.takeVolume, lv.totalGainDb
    end
    items[#items + 1] = entry
  end

  return { trackIndex = track_idx, items = items, total = #items }
end

function handlers.get_media_item_properties(params)
  local track, item, err = get_media_item(params)
  if err then return nil, err end

  local take = reaper.GetActiveTake(item)
  local take_name = ""
  local is_midi = false
  local play_rate = 1.0
  local pitch = 0.0
  local start_offset = 0.0
  local source_file = ""

  if take then
    take_name = reaper.GetTakeName(take) or ""
    is_midi = reaper.TakeIsMIDI(take)
    play_rate = reaper.GetMediaItemTakeInfo_Value(take, "D_PLAYRATE")
    pitch = reaper.GetMediaItemTakeInfo_Value(take, "D_PITCH")
    start_offset = reaper.GetMediaItemTakeInfo_Value(take, "D_STARTOFFS")
    local source = reaper.GetMediaItemTake_Source(take)
    if source then
      -- REAPER returns just the file name here (older docs show retval, name).
      local a, b = reaper.GetMediaSourceFileName(source, "")
      source_file = type(b) == "string" and b or (type(a) == "string" and a or "")
    end
  end

  local vol_raw = reaper.GetMediaItemInfo_Value(item, "D_VOL")

  -- `volume` is the item's own gain; the active take has its own gain, pan and
  -- polarity, and the item plays item gain + take gain (totalGainDb)
  local lv = items_lib_ok and items_lib.item_levels(reaper, item) or {}

  return {
    trackIndex = params.trackIndex,
    itemIndex = params.itemIndex,
    position = reaper.GetMediaItemInfo_Value(item, "D_POSITION"),
    length = reaper.GetMediaItemInfo_Value(item, "D_LENGTH"),
    name = take_name,
    volume = to_db(vol_raw),
    volumeRaw = vol_raw,
    takeVolume = lv.takeVolume,
    takePolarityInverted = lv.takePolarityInverted,
    takePan = lv.takePan,
    preservePitch = lv.preservePitch,
    totalGainDb = lv.totalGainDb,
    takeCount = lv.takeCount,
    activeTakeIndex = lv.activeTakeIndex,
    muted = reaper.GetMediaItemInfo_Value(item, "B_MUTE") ~= 0,
    fadeInLength = reaper.GetMediaItemInfo_Value(item, "D_FADEINLEN"),
    fadeOutLength = reaper.GetMediaItemInfo_Value(item, "D_FADEOUTLEN"),
    fadeInShape = reaper.GetMediaItemInfo_Value(item, "C_FADEINSHAPE"),
    fadeOutShape = reaper.GetMediaItemInfo_Value(item, "C_FADEOUTSHAPE"),
    playRate = play_rate,
    pitch = pitch,
    startOffset = start_offset,
    loopSource = reaper.GetMediaItemInfo_Value(item, "B_LOOPSRC") ~= 0,
    isMidi = is_midi,
    takeName = take_name,
    sourceFile = source_file,
    locked = reaper.GetMediaItemInfo_Value(item, "C_LOCK") ~= 0,
  }
end

function handlers.set_media_item_properties(params)
  local track, item, err = get_media_item(params)
  if err then return nil, err end

  -- take gain/pan/polarity, pitch, lock, loop (mcp_items_lib.lua): checked before anything is written
  local wants_lib = false
  for _, k in ipairs({ "takeVolume", "takePan", "takePolarityInverted", "pitch", "preservePitch", "locked", "loopSource" }) do
    if params[k] ~= nil then wants_lib = true end
  end
  if wants_lib then
    if not items_lib_ok then
      return nil, "mcp_items_lib.lua is not installed next to mcp_bridge.lua — run `reaper-mcp setup` and restart the bridge"
    end
    local bad = items_lib.check_item_props(params, reaper.GetActiveTake(item) ~= nil)
    if bad then return nil, bad end
  end

  reaper.Undo_BeginBlock()
  if wants_lib then items_lib.apply_item_props(reaper, item, params) end

  if params.position ~= nil then
    reaper.SetMediaItemInfo_Value(item, "D_POSITION", params.position)
  end
  if params.length ~= nil then
    reaper.SetMediaItemInfo_Value(item, "D_LENGTH", params.length)
  end
  if params.volume ~= nil then
    reaper.SetMediaItemInfo_Value(item, "D_VOL", from_db(params.volume))
  end
  if params.mute ~= nil then
    reaper.SetMediaItemInfo_Value(item, "B_MUTE", params.mute)
  end
  if params.fadeInLength ~= nil then
    reaper.SetMediaItemInfo_Value(item, "D_FADEINLEN", params.fadeInLength)
  end
  if params.fadeOutLength ~= nil then
    reaper.SetMediaItemInfo_Value(item, "D_FADEOUTLEN", params.fadeOutLength)
  end
  if params.playRate ~= nil then
    local take = reaper.GetActiveTake(item)
    if take then
      reaper.SetMediaItemTakeInfo_Value(take, "D_PLAYRATE", params.playRate)
    end
  end

  reaper.Undo_EndBlock("MCP: Set media item properties", -1)
  reaper.UpdateArrange()

  return { success = true, trackIndex = params.trackIndex, itemIndex = params.itemIndex }
end

function handlers.set_media_items_properties(params)
  local items_input = params.items
  if not items_input then return nil, "items array required" end

  local items = json_decode_array(items_input)
  if not items then return nil, "Failed to parse items array" end

  local edited = 0
  local errors = {}

  reaper.Undo_BeginBlock()

  for _, item_params in ipairs(items) do
    local track_idx = item_params.trackIndex
    local item_idx = item_params.itemIndex
    if track_idx == nil or item_idx == nil then
      errors[#errors + 1] = "item missing trackIndex or itemIndex"
    else
      local track = reaper.GetTrack(0, track_idx)
      if not track then
        errors[#errors + 1] = "Track " .. track_idx .. " not found"
      else
        local item_count = reaper.CountTrackMediaItems(track)
        if item_idx >= item_count then
          errors[#errors + 1] = "Item " .. item_idx .. " not found on track " .. track_idx
        else
          local item = reaper.GetTrackMediaItem(track, item_idx)
          -- take gain/pan/polarity, pitch, lock, loop (mcp_items_lib.lua): a bad value skips this item
          local wants_lib, bad = false, nil
          for _, k in ipairs({ "takeVolume", "takePan", "takePolarityInverted", "pitch", "preservePitch", "locked", "loopSource" }) do
            if item_params[k] ~= nil then wants_lib = true end
          end
          if wants_lib then
            if items_lib_ok then
              bad = items_lib.check_item_props(item_params, reaper.GetActiveTake(item) ~= nil)
            else
              bad = "mcp_items_lib.lua is not installed next to mcp_bridge.lua — run `reaper-mcp setup` and restart the bridge"
            end
          end
          if bad then
            errors[#errors + 1] = "Item " .. item_idx .. " on track " .. track_idx .. ": " .. bad
          else
          if wants_lib then items_lib.apply_item_props(reaper, item, item_params) end
          if item_params.position ~= nil then
            reaper.SetMediaItemInfo_Value(item, "D_POSITION", item_params.position)
          end
          if item_params.length ~= nil then
            reaper.SetMediaItemInfo_Value(item, "D_LENGTH", item_params.length)
          end
          if item_params.volume ~= nil then
            reaper.SetMediaItemInfo_Value(item, "D_VOL", from_db(item_params.volume))
          end
          if item_params.mute ~= nil then
            reaper.SetMediaItemInfo_Value(item, "B_MUTE", item_params.mute)
          end
          if item_params.fadeInLength ~= nil then
            reaper.SetMediaItemInfo_Value(item, "D_FADEINLEN", item_params.fadeInLength)
          end
          if item_params.fadeOutLength ~= nil then
            reaper.SetMediaItemInfo_Value(item, "D_FADEOUTLEN", item_params.fadeOutLength)
          end
          if item_params.playRate ~= nil then
            local take = reaper.GetActiveTake(item)
            if take then
              reaper.SetMediaItemTakeInfo_Value(take, "D_PLAYRATE", item_params.playRate)
            end
          end
          edited = edited + 1
          end
        end
      end
    end
  end

  reaper.Undo_EndBlock("MCP: Batch set " .. edited .. " media item properties", -1)
  reaper.UpdateArrange()

  local result = { success = true, edited = edited, total = #items }
  if #errors > 0 then result.errors = errors end
  return result
end

function handlers.split_media_item(params)
  local track, item, err = get_media_item(params)
  if err then return nil, err end

  local position = params.position
  if not position then return nil, "position required" end

  local item_start = reaper.GetMediaItemInfo_Value(item, "D_POSITION")
  local item_end = item_start + reaper.GetMediaItemInfo_Value(item, "D_LENGTH")
  if position <= item_start or position >= item_end then
    return nil, "Split position must be within item bounds (" .. item_start .. "s - " .. item_end .. "s)"
  end

  reaper.Undo_BeginBlock()
  local right_item = reaper.SplitMediaItem(item, position)
  reaper.Undo_EndBlock("MCP: Split media item", -1)

  if not right_item then return nil, "Failed to split item at position " .. position end

  reaper.UpdateArrange()

  return {
    success = true,
    leftItem = {
      position = reaper.GetMediaItemInfo_Value(item, "D_POSITION"),
      length = reaper.GetMediaItemInfo_Value(item, "D_LENGTH"),
    },
    rightItem = {
      position = reaper.GetMediaItemInfo_Value(right_item, "D_POSITION"),
      length = reaper.GetMediaItemInfo_Value(right_item, "D_LENGTH"),
    },
  }
end

function handlers.delete_media_item(params)
  local track, item, err = get_media_item(params)
  if err then return nil, err end

  reaper.Undo_BeginBlock()
  local ok = reaper.DeleteTrackMediaItem(track, item)
  reaper.Undo_EndBlock("MCP: Delete media item", -1)

  if not ok then return nil, "Failed to delete item" end

  reaper.UpdateArrange()

  return { success = true, trackIndex = params.trackIndex, itemIndex = params.itemIndex }
end

function handlers.move_media_item(params)
  local track, item, err = get_media_item(params)
  if err then return nil, err end

  -- Validate destination track before starting undo block
  if params.newTrackIndex ~= nil then
    local dest_track = reaper.GetTrack(0, params.newTrackIndex)
    if not dest_track then
      return nil, "Destination track " .. params.newTrackIndex .. " not found"
    end
  end

  reaper.Undo_BeginBlock()

  -- Move track first, then set position (MoveMediaItemToTrack preserves position)
  if params.newTrackIndex ~= nil then
    local dest_track = reaper.GetTrack(0, params.newTrackIndex)
    reaper.MoveMediaItemToTrack(item, dest_track)
  end

  if params.newPosition ~= nil then
    reaper.SetMediaItemInfo_Value(item, "D_POSITION", params.newPosition)
  end

  reaper.Undo_EndBlock("MCP: Move media item", -1)
  reaper.UpdateArrange()

  return {
    success = true,
    position = reaper.GetMediaItemInfo_Value(item, "D_POSITION"),
    trackIndex = params.newTrackIndex or params.trackIndex,
  }
end

function handlers.trim_media_item(params)
  local track, item, err = get_media_item(params)
  if err then return nil, err end

  local pos = reaper.GetMediaItemInfo_Value(item, "D_POSITION")
  local len = reaper.GetMediaItemInfo_Value(item, "D_LENGTH")

  -- Validate both trims upfront before applying either
  local trim_start = (params.trimStart ~= nil and params.trimStart ~= 0) and params.trimStart or 0
  local trim_end = (params.trimEnd ~= nil and params.trimEnd ~= 0) and params.trimEnd or 0
  local new_len = len - trim_start - trim_end
  if new_len <= 0 then
    return nil, "Trim would result in zero or negative length (current: " .. len .. "s, trimStart: " .. trim_start .. "s, trimEnd: " .. trim_end .. "s)"
  end

  reaper.Undo_BeginBlock()

  local take = reaper.GetActiveTake(item)

  if trim_start ~= 0 then
    pos = pos + trim_start
    reaper.SetMediaItemInfo_Value(item, "D_POSITION", pos)
    -- Adjust take start offset
    if take then
      local offset = reaper.GetMediaItemTakeInfo_Value(take, "D_STARTOFFS")
      reaper.SetMediaItemTakeInfo_Value(take, "D_STARTOFFS", offset + trim_start)
    end
  end

  reaper.SetMediaItemInfo_Value(item, "D_LENGTH", new_len)
  len = new_len

  reaper.Undo_EndBlock("MCP: Trim media item", -1)
  reaper.UpdateArrange()

  return {
    success = true,
    position = pos,
    length = len,
  }
end

function handlers.add_stretch_marker(params)
  local track, item, err = get_media_item(params)
  if err then return nil, err end

  local position = params.position
  if not position then return nil, "position required" end

  local take = reaper.GetActiveTake(item)
  if not take then return nil, "Item has no active take" end

  local src_pos = params.sourcePosition or position

  reaper.Undo_BeginBlock()
  local idx = reaper.SetTakeStretchMarker(take, -1, position, src_pos)
  reaper.Undo_EndBlock("MCP: Add stretch marker", -1)

  if idx < 0 then return nil, "Failed to add stretch marker" end

  reaper.UpdateItemInProject(item)
  reaper.UpdateArrange()

  return {
    success = true,
    markerIndex = idx,
    position = position,
    sourcePosition = src_pos,
    totalMarkers = reaper.GetTakeNumStretchMarkers(take),
  }
end

function handlers.get_stretch_markers(params)
  local track, item, err = get_media_item(params)
  if err then return nil, err end

  local take = reaper.GetActiveTake(item)
  if not take then return nil, "Item has no active take" end

  local count = reaper.GetTakeNumStretchMarkers(take)
  local markers = {}

  for i = 0, count - 1 do
    local _, pos, src_pos = reaper.GetTakeStretchMarker(take, i)
    markers[#markers + 1] = {
      index = i,
      position = pos,
      sourcePosition = src_pos,
    }
  end

  return { trackIndex = params.trackIndex, itemIndex = params.itemIndex, markers = markers, total = count }
end

function handlers.delete_stretch_marker(params)
  local track, item, err = get_media_item(params)
  if err then return nil, err end

  local marker_idx = params.markerIndex
  if marker_idx == nil then return nil, "markerIndex required" end

  local take = reaper.GetActiveTake(item)
  if not take then return nil, "Item has no active take" end

  local count = reaper.GetTakeNumStretchMarkers(take)
  if marker_idx >= count then
    return nil, "Marker index " .. marker_idx .. " out of range (item has " .. count .. " markers)"
  end

  reaper.Undo_BeginBlock()
  reaper.DeleteTakeStretchMarkers(take, marker_idx, 1)
  reaper.Undo_EndBlock("MCP: Delete stretch marker", -1)

  reaper.UpdateItemInProject(item)
  reaper.UpdateArrange()

  return { success = true, totalMarkers = reaper.GetTakeNumStretchMarkers(take) }
end

-- =============================================================================
-- FX Enable / Offline
-- =============================================================================

function handlers.set_fx_enabled(params)
  local track = reaper.GetTrack(0, params.trackIndex)
  if not track then return nil, "Track " .. params.trackIndex .. " not found" end
  local fx_count = reaper.TrackFX_GetCount(track)
  if params.fxIndex >= fx_count then
    return nil, "FX index " .. params.fxIndex .. " out of range (track has " .. fx_count .. " FX)"
  end
  reaper.Undo_BeginBlock()
  reaper.TrackFX_SetEnabled(track, params.fxIndex, params.enabled == 1)
  reaper.Undo_EndBlock(params.enabled == 1 and "MCP: Enable FX" or "MCP: Disable FX", -1)
  return { trackIndex = params.trackIndex, fxIndex = params.fxIndex, enabled = params.enabled == 1 }
end

function handlers.set_fx_offline(params)
  local track = reaper.GetTrack(0, params.trackIndex)
  if not track then return nil, "Track " .. params.trackIndex .. " not found" end
  local fx_count = reaper.TrackFX_GetCount(track)
  if params.fxIndex >= fx_count then
    return nil, "FX index " .. params.fxIndex .. " out of range (track has " .. fx_count .. " FX)"
  end
  reaper.Undo_BeginBlock()
  reaper.TrackFX_SetOffline(track, params.fxIndex, params.offline == 1)
  reaper.Undo_EndBlock(params.offline == 1 and "MCP: Set FX offline" or "MCP: Set FX online", -1)
  return { trackIndex = params.trackIndex, fxIndex = params.fxIndex, offline = params.offline == 1 }
end

-- =============================================================================
-- Composite batch tools
-- =============================================================================

function handlers.set_multiple_track_properties(params)
  local tracks_input = params.tracks
  if not tracks_input then return nil, "tracks array required" end

  local tracks = json_decode_array(tracks_input)
  if not tracks then return nil, "Failed to parse tracks array" end

  local updated = 0
  local errors = {}

  reaper.Undo_BeginBlock()

  for _, t in ipairs(tracks) do
    local track_idx = t.trackIndex
    if track_idx == nil then
      errors[#errors + 1] = "track entry missing trackIndex"
    else
      local track = reaper.GetTrack(0, track_idx)
      if not track then
        errors[#errors + 1] = "Track " .. track_idx .. " not found"
      else
        if t.volume ~= nil then
          reaper.SetMediaTrackInfo_Value(track, "D_VOL", from_db(t.volume))
        end
        if t.pan ~= nil then
          reaper.SetMediaTrackInfo_Value(track, "D_PAN", t.pan)
        end
        if t.mute ~= nil then
          reaper.SetMediaTrackInfo_Value(track, "B_MUTE", t.mute)
        end
        if t.solo ~= nil then
          reaper.SetMediaTrackInfo_Value(track, "I_SOLO", t.solo)
        end
        if t.recordArm ~= nil then
          reaper.SetMediaTrackInfo_Value(track, "I_RECARM", t.recordArm)
        end
        if t.phase ~= nil then
          reaper.SetMediaTrackInfo_Value(track, "B_PHASE", t.phase)
        end
        if t.input ~= nil then
          reaper.SetMediaTrackInfo_Value(track, "I_RECINPUT", t.input)
        end
        updated = updated + 1
      end
    end
  end

  reaper.Undo_EndBlock("MCP: Batch set " .. updated .. " track properties", -1)

  local result = { success = true, updated = updated, total = #tracks }
  if #errors > 0 then result.errors = errors end
  return result
end

function handlers.setup_fx_chain(params)
  local track_idx = params.trackIndex
  if track_idx == nil then return nil, "trackIndex required" end

  local plugins_input = params.plugins
  if not plugins_input then return nil, "plugins array required" end

  local plugins = json_decode_array(plugins_input)
  if not plugins then return nil, "Failed to parse plugins array" end

  local track = reaper.GetTrack(0, track_idx)
  if not track then return nil, "Track " .. track_idx .. " not found" end

  local added = 0
  local errors = {}
  local added_plugins = {}
  local written = {}

  reaper.Undo_BeginBlock()

  for i, plugin in ipairs(plugins) do
    local fx_name = plugin.fxName
    if not fx_name or fx_name == "" then
      errors[#errors + 1] = "plugin[" .. (i - 1) .. "] missing fxName"
    else
      local fx_idx = reaper.TrackFX_AddByName(track, fx_name, false, -1)
      if fx_idx < 0 then
        errors[#errors + 1] = "FX not found: " .. fx_name
      else
        -- Set enabled state if specified (default is enabled)
        if plugin.enabled ~= nil then
          reaper.TrackFX_SetEnabled(track, fx_idx, plugin.enabled == 1)
        end

        -- Set initial parameters if provided
        local param_errors = {}
        local param_values = {}
        -- Nested arrays arrive as JSON text from the fallback decoder
        local plugin_params = plugin.parameters and json_decode_array(plugin.parameters)
        if plugin_params then
          for _, p in ipairs(plugin_params) do
            if p.index ~= nil and p.value ~= nil then
              local was = reaper.TrackFX_GetParam(track, fx_idx, p.index)
              local ok = reaper.TrackFX_SetParam(track, fx_idx, p.index, p.value)
              if not ok then
                param_errors[#param_errors + 1] = "Failed to set param " .. p.index
              else
                param_values[#param_values + 1] = { index = p.index, was = was, asked = p.value }
                written[#written + 1] = { track = track, fxIndex = fx_idx, paramIndex = p.index, was = was, asked = p.value }
              end
            end
          end
        end
        local _, actual_name = reaper.TrackFX_GetFXName(track, fx_idx)
        added_plugins[#added_plugins + 1] = {
          pluginIndex = i - 1,
          fxName = actual_name or fx_name,
          fxIndex = fx_idx,
          parameters = #param_values > 0 and param_values or nil,
        }
        if #param_errors > 0 then
          for _, pe in ipairs(param_errors) do
            errors[#errors + 1] = fx_name .. ": " .. pe
          end
        end
        added = added + 1
      end
    end
  end

  ext.settle_fx(written)
  reaper.Undo_EndBlock("MCP: Setup FX chain (" .. added .. " plugins) on track " .. track_idx, -1)
  for _, plugin in ipairs(added_plugins) do
    for _, pv in ipairs(plugin.parameters or {}) do
      pv.value, pv.formatted, pv.unconfirmed = ext.read_fx_param(track, plugin.fxIndex, pv.index, pv.was, pv.asked)
      pv.was, pv.asked = nil, nil
    end
  end

  local result = {
    success = true,
    trackIndex = track_idx,
    added = added,
    total = #plugins,
    plugins = added_plugins,
  }
  if #errors > 0 then result.errors = errors end
  return result
end

function handlers.set_multiple_fx_parameters(params)
  local updates_input = params.updates
  if not updates_input then return nil, "updates array required" end

  local updates = json_decode_array(updates_input)
  if not updates then return nil, "Failed to parse updates array" end

  local updated = 0
  local errors = {}
  local written = {}

  reaper.Undo_BeginBlock()

  for _, u in ipairs(updates) do
    local track_idx = u.trackIndex
    local fx_idx = u.fxIndex
    local param_idx = u.paramIndex
    local value = u.value

    if u.unresolved then
      errors[#errors + 1] = "Track " .. tostring(track_idx) .. " fx " .. tostring(fx_idx) .. ": " .. u.unresolved
    elseif track_idx == nil or fx_idx == nil or param_idx == nil or value == nil then
      errors[#errors + 1] = "update entry missing trackIndex, fxIndex, paramIndex, or value"
    else
      local track = reaper.GetTrack(0, track_idx)
      if not track then
        errors[#errors + 1] = "Track " .. track_idx .. " not found"
      else
        local was = reaper.TrackFX_GetParam(track, fx_idx, param_idx)
        local ok = reaper.TrackFX_SetParam(track, fx_idx, param_idx, value)
        if not ok then
          errors[#errors + 1] = "Failed to set track " .. track_idx .. " fx " .. fx_idx .. " param " .. param_idx
        else
          updated = updated + 1
          written[updated] = { track = track, trackIndex = track_idx, fxIndex = fx_idx, paramIndex = param_idx, was = was, asked = value }
        end
      end
    end
  end

  ext.settle_fx(written)
  reaper.Undo_EndBlock("MCP: Batch set " .. updated .. " FX parameters", -1)

  -- Read back after all writes: one parameter can move another (a mode switch, a linked band)
  local parameters = {}
  local last = {} -- the last write of each parameter: only that one can still be on its way
  for i, w in ipairs(written) do last[w.trackIndex .. ":" .. w.fxIndex .. ":" .. w.paramIndex] = i end
  for i, w in ipairs(written) do
    local now, formatted, unconfirmed = ext.read_fx_param(w.track, w.fxIndex, w.paramIndex, w.was, w.asked)
    local final = last[w.trackIndex .. ":" .. w.fxIndex .. ":" .. w.paramIndex] == i
    if not final then unconfirmed = nil end
    local _, name = reaper.TrackFX_GetParamName(w.track, w.fxIndex, w.paramIndex, "")
    local differs = final and now ~= nil and math.abs(now - w.asked) > 1e-4 * math.max(1, math.abs(w.asked))
    parameters[i] = {
      trackIndex = w.trackIndex, fxIndex = w.fxIndex, paramIndex = w.paramIndex, name = name,
      value = now, formatted = formatted, unconfirmed = unconfirmed, asked = differs and w.asked or nil,
    }
  end

  local result = { success = true, updated = updated, total = #updates }
  if updated > 0 then result.parameters = parameters end
  if #errors > 0 then result.errors = errors end
  return result
end

-- =============================================================================
-- Plan executor — one bridge call, one undo block, all-or-nothing
-- =============================================================================

-- Custom: macros and scripts are only listed in reaper-kb.ini.
local function read_kb_ini()
  local f = io.open(reaper.GetResourcePath() .. "/reaper-kb.ini", "r")
  if not f then return "" end
  local text = f:read("*a")
  f:close()
  return text
end

local plan_ctx = { applied = {} }  -- idempotency keys of recently applied plans

function handlers.run_plan(params)
  if not plan_lib_ok then
    return nil, "mcp_plan_lib.lua is not installed next to mcp_bridge.lua — run `reaper-mcp setup` and restart the bridge (" .. tostring(plan_lib) .. ")"
  end
  plan_ctx.snapshot_save = function(name) return handlers.snapshot_save({ name = name }) end
  plan_ctx.settle_fx = ext.settle_fx
  plan_ctx.actions = actions_lib_ok and actions_lib or nil
  plan_ctx.kb_text = actions_lib_ok and read_kb_ini() or nil
  return plan_lib.run_plan(reaper, params, plan_ctx)
end

-- =============================================================================
-- Action proxy + selection setters (logic in mcp_actions_lib.lua)
-- =============================================================================

local function with_actions_lib(fn)
  if not actions_lib_ok then
    return nil, "mcp_actions_lib.lua is not installed next to mcp_bridge.lua — run `reaper-mcp setup` and restart the bridge (" .. tostring(actions_lib) .. ")"
  end
  local ok, res, err = pcall(fn)
  if not ok then return nil, tostring(res) end
  return res, err
end

-- Arrays arrive as JSON strings: the flat command parser cannot read nested arrays.
local function decode_list(value, field)
  if type(value) == "table" then return value end
  if type(value) ~= "string" or not plan_lib_ok then return nil, field .. " must be a JSON array" end
  local list, err = plan_lib.json_decode(value)
  if type(list) ~= "table" then return nil, field .. " is not a valid JSON array" .. (err and (" (" .. err .. ")") or "") end
  return list
end

function handlers.search_actions(params)
  return with_actions_lib(function() return actions_lib.search(reaper, params, read_kb_ini()) end)
end

function handlers.get_action(params)
  return with_actions_lib(function() return actions_lib.get(reaper, params, read_kb_ini()) end)
end

function handlers.run_action(params)
  return with_actions_lib(function() return actions_lib.run(reaper, params, read_kb_ini()) end)
end

function handlers.set_selected_tracks(params)
  return with_actions_lib(function()
    if not plan_lib_ok then return nil, "mcp_plan_lib.lua is not installed next to mcp_bridge.lua" end
    local refs, err = decode_list(params.tracks, "tracks")
    if not refs then return nil, err end
    return actions_lib.set_selected_tracks(reaper, refs, params.mode, plan_lib.resolve_track)
  end)
end

function handlers.get_selected_items(params)
  return with_actions_lib(function()
    return actions_lib.get_selected_items(reaper, params.offset, params.limit)
  end)
end

function handlers.set_selected_items(params)
  return with_actions_lib(function()
    local items, err = decode_list(params.items, "items")
    if not items then return nil, err end
    return actions_lib.set_selected_items(reaper, items, params.mode)
  end)
end

-- =============================================================================
-- Recording setup, fixed lanes and comping (logic in mcp_recording_lib.lua)
-- =============================================================================

do -- locals scoped to this block: the main chunk is near Lua's 200-locals limit
function ext.with_recording(fn)
  if ext.recording.load_error then
    return nil, "mcp_recording_lib.lua is not installed next to mcp_bridge.lua — run `reaper-mcp setup` and restart the bridge (" .. ext.recording.load_error .. ")"
  end
  if not plan_lib_ok then return nil, "mcp_plan_lib.lua is not installed next to mcp_bridge.lua" end
  local ok, res, err = pcall(fn)
  if not ok then return nil, tostring(res) end
  return res, err
end

-- Saved plugin state and extension commands (logic in mcp_fxstate_lib.lua / mcp_extensions_lib.lua).
-- State travels as files in the bridge folder, never in the command JSON: it is megabytes.
function ext.lib_call(key, fn, params, dir)
  local lib = ext[key]
  if lib.load_error then
    return nil, "mcp_" .. key .. "_lib.lua is not installed next to mcp_bridge.lua — run `reaper-mcp setup` and restart the bridge (" .. lib.load_error .. ")"
  end
  if not plan_lib_ok then return nil, "mcp_plan_lib.lua is not installed next to mcp_bridge.lua" end
  local ctx = {
    plan = plan_lib, dir = dir or bridge_dir, read = read_file, fxstate = ext.fxstate,
    write = function(path, text)
      local f, err = io.open(path, "wb")
      if not f then return nil, err end
      f:write(text)
      f:close()
      return true
    end,
  }
  local ok, res, err = pcall(lib[fn], reaper, params, ctx)
  if not ok then return nil, "Handler error: " .. tostring(res) end
  return res, err
end
function handlers.get_fx_state(params) return ext.lib_call("fxstate", "get_fx_state", params) end
function handlers.set_fx_state(params) return ext.lib_call("fxstate", "set_fx_state", params) end
function handlers.extension_call(params) return ext.lib_call("extensions", "call", params, bridge_dir .. "extensions/") end

-- A JSON-encoded value (number, array or object) from the flat parser
function ext.decode_json(value, field)
  if value == nil or type(value) == "table" or type(value) == "number" then return value end
  local v, err = plan_lib.json_decode(tostring(value))
  if v == nil then return nil, field .. " is not valid JSON" .. (err and (" (" .. err .. ")") or "") end
  return v
end

function handlers.get_record_setup(params)
  return ext.with_recording(function()
    return ext.recording.get_record_setup(reaper, { all = params.all == true or params.all == "true" })
  end)
end

function handlers.set_track_record(params)
  return ext.with_recording(function()
    local list, err = decode_list(params.tracks, "tracks")
    if not list then return nil, err end
    return ext.recording.set_track_record(reaper, list, plan_lib.resolve_track)
  end)
end

function handlers.set_record_mode(params)
  return ext.with_recording(function() return ext.recording.set_record_mode(reaper, params) end)
end

function handlers.get_track_lanes(params)
  return ext.with_recording(function() return ext.recording.get_track_lanes(reaper, params, plan_lib.resolve_track) end)
end

function handlers.set_track_lanes(params)
  return ext.with_recording(function()
    local p = { track = params.track, laneCount = params.laneCount }
    if params.fixedLanes ~= nil then p.fixedLanes = params.fixedLanes == true or params.fixedLanes == "true" end
    local err
    p.names, err = ext.decode_json(params.names, "names")
    if err then return nil, err end
    p.play, err = ext.decode_json(params.play, "play")
    if err then return nil, err end
    return ext.recording.set_track_lanes(reaper, p, plan_lib.resolve_track)
  end)
end

function handlers.comp_lanes(params)
  return ext.with_recording(function()
    local ranges, err = decode_list(params.ranges, "ranges")
    if not ranges then return nil, err end
    return ext.recording.comp_lanes(reaper, {
      track = params.track, ranges = ranges, crossfadeMs = params.crossfadeMs, name = params.name,
    }, plan_lib.resolve_track)
  end)
end
end

-- =============================================================================
-- Track structure + routing setters (logic in mcp_tracks_lib.lua)
-- =============================================================================

-- Resolve `params[field]` (index, name, GUID or "master") then run fn(track).
local function with_tracks_lib(fn)
  if not tracks_lib_ok then
    return nil, "mcp_tracks_lib.lua is not installed next to mcp_bridge.lua — run `reaper-mcp setup` and restart the bridge (" .. tostring(tracks_lib) .. ")"
  end
  if not plan_lib_ok then return nil, "mcp_plan_lib.lua is not installed next to mcp_bridge.lua" end
  local ok, res, err = pcall(fn)
  if not ok then return nil, tostring(res) end
  return res, err
end

local function track_param(params, field)
  local ref = params[field]
  if ref == nil then return nil, field .. " required" end
  local res, err = plan_lib.resolve_track(reaper, ref, {})
  if not res then return nil, field .. ": " .. err end
  return res.track
end

-- Run one structural edit in its own undo block, with a refreshed track list.
local function undoable(label, fn)
  reaper.Undo_BeginBlock()
  reaper.PreventUIRefresh(1)
  local ok, res, err = pcall(fn)
  reaper.PreventUIRefresh(-1)
  reaper.Undo_EndBlock("MCP: " .. label, -1)
  reaper.TrackList_AdjustWindows(false)
  reaper.UpdateArrange()
  if not ok then return nil, tostring(res) end
  return res, err
end

local function as_bool(v)
  if v == nil then return nil end
  return v == true or v == 1 or v == "true" or v == "1"
end

function handlers.add_track(params)
  return with_tracks_lib(function()
    return undoable("Add track", function() return tracks_lib.add_track(reaper, params) end)
  end)
end

function handlers.delete_track(params)
  return with_tracks_lib(function()
    local tr, err = track_param(params, "track")
    if not tr then return nil, err end
    return undoable("Delete track", function() return tracks_lib.delete_track(reaper, tr) end)
  end)
end

function handlers.move_track(params)
  return with_tracks_lib(function()
    local tr, err = track_param(params, "track")
    if not tr then return nil, err end
    return undoable("Move track", function() return tracks_lib.move_track(reaper, tr, params.toIndex) end)
  end)
end

function handlers.set_track_folder(params)
  return with_tracks_lib(function()
    local tr, err = track_param(params, "track")
    if not tr then return nil, err end
    return undoable("Set track folder", function() return tracks_lib.set_track_folder(reaper, tr, params) end)
  end)
end

function handlers.set_track_info(params)
  return with_tracks_lib(function()
    local tr, err = track_param(params, "track")
    if not tr then return nil, err end
    params.masterSend = as_bool(params.masterSend)
    return undoable("Set track info", function() return tracks_lib.set_track_info(reaper, tr, params) end)
  end)
end

function handlers.add_send(params)
  return with_tracks_lib(function()
    local src, e1 = track_param(params, "from")
    if not src then return nil, e1 end
    local dst, e2 = track_param(params, "to")
    if not dst then return nil, e2 end
    params.mute = as_bool(params.mute)
    return undoable("Add send", function() return tracks_lib.add_send(reaper, src, dst, params) end)
  end)
end

function handlers.add_hardware_output(params)
  return with_tracks_lib(function()
    local tr, err = track_param(params, "track")
    if not tr then return nil, err end
    params.mute = as_bool(params.mute)
    params.mono = as_bool(params.mono)
    return undoable("Add hardware output", function() return tracks_lib.add_hardware_output(reaper, tr, params) end)
  end)
end

function handlers.set_send(params)
  return with_tracks_lib(function()
    local tr, err = track_param(params, "track")
    if not tr then return nil, err end
    params.mute = as_bool(params.mute)
    params.mono = as_bool(params.mono)
    return undoable("Edit send", function() return tracks_lib.set_send(reaper, tr, params) end)
  end)
end

function handlers.remove_send(params)
  return with_tracks_lib(function()
    local tr, err = track_param(params, "track")
    if not tr then return nil, err end
    return undoable("Remove send", function() return tracks_lib.remove_send(reaper, tr, params) end)
  end)
end

function handlers.set_track_group(params)
  return with_tracks_lib(function()
    local tr, err = track_param(params, "track")
    if not tr then return nil, err end
    local roles, rerr = decode_list(params.roles, "roles")
    if not roles then return nil, rerr end
    params.roles = roles
    params.enable = as_bool(params.enable)
    return undoable("Set track group", function() return tracks_lib.set_track_group(reaper, tr, params) end)
  end)
end

-- get_track_routing keeps its fields and gains what the setters change:
-- send index/mode/channels, hardware outputs, master send, channel count.
do
  local base = handlers.get_track_routing
  handlers.get_track_routing = function(params)
    local res, err = base(params)
    if not res or not tracks_lib_ok then return res, err end
    local tr = reaper.GetTrack(0, params.trackIndex)
    local ok, extra = pcall(tracks_lib.routing, reaper, tr)
    if not ok then return res end
    for k, s in ipairs(res.sends or {}) do
      local x = extra.sends[k]
      if x then s.index, s.mode, s.srcChannel, s.destChannel = x.index, x.mode, x.srcChannel, x.destChannel end
    end
    for k, r in ipairs(res.receives or {}) do
      local x = extra.receives[k]
      if x then r.index, r.mode, r.srcChannel, r.destChannel = x.index, x.mode, x.srcChannel, x.destChannel end
    end
    res.hardwareOutputs = extra.hardwareOutputs
    res.masterSend = extra.masterSend
    res.channels = extra.channels
    return res
  end
end

-- =============================================================================
-- Project ops, tempo map and marker editing (logic in mcp_project_lib.lua)
-- =============================================================================

local function with_project_lib(fn)
  if not project_lib_ok then
    return nil, "mcp_project_lib.lua is not installed next to mcp_bridge.lua — run `reaper-mcp setup` and restart the bridge (" .. tostring(project_lib) .. ")"
  end
  local ok, res, err = pcall(fn)
  if not ok then return nil, tostring(res) end
  return res, err
end

-- Real file system for save/render checks.
local project_fs = {
  exists = function(path)
    local f = io.open(path, "rb")
    if f then f:close() return true end
    return false
  end,
  dir_exists = function(path)
    if os.rename(path, path) then return true end
    -- Windows refuses that while a file in the folder is open (always so for the project's own folder), and the
    -- error code of REAPER's os.rename is the one of an earlier failure. io.open's is right: a folder answers
    -- "permission denied" (13), a missing one "no such file" (2).
    local f, _, code = io.open(path, "rb")
    if f then f:close() end
    return f ~= nil or code == 13
  end,
  remove = function(path) os.remove(path) end,
}

function handlers.undo_project(params)
  return with_project_lib(function() return project_lib.undo(reaper) end)
end

function handlers.redo_project(params)
  return with_project_lib(function() return project_lib.redo(reaper) end)
end

function handlers.save_project(params)
  return with_project_lib(function() return project_lib.save(reaper, params, project_fs) end)
end

function handlers.get_render_settings(params)
  return with_project_lib(function() return project_lib.get_render(reaper) end)
end

function handlers.set_render_settings(params)
  return with_project_lib(function()
    local p, err = project_lib.decode_json_fields(params, plan_lib_ok and plan_lib.json_decode or function() return nil end)
    if not p then return nil, err end
    return project_lib.set_render(reaper, p, plan_lib_ok and plan_lib.resolve_track or nil)
  end)
end

function handlers.render_project(params)
  return with_project_lib(function()
    local p, err = project_lib.decode_json_fields(params, plan_lib_ok and plan_lib.json_decode or function() return nil end)
    if not p then return nil, err end
    return project_lib.render(reaper, p, project_fs, plan_lib_ok and plan_lib.resolve_track or nil)
  end)
end

function handlers.render_versions(params)
  if not plan_lib_ok then return nil, "mcp_plan_lib.lua is not installed next to mcp_bridge.lua — run `reaper-mcp setup`" end
  return with_project_lib(function()
    local p, err = project_lib.decode_json_fields(params, plan_lib.json_decode)
    if not p then return nil, err end
    return project_lib.render_versions(reaper, p, project_fs, plan_lib.resolve_track)
  end)
end

function handlers.get_project_settings(params)
  return with_project_lib(function() return project_lib.get_settings(reaper) end)
end

function handlers.set_project_settings(params)
  return with_project_lib(function() return project_lib.set_settings(reaper, params) end)
end

function handlers.add_tempo_marker(params)
  return with_project_lib(function() return project_lib.add_tempo_marker(reaper, params) end)
end

function handlers.edit_tempo_marker(params)
  return with_project_lib(function() return project_lib.edit_tempo_marker(reaper, params) end)
end

function handlers.delete_tempo_marker(params)
  return with_project_lib(function() return project_lib.delete_tempo_marker(reaper, params) end)
end

function handlers.set_project_tempo(params)
  return with_project_lib(function() return project_lib.set_tempo(reaper, params) end)
end

function handlers.edit_marker(params)
  return with_project_lib(function() return project_lib.edit_marker(reaper, params) end)
end

function handlers.edit_region(params)
  return with_project_lib(function() return project_lib.edit_region(reaper, params) end)
end

-- =============================================================================
-- Items, takes, take FX and FX housekeeping (logic in mcp_items_lib.lua)
-- =============================================================================

local items_fs = {
  exists = function(path) return reaper.file_exists(path) end,
  read = function(path) return read_file(path) end,
  write = function(path, text)
    local f, err = io.open(path, "w")
    if not f then return nil, err end
    f:write(text)
    f:close()
    return true
  end,
  mkdir = function(dir) reaper.RecursiveCreateDirectory(dir, 0) end,
  list = function(dir)
    local files, dirs = {}, {}
    -- Index -1 drops REAPER's cached listing so new files show up.
    reaper.EnumerateFiles(dir, -1)
    reaper.EnumerateSubdirectories(dir, -1)
    local i = 0
    while true do
      local f = reaper.EnumerateFiles(dir, i)
      if not f then break end
      files[#files + 1] = f
      i = i + 1
    end
    i = 0
    while true do
      local d = reaper.EnumerateSubdirectories(dir, i)
      if not d then break end
      dirs[#dirs + 1] = d
      i = i + 1
    end
    return files, dirs
  end,
}

local function with_items_lib(name, params)
  if not items_lib_ok then
    return nil, "mcp_items_lib.lua is not installed next to mcp_bridge.lua — run `reaper-mcp setup` and restart the bridge (" .. tostring(items_lib) .. ")"
  end
  if not plan_lib_ok then return nil, "mcp_plan_lib.lua is not installed next to mcp_bridge.lua" end
  local ok, res, err = pcall(items_lib[name], reaper, params, { plan = plan_lib, fs = items_fs })
  if not ok then return nil, tostring(res) end
  return res, err
end

function handlers.insert_audio_file(params) return with_items_lib("insert_audio_file", params) end
function handlers.insert_stem_tracks(params)
  -- files travels as a JSON string (the bridge decodes only the top level)
  if type(params.files) == "string" and plan_lib_ok then
    local ok, files = pcall(plan_lib.json_decode, params.files)
    params.files = ok and files or nil
  end
  return with_items_lib("insert_stems", params)
end
function handlers.list_takes(params) return with_items_lib("list_takes", params) end
function handlers.set_active_take(params) return with_items_lib("set_active_take", params) end
function handlers.get_take_fx(params) return with_items_lib("get_take_fx", params) end
function handlers.add_take_fx(params) return with_items_lib("add_take_fx", params) end
function handlers.remove_take_fx(params) return with_items_lib("remove_take_fx", params) end
function handlers.set_take_fx_parameter(params) return with_items_lib("set_take_fx_parameter", params) end
function handlers.get_item_appearance(params) return with_items_lib("get_item_appearance", params) end
function handlers.set_item_color(params) return with_items_lib("set_item_color", params) end
function handlers.set_item_fades(params) return with_items_lib("set_item_fades", params) end
function handlers.move_fx(params) return with_items_lib("move_fx", params) end
function handlers.copy_fx(params) return with_items_lib("copy_fx", params) end
function handlers.rename_fx(params) return with_items_lib("rename_fx", params) end
function handlers.save_fx_chain(params) return with_items_lib("save_fx_chain", params) end
function handlers.load_fx_chain(params) return with_items_lib("load_fx_chain", params) end
function handlers.list_fx_chains(params) return with_items_lib("list_fx_chains", params) end
function handlers.save_track_template(params) return with_items_lib("save_track_template", params) end
function handlers.insert_track_template(params) return with_items_lib("insert_track_template", params) end
function handlers.list_track_templates(params) return with_items_lib("list_track_templates", params) end

-- =============================================================================
-- Selection & Navigation
-- =============================================================================

function handlers.get_selected_tracks(params)
  -- The *2 variants include the master (IP_TRACKNUMBER -1 -> index -1).
  local count = reaper.CountSelectedTracks2(0, true)
  local tracks = {}
  for i = 0, count - 1 do
    local track = reaper.GetSelectedTrack2(0, i, true)
    local num = reaper.GetMediaTrackInfo_Value(track, "IP_TRACKNUMBER")
    local idx = num == -1 and -1 or num - 1
    local _, name = reaper.GetTrackName(track)
    tracks[#tracks + 1] = { index = idx, name = name }
  end
  return { tracks = tracks, count = count }
end

function handlers.get_time_selection(params)
  local start_pos, end_pos = reaper.GetSet_LoopTimeRange(false, false, 0, 0, false)
  local out = {
    start = start_pos,
    ["end"] = end_pos,
    length = end_pos - start_pos,
    hasSelection = end_pos > start_pos,
  }
  return ext.navigator and ext.navigator.add_bars(reaper, out, { startBar = start_pos, endBar = end_pos }) or out
end

function handlers.set_time_selection(params)
  if params.start == nil then return nil, "start required" end
  if params["end"] == nil then return nil, "end required" end
  reaper.Undo_BeginBlock()
  reaper.GetSet_LoopTimeRange(true, false, params.start, params["end"], false)
  reaper.Undo_EndBlock("MCP: Set time selection", -1)
  return { start = params.start, ["end"] = params["end"] }
end

-- =============================================================================
-- Markers & Regions
-- =============================================================================

function handlers.list_markers(params)
  local _, num_markers, num_regions = reaper.CountProjectMarkers(0)
  local total = num_markers + num_regions
  local markers = {}
  for i = 0, total - 1 do
    local _, isrgn, pos, rgnend, name, markrgnindexnumber, color = reaper.EnumProjectMarkers3(0, i)
    if not isrgn then
      markers[#markers + 1] = {
        index = markrgnindexnumber,
        name = name,
        position = pos,
        color = color,
      }
    end
  end
  return { markers = markers, count = #markers }
end

function handlers.list_regions(params)
  local _, num_markers, num_regions = reaper.CountProjectMarkers(0)
  local total = num_markers + num_regions
  local regions = {}
  for i = 0, total - 1 do
    local _, isrgn, pos, rgnend, name, markrgnindexnumber, color = reaper.EnumProjectMarkers3(0, i)
    if isrgn then
      regions[#regions + 1] = {
        index = markrgnindexnumber,
        name = name,
        start = pos,
        ["end"] = rgnend,
        length = rgnend - pos,
        color = color,
      }
    end
  end
  return { regions = regions, count = #regions }
end

function handlers.add_marker(params)
  if params.position == nil then return nil, "position required" end
  local color = params.color or 0
  local name = params.name or ""
  reaper.Undo_BeginBlock()
  local idx = reaper.AddProjectMarker2(0, false, params.position, 0, name, -1, color)
  if idx < 0 then
    reaper.Undo_EndBlock("MCP: Add marker (failed)", -1)
    return nil, "Failed to add marker"
  end
  reaper.Undo_EndBlock("MCP: Add marker", -1)
  return { index = idx, position = params.position, name = name }
end

function handlers.add_region(params)
  if params.start == nil then return nil, "start required" end
  if params["end"] == nil then return nil, "end required" end
  local color = params.color or 0
  local name = params.name or ""
  reaper.Undo_BeginBlock()
  local idx = reaper.AddProjectMarker2(0, true, params.start, params["end"], name, -1, color)
  if idx < 0 then
    reaper.Undo_EndBlock("MCP: Add region (failed)", -1)
    return nil, "Failed to add region"
  end
  reaper.Undo_EndBlock("MCP: Add region", -1)
  return { index = idx, start = params.start, ["end"] = params["end"], name = name }
end

function handlers.delete_marker(params)
  if params.markerIndex == nil then return nil, "markerIndex required" end
  reaper.Undo_BeginBlock()
  -- DeleteProjectMarker takes (proj, markrgnindexnumber, isrgn)
  local deleted = reaper.DeleteProjectMarker(0, params.markerIndex, false)
  if not deleted then
    reaper.Undo_EndBlock("MCP: Delete marker (failed)", -1)
    return nil, "Marker " .. params.markerIndex .. " not found"
  end
  reaper.Undo_EndBlock("MCP: Delete marker", -1)
  return { success = true }
end

function handlers.delete_region(params)
  if params.regionIndex == nil then return nil, "regionIndex required" end
  reaper.Undo_BeginBlock()
  local deleted = reaper.DeleteProjectMarker(0, params.regionIndex, true)
  if not deleted then
    reaper.Undo_EndBlock("MCP: Delete region (failed)", -1)
    return nil, "Region " .. params.regionIndex .. " not found"
  end
  reaper.Undo_EndBlock("MCP: Delete region", -1)
  return { success = true }
end

-- =============================================================================
-- Tempo Map
-- =============================================================================

function handlers.get_tempo_map(params)
  local count = reaper.CountTempoTimeSigMarkers(0)
  local markers = {}
  for i = 0, count - 1 do
    local _, timepos, measurepos, beatpos, bpm, timesig_num, timesig_denom, lineartempo = reaper.GetTempoTimeSigMarker(0, i)
    markers[#markers + 1] = {
      index = i,
      position = timepos,
      bpm = bpm,
      timeSigNumerator = timesig_num,
      timeSigDenominator = timesig_denom,
      linearTempo = lineartempo,
    }
  end
  -- If no markers, return the project tempo as the single entry
  if count == 0 then
    local bpm = reaper.Master_GetTempo()
    local num, denom = reaper.TimeMap_GetTimeSigAtTime(0, 0)
    markers[1] = {
      index = 0,
      position = 0,
      bpm = bpm,
      timeSigNumerator = num,
      timeSigDenominator = denom,
      linearTempo = false,
    }
  end
  return { markers = markers, count = #markers }
end

-- =============================================================================
-- Envelopes / Automation
-- =============================================================================

-- Points, creation and automation items: logic in mcp_envelopes_lib.lua. One table, not
-- separate locals: the bridge's main chunk is at Lua's 200-locals limit.
local env_ext = {}
env_ext.ok, env_ext.lib = pcall(dofile, script_dir .. "mcp_envelopes_lib.lua")

function env_ext.run(name, params, ...)
  if not env_ext.ok then
    return nil, "mcp_envelopes_lib.lua is not installed next to mcp_bridge.lua — run `reaper-mcp setup` and restart the bridge (" .. tostring(env_ext.lib) .. ")"
  end
  local ok, res, err = pcall(env_ext.lib[name], reaper, params, ...)
  if not ok then return nil, "Handler error: " .. tostring(res) end
  return res, err
end

-- A JSON array param arrives as a string (or, from some clients, already decoded)
function env_ext.list(v)
  if type(v) == "table" then return v end
  if type(v) ~= "string" then return nil end
  return json_decode_array(v)
end

function handlers.get_track_envelopes(params) return env_ext.run("list_envelopes", params) end

-- Internal (correct_vocal_pitch): an item's take Pitch envelope. Not logged; the tool logs its own result.
handlers["_get_take_pitch"] = function(params) return env_ext.run("take_pitch_info", params) end
handlers["_set_take_pitch"] = function(params)
  local points = env_ext.list(params.points)
  if not points then return nil, "Failed to parse points JSON" end
  return env_ext.run("set_take_pitch", params, points)
end

handlers["_pitch_lane_write"] = function(params)
  local notes = env_ext.list(params.notes)
  if not notes then return nil, "Failed to parse notes JSON" end
  return env_ext.run("pitch_lane_write", params, notes)
end
handlers["_pitch_lane_read"] = function(params) return env_ext.run("pitch_lane_read", params) end
handlers["_pitch_lane_apply"] = function(params) return env_ext.run("pitch_lane_apply", params) end

function handlers.get_envelope_points(params) return env_ext.run("get_points", params) end

function handlers.insert_envelope_point(params)
  return env_ext.run("insert_points", params, {
    { time = params.time, value = params.value, db = params.db, shape = params.shape, tension = params.tension },
  })
end

function handlers.insert_envelope_points(params)
  local points = env_ext.list(params.points)
  if not points then return nil, "Failed to parse points JSON" end
  return env_ext.run("insert_points", params, points)
end

function handlers.edit_envelope_points(params)
  local points = env_ext.list(params.points)
  if not points then return nil, "Failed to parse points JSON" end
  return env_ext.run("edit_points", params, points)
end

function handlers.delete_envelope_point(params) return env_ext.run("delete_point", params) end

function handlers.create_track_envelope(params) return env_ext.run("create", params) end

-- Mixing depth (mcp_mixing_lib.lua): automation modes, FX parameter modulation, pins,
-- monitoring FX, freeze / render in place, stretch markers. Nested params arrive as JSON strings.
-- Lib wrappers added since the main chunk reached the 200-locals limit live here, one field each
ext.mix = {}
ext.mix.ok, ext.mix.lib = pcall(dofile, script_dir .. "mcp_mixing_lib.lua")

function ext.mix.decode(v)
  if type(v) ~= "string" then return v end
  local ok, res = pcall(plan_lib.json_decode, v)
  if ok then return res end
  return nil
end

function ext.mix.run(name, ...)
  if not ext.mix.ok then
    return nil, "mcp_mixing_lib.lua is not installed next to mcp_bridge.lua — run `reaper-mcp setup` and restart the bridge (" .. tostring(ext.mix.lib) .. ")"
  end
  local ok, res, err = pcall(ext.mix.lib[name], reaper, ...)
  if not ok then return nil, "Handler error: " .. tostring(res) end
  return res, err
end

function ext.mix.tracks(params)
  params.tracks = ext.mix.decode(params.tracks)
  return params
end

function handlers.set_automation_mode(params)
  return ext.mix.run("set_automation_mode", plan_lib.resolve_track, ext.mix.tracks(params))
end
function handlers.get_fx_param_modulation(params) return ext.mix.run("get_modulation", params) end
function handlers.set_fx_param_modulation(params)
  return ext.mix.run("set_modulation", params, {
    enabled = params.enabled, baseline = params.baseline,
    lfo = ext.mix.decode(params.lfo), audio = ext.mix.decode(params.audio), link = ext.mix.decode(params.link),
  })
end
function handlers.get_fx_pins(params) return ext.mix.run("get_pins", params) end
function handlers.set_fx_pins(params)
  return ext.mix.run("set_pins", params, ext.mix.decode(params.inputs), ext.mix.decode(params.outputs))
end
function handlers.list_monitoring_fx() return ext.mix.run("list_monitoring_fx") end
function handlers.add_monitoring_fx(params) return ext.mix.run("add_monitoring_fx", params, ext.mix.decode(params.params)) end
function handlers.set_monitoring_fx(params) return ext.mix.run("set_monitoring_fx", params, ext.mix.decode(params.params)) end
function handlers.remove_monitoring_fx(params) return ext.mix.run("remove_monitoring_fx", params) end
function handlers.freeze_tracks(params) return ext.mix.run("freeze_tracks", plan_lib.resolve_track, ext.mix.tracks(params)) end
function handlers.unfreeze_tracks(params) return ext.mix.run("unfreeze_tracks", plan_lib.resolve_track, ext.mix.tracks(params)) end
function handlers.apply_fx_to_items(params) return ext.mix.run("apply_fx_to_items", params, ext.mix.decode(params.items)) end
function handlers.add_stretch_markers(params) return ext.mix.run("add_stretch_markers", params, ext.mix.decode(params.markers)) end
function handlers.quantize_audio(params) return ext.mix.run("quantize_stretch", params, ext.mix.decode(params.hits)) end
function handlers.edit_stretch_markers(params) return ext.mix.run("edit_stretch_markers", params, ext.mix.decode(params.edits)) end
function handlers.align_audio_to_guide(params) return ext.mix.run("align_stretch", params, ext.mix.decode(params.pairs)) end

function handlers.set_envelope_properties(params)
  local track = reaper.GetTrack(0, params.trackIndex)
  if not track then return nil, "Track " .. params.trackIndex .. " not found" end
  local env_count = reaper.CountTrackEnvelopes(track)
  if params.envelopeIndex >= env_count then
    return nil, "Envelope index " .. params.envelopeIndex .. " out of range (track has " .. env_count .. " envelopes)"
  end
  local env = reaper.GetTrackEnvelope(track, params.envelopeIndex)

  reaper.Undo_BeginBlock()

  if reaper.BR_EnvAlloc then
    -- SWS extension available: use BR_Env* functions
    -- BR_EnvSetProperties needs active, visible, armed, inLane, laneHeight, defaultShape and
    -- faderScaling; pass the current values back for everything not being changed.
    local br_env = reaper.BR_EnvAlloc(env, false)
    local cur = { reaper.BR_EnvGetProperties(br_env) }
    local function pick(v, current) if v == nil then return current end return v end
    local args = {
      pick(params.active, cur[1]), pick(params.visible, cur[2]), pick(params.armed, cur[3]),
      cur[4], cur[5], cur[6], cur[11],
    }
    local n = 7
    if cur[12] ~= nil then n = 8; args[8] = cur[12] end -- automationItemsOptions (newer SWS)
    reaper.BR_EnvSetProperties(br_env, table.unpack(args, 1, n))
    reaper.BR_EnvFree(br_env, true) -- commit=true
  else
    -- Fallback: modify envelope state chunk directly
    local _, chunk = reaper.GetEnvelopeStateChunk(env, "", false)
    if params.active ~= nil then
      local val = params.active and "1" or "0"
      chunk = chunk:gsub("ACT %d", "ACT " .. val)
    end
    if params.visible ~= nil then
      local val = params.visible and "1" or "0"
      chunk = chunk:gsub("VIS %d", "VIS " .. val)
    end
    if params.armed ~= nil then
      local val = params.armed and "1" or "0"
      chunk = chunk:gsub("ARM %d", "ARM " .. val)
    end
    reaper.SetEnvelopeStateChunk(env, chunk, false)
  end

  reaper.Undo_EndBlock("MCP: Set envelope properties", -1)

  reaper.TrackList_AdjustWindows(false)
  reaper.UpdateArrange()

  local _, name = reaper.GetEnvelopeName(env)
  -- Re-read properties
  local active, visible, armed = true, true, false
  if reaper.BR_EnvAlloc then
    local br_env = reaper.BR_EnvAlloc(env, false)
    active, visible, armed = reaper.BR_EnvGetProperties(br_env)
    reaper.BR_EnvFree(br_env, false)
  end
  return {
    trackIndex = params.trackIndex,
    envelopeIndex = params.envelopeIndex,
    name = name,
    active = active,
    visible = visible,
    armed = armed,
  }
end

function handlers.clear_envelope(params)
  return env_ext.run("remove_range", { trackIndex = params.trackIndex, envelopeIndex = params.envelopeIndex,
    automationItemIndex = params.automationItemIndex }, "MCP: Clear envelope")
end

function handlers.remove_envelope_points(params)
  return env_ext.run("remove_range", params, "MCP: Remove envelope points")
end

function handlers.list_automation_items(params) return env_ext.run("list_items", params) end

function handlers.insert_automation_item(params)
  local points
  if params.points ~= nil then
    points = env_ext.list(params.points)
    if not points then return nil, "Failed to parse points JSON" end
  end
  return env_ext.run("insert_item", params, points)
end

function handlers.set_automation_item(params) return env_ext.run("set_item", params) end

function handlers.delete_automation_item(params) return env_ext.run("delete_item", params) end

-- =============================================================================
-- MIDI composition: quantize, transform, file import, pitch profile
-- =============================================================================

-- Logic in mcp_midi_lib.lua; one table for the 200-locals limit. Nested params (note
-- indexes, the velocity/humanize/length objects, an import's tracks) travel as JSON strings.
ext.midi = {}
ext.midi.ok, ext.midi.lib = pcall(dofile, script_dir .. "mcp_midi_lib.lua")

function ext.midi.run(name, params)
  if not ext.midi.ok then
    return nil, "mcp_midi_lib.lua is not installed next to mcp_bridge.lua — run `reaper-mcp setup` and restart the bridge (" .. tostring(ext.midi.lib) .. ")"
  end
  local p = {}
  for k, v in pairs(params) do p[k] = v end
  for _, k in ipairs({ "notes", "velocity", "humanize", "length", "tracks" }) do
    if type(p[k]) == "string" then
      if not plan_lib_ok then return nil, "mcp_plan_lib.lua is not installed — run `reaper-mcp setup`" end
      local val, err = plan_lib.json_decode(p[k])
      if type(val) ~= "table" then return nil, k .. " is not valid JSON" .. (err and (" (" .. tostring(err) .. ")") or "") .. " — nothing changed" end
      p[k] = val
    end
  end
  local ok, res, err = pcall(ext.midi.lib[name], reaper, p)
  if not ok then return nil, "Handler error: " .. tostring(res) end
  return res, err
end

function handlers.quantize_midi(params) return ext.midi.run("quantize", params) end
function handlers.transform_midi(params) return ext.midi.run("transform", params) end
function handlers.import_midi_file(params) return ext.midi.run("import", params) end
-- Internal (detect_key on a MIDI track): not logged, not counted. Pause still refuses it,
-- since it answers an agent's tool call (a read, so read-only mode allows it)
handlers["_midi_pitch_profile"] = function(params) return ext.midi.run("pitch_profile", params) end
-- Internal, likewise: detect_chords' bar/beat grid (+ MIDI profiles), and an item's range (itemIndex)
handlers["_chord_grid"] = function(params) return ext.midi.run("chord_grid", params) end
handlers["_item_range"] = function(params) return ext.midi.run("item_range", params) end

-- =============================================================================
-- Arrangement: copy items, insert/remove time, copy a section, process items
-- =============================================================================

-- Logic in mcp_arrange_lib.lua (one table, like env_ext: the main chunk is at the locals limit)
ext.arrange = {}
ext.arrange.ok, ext.arrange.lib = pcall(dofile, script_dir .. "mcp_arrange_lib.lua")
plan_ctx.arrange = ext.arrange.ok and ext.arrange.lib or nil

-- `items` / `tracks` arrive as JSON strings (the bridge decodes only the top level)
function ext.arrange.run(name, params)
  if not ext.arrange.ok then
    return nil, "mcp_arrange_lib.lua is not installed next to mcp_bridge.lua — run `reaper-mcp setup` and restart the bridge (" .. tostring(ext.arrange.lib) .. ")"
  end
  for _, key in ipairs({ "items", "tracks" }) do
    if type(params[key]) == "string" then
      if not plan_lib_ok then return nil, "mcp_plan_lib.lua is not installed next to mcp_bridge.lua" end
      local ok, v = pcall(plan_lib.json_decode, params[key])
      if not ok or type(v) ~= "table" then return nil, key .. " is not a JSON array — nothing changed" end
      params[key] = v
    end
  end
  local ok, res, err = pcall(ext.arrange.lib[name], reaper, params)
  if not ok then return nil, "Handler error: " .. tostring(res) end
  return res, err
end

function handlers.copy_media_items(params) return ext.arrange.run("copy_items", params) end

function handlers.insert_time(params) return ext.arrange.run("insert_time", params) end

function handlers.remove_time(params) return ext.arrange.run("remove_time", params) end

function handlers.copy_section(params) return ext.arrange.run("copy_section", params) end

function handlers.process_items(params) return ext.arrange.run("process_items", params) end

-- =============================================================================
-- Live MIDI output handlers
-- =============================================================================

-- Write a single 3-byte MIDI event to the MCPMidiEmitter gmem ring buffer.
-- status: fully-formed status byte (caller is responsible for ORing channel)
-- d1, d2: data bytes
-- Caller must have called reaper.gmem_attach("MCPMidiEmitter") before the
-- first write in a handler invocation — gmem_attach is not repeated here.
-- Lua is single-threaded relative to JSFX block boundaries; no lock needed.
-- IMPORTANT: slot bytes (2+slot*3) must be written BEFORE advancing write_head
-- (gmem[0]). The JSFX reads write_head first; advancing it early exposes an
-- incompletely-written slot to the audio thread.
local function write_midi_to_ring(status, d1, d2)
  local slot = math.floor(reaper.gmem_read(0)) % 16
  reaper.gmem_write(2 + slot*3 + 0, status)
  reaper.gmem_write(2 + slot*3 + 1, d1)
  reaper.gmem_write(2 + slot*3 + 2, d2)
  reaper.gmem_write(0, (slot + 1) % 16)
end

function handlers.send_midi_cc(params)
  local idx = params.trackIndex
  if idx == nil then return nil, "trackIndex required" end
  if params.cc == nil then return nil, "cc required" end
  if params.value == nil then return nil, "value required" end

  local track = reaper.GetTrack(0, idx)
  if not track then return nil, "Track " .. idx .. " not found" end

  local channel = math.max(0, math.min(15, math.floor(params.channel or 0)))
  local ok, err = ensure_jsfx_on_track(track, MCP_MIDI_EMITTER_FX_NAME)
  if not ok then return nil, err end

  reaper.gmem_attach("MCPMidiEmitter")
  -- status byte: 0xB0 = CC, OR with channel (0-15)
  write_midi_to_ring(0xB0 | channel, math.floor(params.cc), math.floor(params.value))

  -- timestampMs uses REAPER's internal high-resolution clock (not wall-clock epoch).
  -- Suitable for round-trip latency measurement within a session.
  return { sent = true, timestampMs = math.floor(reaper.time_precise() * 1000) }
end

function handlers.send_midi_pc(params)
  local idx = params.trackIndex
  if idx == nil then return nil, "trackIndex required" end
  if params.program == nil then return nil, "program required" end

  local track = reaper.GetTrack(0, idx)
  if not track then return nil, "Track " .. idx .. " not found" end

  local channel = math.max(0, math.min(15, math.floor(params.channel or 0)))
  local ok, err = ensure_jsfx_on_track(track, MCP_MIDI_EMITTER_FX_NAME)
  if not ok then return nil, err end

  reaper.gmem_attach("MCPMidiEmitter")

  -- Bank select CC0 (MSB) — use ~= nil so that bank byte value 0 is not dropped
  if params.bankMsb ~= nil then
    write_midi_to_ring(0xB0 | channel, 0, math.floor(params.bankMsb))
  end

  -- Bank select CC32 (LSB) — same nil-check rationale
  if params.bankLsb ~= nil then
    write_midi_to_ring(0xB0 | channel, 32, math.floor(params.bankLsb))
  end

  -- Program change: data2 is always 0 per MIDI 1.0 spec
  write_midi_to_ring(0xC0 | channel, math.floor(params.program), 0)

  return { sent = true, timestampMs = math.floor(reaper.time_precise() * 1000) }
end

function handlers.send_midi_note(params)
  local idx = params.trackIndex
  if idx == nil then return nil, "trackIndex required" end
  if params.pitch == nil then return nil, "pitch required" end
  if params.velocity == nil then return nil, "velocity required" end

  local track = reaper.GetTrack(0, idx)
  if not track then return nil, "Track " .. idx .. " not found" end

  local channel = math.max(0, math.min(15, math.floor(params.channel or 0)))
  local ok, err = ensure_jsfx_on_track(track, MCP_MIDI_EMITTER_FX_NAME)
  if not ok then return nil, err end

  local pitch    = math.floor(params.pitch)
  local velocity = math.floor(params.velocity)

  reaper.gmem_attach("MCPMidiEmitter")
  -- Write note-on event: status 0x90 = note-on, OR with channel
  write_midi_to_ring(0x90 | channel, pitch, velocity)

  -- Schedule deferred note-off if durationMs is provided
  if params.durationMs ~= nil then
    local deadline = reaper.time_precise() + (params.durationMs / 1000.0)
    local function note_off_callback()
      if reaper.time_precise() >= deadline then
        -- Re-attach gmem: deferred callbacks run outside the handler invocation.
        reaper.gmem_attach("MCPMidiEmitter")
        -- Write note-off event: status 0x80 = note-off, velocity 0
        write_midi_to_ring(0x80 | channel, pitch, 0)
      else
        reaper.defer(note_off_callback)
      end
    end
    reaper.defer(note_off_callback)
  end

  return { sent = true, timestampMs = math.floor(reaper.time_precise() * 1000) }
end

-- =============================================================================
-- render_track_to_wav / render_tracks_to_wav handlers
--
-- Render tracks' output (post-FX, post-fader) to temp WAVs for the analysis tools. The logic is in
-- mcp_render_lib.lua: it caches renders until the project changes, renders several tracks in one
-- pass and hands focus back after a render (REAPER's progress window takes it). One table, not
-- separate locals: the bridge's main chunk is at Lua's 200-locals limit.
--
-- render_track_to_wav params: trackIndex (-1 = master), startTime, endTime (seconds), commandId,
--   fresh (skip the cache), restoreFocus (false: leave focus where the render put it)
--   -> { trackIndex, trackName, wavPath, durationSeconds, sampleRate, channelCount,
--        playOffsetMs, phaseInverted, cached, cacheOwned }
-- render_tracks_to_wav: the same with trackIndices (JSON array) -> { tracks, rendered, cached }
-- =============================================================================

ext.render = {}
ext.render.ok, ext.render.lib = pcall(dofile, script_dir .. "mcp_render_lib.lua")

function ext.render.run(name, params)
  if not ext.render.ok then
    return nil, "mcp_render_lib.lua is not installed next to mcp_bridge.lua — run `reaper-mcp setup` and restart the bridge (" .. tostring(ext.render.lib) .. ")"
  end
  local ok, res, err = pcall(ext.render.lib[name], reaper, params)
  if not ok then return nil, "Handler error: " .. tostring(res) end
  return res, err
end

function handlers.render_track_to_wav(params)
  return ext.render.run("render_track", params)
end

function handlers.render_tracks_to_wav(params)
  local p = {}
  for k, v in pairs(params) do p[k] = v end
  -- Without CF_Json_Parse the command parser hands arrays over as a JSON string
  if type(params.trackIndices) == "string" then
    local list = {}
    for n in params.trackIndices:gmatch("%-?%d+") do list[#list + 1] = tonumber(n) end
    p.trackIndices = list
  end
  return ext.render.run("render_tracks", p)
end

-- =============================================================================
-- Bridge diagnostics handler
-- =============================================================================

-- Session ping from each MCP server (see apps/reaper-mcp-server/src/session.ts); the session itself
-- is recorded from the command's top-level fields in record_command
handlers["_session"] = function(params)
  return { ok = true }
end

-- A sidecar tool's result for the status page; recorded by record_command (record_tool_result)
handlers["_log_result"] = function(params)
  if type(params.command) ~= "string" then return nil, "command required" end
  return { logged = true }
end

handlers["_bridge_diagnostics"] = function(params)
  -- Compute defer interval stats from circular buffer
  local intervals = {}
  for i = 1, math.min(defer_count, defer_buf_size) do
    intervals[#intervals + 1] = defer_intervals[i]
  end
  table.sort(intervals)
  local n = #intervals
  local sum = 0
  for _, v in ipairs(intervals) do sum = sum + v end

  local scan_times = {}
  for i = 1, math.min(scan_count, defer_buf_size) do
    scan_times[#scan_times + 1] = scan_durations[i]
  end
  table.sort(scan_times)
  local sn = #scan_times
  local ssum = 0
  for _, v in ipairs(scan_times) do ssum = ssum + v end

  return {
    pollInterval = POLL_INTERVAL * 1000,
    deferCount = defer_count,
    scanCount = scan_count,
    deferIntervals = n > 0 and {
      count = n,
      avgMs = math.floor(sum / n * 1000 + 0.5) / 1000,
      minMs = math.floor(intervals[1] * 1000 * 1000 + 0.5) / 1000,
      maxMs = math.floor(intervals[n] * 1000 * 1000 + 0.5) / 1000,
      p50Ms = math.floor(intervals[math.floor(n * 0.5) + 1] * 1000 * 1000 + 0.5) / 1000,
      p95Ms = math.floor(intervals[math.floor(n * 0.95) + 1] * 1000 * 1000 + 0.5) / 1000,
    } or nil,
    scanDurations = sn > 0 and {
      count = sn,
      avgMs = math.floor(ssum / sn * 1000 + 0.5) / 1000,
      minMs = math.floor(scan_times[1] * 1000 * 1000 + 0.5) / 1000,
      maxMs = math.floor(scan_times[sn] * 1000 * 1000 + 0.5) / 1000,
    } or nil,
  }
end

-- =============================================================================
-- Status feed (read by the web UI: reaper_www_root/mcp_bridge.html)
-- =============================================================================
-- Published as JSON to non-persistent ExtState (in-memory, no disk IO). The UI
-- polls it through REAPER's web interface, so all rendering happens in the
-- browser, outside REAPER's main thread. Publishing is throttled and only
-- happens when something changed (plus a 1s liveness tick from the heartbeat).

local STATUS_SECTION = "MCPBridge"
local STATUS_RECENT_MAX = 50
local STATUS_MIN_PUBLISH_INTERVAL = 0.2

-- os.time() has 1s resolution; anchor time_precise() to it for ms timestamps
local epoch_offset = os.time() - reaper.time_precise()
local function now_ms()
  return math.floor((reaper.time_precise() + epoch_offset) * 1000)
end

local status = {
  startedAt = now_ms(),
  commands = 0,
  errors = 0,
  recent = {}, -- newest first
}
local status_dirty = true
local last_status_publish = 0

-- Agent sessions (one per MCP server process): commands carry sessionId/sessionDir/sessionClient,
-- and each server pings `_session` every 20s so idle agents still show as connected.
local SESSIONS_MAX = 20
local SESSION_FORGET_S = 3600
local sessions = {}

local function touch_session(cmd, ok, failed)
  local id = cmd.sessionId
  if type(id) ~= "string" or id == "" then return nil end
  local s = sessions[id]
  local t = now_ms()
  if not s then
    s = { id = id, first = t, commands = 0, errors = 0 }
    sessions[id] = s
  end
  s.last = t
  if type(cmd.sessionDir) == "string" and cmd.sessionDir ~= "" then s.dir = cmd.sessionDir end
  if type(cmd.sessionClient) == "string" and cmd.sessionClient ~= "" then s.client = cmd.sessionClient end
  s.ended = nil
  if ok ~= nil then
    s.commands = s.commands + 1
    if failed then s.errors = s.errors + 1 end
  end
  status_dirty = true
  return s
end

local function session_list()
  local list, cutoff = {}, now_ms() - SESSION_FORGET_S * 1000
  for id, s in pairs(sessions) do
    if s.last < cutoff then sessions[id] = nil else list[#list + 1] = s end
  end
  table.sort(list, function(a, b) return a.last > b.last end)
  for i = SESSIONS_MAX + 1, #list do
    sessions[list[i].id] = nil
    list[i] = nil
  end
  return list
end

-- Settings written by the status page through REAPER's web interface (/_/SET/EXTSTATE...).
-- cfg_paused is in-memory only (resets with REAPER); the others persist in reaper-extstate.ini.
-- cfg_autostart is read at REAPER's launch by the startup block setup writes into Scripts/__startup.lua.
local function cfg(key)
  return reaper.GetExtState(STATUS_SECTION, key) == "1"
end

-- Read-only mode lets agents inspect and audition but never change the project
local READONLY_PREFIXES = { "get_", "list_", "read_", "analyze_", "search_", "measure_" }
local READONLY_ALLOW = {
  snapshot_list = true, render_track_to_wav = true, render_tracks_to_wav = true,
  play = true, stop = true, set_cursor_position = true, set_time_selection = true,
}
-- `_` commands used to skip pause and read-only entirely. Housekeeping still does
-- (sessions, the page's tool log, diagnostics). Agent-facing internals do not:
-- reads pass read-only, writes do not, and pause refuses every one of them.
-- The phone's Navigator is the person, not an agent, so it is not held back either.
ext.housekeeping = {
  _session = true, _log_result = true, _bridge_diagnostics = true,
  _navigator_feed = true, _navigator_state = true, _navigator_transport = true, _navigator_render = true,
  _phone_remote = true,
}
ext.internal_reads = {
  _get_take_pitch = true, _pitch_lane_read = true,
  _midi_pitch_profile = true, _chord_grid = true, _item_range = true,
}
-- Writes whose dry run returns before the first write: read-only lets them through with dryRun == true exactly
ext.previews = { run_plan = true, _pitch_lane_apply = true }
local function readonly_allows(cmd_type)
  if type(cmd_type) ~= "string" then return false end
  if READONLY_ALLOW[cmd_type] or ext.housekeeping[cmd_type] or ext.internal_reads[cmd_type] then return true end
  for _, p in ipairs(READONLY_PREFIXES) do
    if cmd_type:sub(1, #p) == p then return true end
  end
  return false
end

-- Setup health and staleness, re-checked every 10s (cheap: one file read + a few stats)
-- Read at load: inside deferred callbacks get_action_context no longer describes this script's launch
local _, script_path, _, script_cmd_id = reaper.get_action_context()
local script_source = script_path and read_file(script_path)
local HEALTH_INTERVAL = 10
local last_health_check = -HEALTH_INTERVAL
local health = { sws = false, jsfx = true, outdated = false, autostart = false }
local JSFX_FILES = { "mcp_analyzer.jsfx", "mcp_lufs_meter.jsfx", "mcp_correlation_meter.jsfx", "mcp_crest_factor.jsfx", "mcp_midi_emitter.jsfx" }

local function check_health(now)
  if now - last_health_check < HEALTH_INTERVAL then return end
  last_health_check = now
  local fx_dir = reaper.GetResourcePath() .. "/Effects/reaper-mcp/"
  local missing = {}
  for _, f in ipairs(JSFX_FILES) do
    if not file_exists(fx_dir .. f) and not file_exists(fx_dir .. "Meters/" .. f) then missing[#missing + 1] = f end
  end
  local installed = script_path and read_file(script_path)
  local next_health = {
    sws = type(reaper.CF_GetSWSVersion) == "function",
    jsfx = #missing == 0,
    missingJsfx = #missing > 0 and missing or nil,
    -- The installed script changed under us (setup ran): this running copy is stale until restarted
    outdated = script_source ~= nil and installed ~= nil and installed ~= script_source,
    -- REAPER's startup script holds the block `reaper-mcp setup` writes (AUTOSTART_BLOCK in cli.ts), which
    -- starts the bridge with REAPER unless the page's cfg_autostart is "0"
    autostart = ((read_file(reaper.GetResourcePath() .. "/Scripts/__startup.lua") or "")
      :find("reaper-mcp: start the bridge with REAPER", 1, true)) ~= nil,
  }
  if next_health.sws ~= health.sws or next_health.jsfx ~= health.jsfx or next_health.outdated ~= health.outdated
    or next_health.autostart ~= health.autostart then
    status_dirty = true
  end
  health = next_health
end

-- Self-update and restart, requested from the status page with one click.
-- The page writes ExtState MCPBridge/request = "<update|restart>-<token>" through REAPER's web interface.
-- The token is random per run and only readable from the status feed: REAPER's web server sends no CORS
-- headers, so another website can fire a SET at localhost but can't read the token to make it count.
-- Updating runs <clone>/scripts/update.sh (git pull --ff-only + install.sh) detached, so REAPER never blocks;
-- `reaper-mcp setup` writes mcp_update.conf (clone path + node binary) next to this script.
math.randomseed(math.floor(reaper.time_precise() * 1e6) % 2147483647)
local control_token = string.format("%08x%08x", math.random(0, 0x7fffffff), math.random(0, 0x7fffffff))
local is_windows = (reaper.GetOS and reaper.GetOS() or ""):match("^Win") ~= nil
local UPDATE_LOG = bridge_dir .. "update.log"
local UPDATE_EXIT = bridge_dir .. "update.exit"
local SOURCE_CHANGES = bridge_dir .. "source_changes"
local update = nil -- { state = "running" | "failed" | "done", startedAt, log = { lines } }
local last_update_poll = 0

-- REAPER 7.03+: re-running this script stops it and starts the (possibly newer) installed copy
local can_restart = type(reaper.set_action_options) == "function" and type(script_cmd_id) == "number" and script_cmd_id > 0
-- Running the script again stops it (1: terminate when re-launched); only a restart the bridge asks for itself
-- adds 2 (then start again), so a user re-running mcp_bridge.lua turns it off instead of getting a new window
if can_restart then reaper.set_action_options(1) end

-- `reaper-mcp instance create` writes mcp_instance.conf (name=<n>) into a second REAPER's Scripts folder; the main
-- REAPER has none. Kept in `ext` because the main chunk is at Lua's 200-locals limit.
do
  local text = read_file(script_dir .. "mcp_instance.conf")
  local name = text and text:match("name=([%w%-]+)")
  ext.instance = name ~= "" and name or nil
end

local function update_config()
  local text = read_file(script_dir .. "mcp_update.conf")
  if not text then return nil end
  local conf = {}
  for key, value in text:gmatch("([%w_]+)=([^\r\n]*)") do conf[key] = value end
  -- An npm install (mode=npm) updates through `node <cli> update`; a clone through its scripts/update.sh
  if conf.mode == "npm" then
    if not conf.cli or conf.cli == "" or not file_exists(conf.cli) then return nil end
    return conf
  end
  if not conf.repo or conf.repo == "" or not file_exists(conf.repo .. "/scripts/update.sh") then return nil end
  return conf
end

local function restart_bridge(cause)
  log_event("bridge_restart", {})
  reaper.set_action_options(3)
  -- Nonpersistent ExtState survives the script restart, but not a REAPER restart.
  reaper.SetExtState(STATUS_SECTION, "restart_cause", cause, false)
  reaper.Main_OnCommand(script_cmd_id, 0)
end

local function shell_quote(s)
  return "'" .. s:gsub("'", "'\\''") .. "'"
end

-- kind "update": pull the latest version and reinstall; "rebuild": developers, build the working tree as it is
local function start_update(kind)
  if is_windows or (update and update.state == "running") then return end
  local conf = update_config()
  if not conf then return end
  os.remove(UPDATE_LOG)
  os.remove(UPDATE_EXIT)
  -- REAPER started from the Dock has a bare PATH: put the node that ran setup (and its pnpm/corepack) first
  local node_dir = conf.node and conf.node:match("^(.*)/[^/]+$")
  local path = (node_dir and (shell_quote(node_dir) .. ":") or "") .. "/opt/homebrew/bin:/usr/local/bin:$PATH"
  local job
  if conf.mode == "npm" then
    if kind == "rebuild" then return end
    job = "PATH=" .. path .. " " .. shell_quote(conf.node or "node") .. " " .. shell_quote(conf.cli) .. " update --bridge"
  else
    job = "cd " .. shell_quote(conf.repo) .. " && PATH=" .. path .. " ./scripts/update.sh" .. (kind == "rebuild" and " --rebuild" or "")
  end
  os.execute("( " .. job .. " < /dev/null > " .. shell_quote(UPDATE_LOG)
    .. " 2>&1; echo $? > " .. shell_quote(UPDATE_EXIT) .. " ) >/dev/null 2>&1 &")
  update = { kind = kind, state = "running", startedAt = now_ms(), log = {} }
  log_event("bridge_update_start", { kind = kind })
  status_dirty = true
end

-- Last lines of the update log, without colors or carriage-return progress redraws
local function update_log_tail(max)
  local text = read_file(UPDATE_LOG) or ""
  local lines = {}
  for line in text:gmatch("[^\n]+") do
    line = line:gsub("\27%[[%d;]*%a", ""):match("([^\r]*)\r*$") or ""
    if line:match("%S") then lines[#lines + 1] = line end
  end
  local tail = {}
  for i = math.max(1, #lines - max + 1), #lines do tail[#tail + 1] = lines[i] end
  return tail
end

-- Installing the Python sidecar from the page: the same detached-job pattern as the update above, one job at a
-- time, run as `node <cli> setup-sidecar --yes [part flag]` (the CLI an npm install or a built clone has).
-- Actions: sidecar (core + aesthetics), sidecarsep (adds stem separation), sidecarchords (adds the chord model),
-- sidecarlite (core only, without the 831 MB aesthetics model: what the voice preview needs).
-- One table, not locals: this chunk is close to Lua's 200-locals limit.
local sidecar_job = {
  log = bridge_dir .. "sidecar.log",
  exit = bridge_dir .. "sidecar.exit",
  flags = { sidecar = "", sidecarsep = " --with-separation", sidecarchords = " --with-chords", sidecarlite = " --without-aesthetics" },
  can = false, -- the CLI is known (set by refresh_update_config)
  state = nil, -- { kind, state = "running" | "done" | "failed", startedAt, log = { lines } }
  last_poll = 0,
}

function sidecar_job.cli(conf)
  if conf.cli and conf.cli ~= "" then return file_exists(conf.cli) and conf.cli or nil end
  local built = conf.repo and (conf.repo .. "/dist/apps/reaper-mcp-server/main.js")
  return built and file_exists(built) and built or nil
end

function sidecar_job.start(kind)
  local st = sidecar_job.state
  local flags = sidecar_job.flags[kind]
  if is_windows or flags == nil or (st and st.state == "running") then return end
  local conf = update_config()
  local cli = conf and sidecar_job.cli(conf)
  if not cli then return end
  os.remove(sidecar_job.log)
  os.remove(sidecar_job.exit)
  local node_dir = conf.node and conf.node:match("^(.*)/[^/]+$")
  local path = (node_dir and (shell_quote(node_dir) .. ":") or "") .. "/opt/homebrew/bin:/usr/local/bin:$PATH"
  local job = "PATH=" .. path .. " " .. shell_quote(conf.node or "node") .. " " .. shell_quote(cli) .. " setup-sidecar --yes" .. flags
  os.execute("( " .. job .. " < /dev/null > " .. shell_quote(sidecar_job.log)
    .. " 2>&1; echo $? > " .. shell_quote(sidecar_job.exit) .. " ) >/dev/null 2>&1 &")
  sidecar_job.state = { kind = kind, state = "running", startedAt = now_ms(), log = {} }
  log_event("bridge_sidecar_install_start", { kind = kind })
  status_dirty = true
end

-- The phone remote's server, detached like the jobs above; it stops by itself once remote.on no longer names its run,
-- or REAPER has quit ($PPID: the process this shell was started by)
function sidecar_job.start_remote(run)
  local conf = not is_windows and update_config() or nil
  local cli = conf and sidecar_job.cli(conf)
  if not cli then return false end
  os.execute("REAPER_RESOURCE_PATH=" .. shell_quote(reaper.GetResourcePath()) .. " nohup " .. shell_quote(conf.node or "node") .. " "
    .. shell_quote(cli) .. " remote --switched=" .. shell_quote(run) .. " --reaper-pid=$PPID < /dev/null > " .. shell_quote(bridge_dir .. "remote.log") .. " 2>&1 &")
  return true
end

function sidecar_job.poll(now)
  local st = sidecar_job.state
  if not st or st.state ~= "running" or now - sidecar_job.last_poll < 1 then return end
  sidecar_job.last_poll = now
  local text = read_file(sidecar_job.log) or ""
  local lines = {}
  for line in text:gmatch("[^\n]+") do
    line = line:gsub("\27%[[%d;]*%a", ""):match("([^\r]*)\r*$") or ""
    if line:match("%S") then lines[#lines + 1] = line end
  end
  local tail = {}
  for i = math.max(1, #lines - 7), #lines do tail[#tail + 1] = lines[i] end
  if #tail ~= #st.log or tail[#tail] ~= st.log[#st.log] then
    st.log = tail
    status_dirty = true
  end
  local code = read_file(sidecar_job.exit)
  if not code then return end
  local n = tonumber(code:match("%d+")) -- the shell creates the file before `echo` fills it
  if not n then return end
  st.state = n == 0 and "done" or "failed"
  log_event("bridge_sidecar_install_end", { state = st.state })
  status_dirty = true
end

local function check_control(now)
  local request = reaper.GetExtState(STATUS_SECTION, "request")
  if request and request ~= "" then
    reaper.DeleteExtState(STATUS_SECTION, "request", false)
    local action, token = request:match("^(%a+)%-(%x+)$")
    if token == control_token then
      -- One job at a time: an update replaces the CLI and scripts a sidecar install is running from
      local sc, installing = sidecar_job.state, false
      installing = sc ~= nil and sc.state == "running"
      if action == "update" or action == "rebuild" then
        if not installing then start_update(action) end
      elseif sidecar_job.flags[action] then
        if not (update and update.state == "running") then sidecar_job.start(action) end
      elseif action == "restart" and can_restart then restart_bridge(action) return
      elseif ext.remote and ext.remote.request(action, now) then status_dirty = true
      -- `reaper-mcp instance stop` off macOS: File: Quit REAPER (40004), which asks about unsaved changes itself.
      -- Only an instance obeys, so a stray request can never close the REAPER a person works in.
      elseif action == "quit" and ext.instance then log_event("bridge_quit", {}) reaper.Main_OnCommand(40004, 0) return end
    end
  end
  sidecar_job.poll(now)
  if not update or update.state ~= "running" or now - last_update_poll < 1 then return end
  last_update_poll = now
  local log = update_log_tail(12)
  if #log ~= #update.log or log[#log] ~= update.log[#update.log] then
    update.log = log
    status_dirty = true
  end
  local code = read_file(UPDATE_EXIT)
  if not code then return end
  code = tonumber(code:match("%d+"))
  -- exit 3 from `reaper-mcp update --bridge`: nothing newer to install, nothing changed
  update.state = code == 0 and "done" or code == 3 and "current" or "failed"
  if update.state == "done" then os.remove(SOURCE_CHANGES) end -- re-checked against the new install
  log_event("bridge_update_end", { exitCode = code })
  status_dirty = true
  -- If the installer replaced this script, load the new copy and tell the page why it restarted.
  if update.state == "done" and can_restart then
    local installed = script_path and read_file(script_path)
    if installed and installed ~= script_source then restart_bridge(update.kind) end
  end
end

-- What the status page may offer: published in the status feed together with the token
local can_update, conf_dev, update_source, last_can_update_check = false, false, "clone", -10
local function refresh_update_config()
  local now = reaper.time_precise()
  if now - last_can_update_check < 10 then return end
  last_can_update_check = now
  local conf = not is_windows and update_config() or nil
  can_update, conf_dev = conf ~= nil, conf ~= nil and conf.dev == "1"
  update_source = conf ~= nil and conf.mode == "npm" and "npm" or "clone"
  sidecar_job.can = conf ~= nil and sidecar_job.cli(conf) ~= nil
end

-- Developer mode: the page's toggle (cfg_dev "1"/"0") once chosen, else what setup detected (dev=1 in mcp_update.conf)
local function dev_mode()
  refresh_update_config()
  local v = reaper.GetExtState(STATUS_SECTION, "cfg_dev")
  if v == nil or v == "" then return conf_dev end
  return v == "1"
end

-- Developer mode: whether the clone has source files newer than the last install (setup rewrites
-- mcp_update.conf, so its mtime marks it). find runs detached every few seconds and leaves the first
-- match in SOURCE_CHANGES; git and the file walk stay off REAPER's main thread.
local SOURCE_CHECK_INTERVAL = 5
local source_changed, last_source_check = false, -SOURCE_CHECK_INTERVAL
local function check_source_changes(now)
  if is_windows or now - last_source_check < SOURCE_CHECK_INTERVAL or not dev_mode() or not can_update or update_source == "npm" then return end
  if update and update.state == "running" then return end
  last_source_check = now
  local changed = (read_file(SOURCE_CHANGES) or ""):match("%S") ~= nil
  if changed ~= source_changed then
    source_changed = changed
    status_dirty = true
  end
  local conf = update_config()
  if not conf then return end
  local tmp = shell_quote(SOURCE_CHANGES .. ".tmp")
  os.execute("( cd " .. shell_quote(conf.repo) .. " && find apps libs reaper knowledge scripts .claude package.json pnpm-lock.yaml"
    .. " \\( -name node_modules -o -name dist -o -name .nx -o -name __pycache__ -o -name .DS_Store -o -name '*.tsbuildinfo' -o -name '*.timestamp-*' \\) -prune"
    .. " -o -type f -newer " .. shell_quote(script_dir .. "mcp_update.conf") .. " -print -quit > " .. tmp .. " 2>/dev/null;"
    .. " mv " .. tmp .. " " .. shell_quote(SOURCE_CHANGES) .. " ) >/dev/null 2>&1 &")
end

local function control_status()
  refresh_update_config()
  return {
    token = control_token,
    canRestart = can_restart,
    canUpdate = can_update,
    restartCause = status.restartCause,
    -- Where releases come from: "npm" (an npm install updates itself) or "clone" (git pull)
    updateSource = update_source,
    -- This running copy is ReaPack's (Scripts/reaper-mcp/MCP Bridge/): ReaPack, not npm or git, updates the REAPER side
    reapack = script_path ~= nil and (script_path:gsub("\\", "/")):find("/Scripts/reaper-mcp/MCP Bridge/", 1, true) ~= nil,
    -- Developer mode: source changed since the last install, so Rebuild & reload has something to do
    changed = source_changed,
    update = update,
    -- The page may install the Python sidecar (setup-sidecar run detached), and how that run is going
    canInstallSidecar = sidecar_job.can,
    sidecar = sidecar_job.state,
    -- The page may list, restore and save snapshots (mcp_snapshots_ui_lib.lua)
    snapshots = snaps_lib_ok,
    -- The page keeps its LoreKit tokens in ~/.config/reaper-mcp (mcp_prefs_lib.lua)
    sharedTokens = ext.prefs ~= nil,
    -- The phone remote's switch (mcp_remote_lib.lua); absent where the bridge cannot start its server
    phoneRemote = ext.remote and sidecar_job.can and ext.remote.status() or nil,
  }
end

-- Installed FX for the status page's Plugins view, in ExtState MCPBridge/installed (in memory).
-- Re-enumerated every 60s (a few ms for ~2k plugins) and republished only when the list changed.
local INSTALLED_FX_INTERVAL = 60
local last_installed_fx = -INSTALLED_FX_INTERVAL
local installed_fx_signature

local function publish_installed_fx(now)
  if now - last_installed_fx < INSTALLED_FX_INTERVAL then return end
  last_installed_fx = now
  local list = enumerate_installed_fx()
  local rows, names = {}, {}
  for i, fx in ipairs(list or {}) do
    rows[i] = { n = fx.name, t = fx.type }
    names[i] = fx.name
  end
  local signature = (list and "1" or "0") .. "\n" .. table.concat(names, "\n")
  if signature == installed_fx_signature then return end
  installed_fx_signature = signature
  reaper.SetExtState(STATUS_SECTION, "installed", json_encode({ v = 1, supported = list ~= nil, fx = rows }), false)
end

-- FX used in the open project (track, master, input and take FX), in ExtState MCPBridge/used, so the
-- Plugins view can show which plugins this session relies on. Recounted at most every 2s and only when
-- the project changed (state change count or project tab); republished only when the counts changed.
local USED_FX_INTERVAL = 2
local last_used_fx = -USED_FX_INTERVAL
local used_fx_state, used_fx_signature

-- The plugin's own name ("VST3: Pro-Q 3 (FabFilter)"), not a renamed instance
local function original_fx_name(get_named, get_name, owner, i)
  local ok, name = get_named(owner, i, "fx_name")
  if ok and type(name) == "string" and name ~= "" then return name end
  local _, display = get_name(owner, i)
  return type(display) == "string" and display ~= "" and display or nil
end

local function count_project_fx()
  local counts = {}
  local function add(name) if name then counts[name] = (counts[name] or 0) + 1 end end
  local function track_fx(track)
    if not track then return end
    for i = 0, (reaper.TrackFX_GetCount(track) or 0) - 1 do
      add(original_fx_name(reaper.TrackFX_GetNamedConfigParm, reaper.TrackFX_GetFXName, track, i))
    end
    for i = 0, (reaper.TrackFX_GetRecCount(track) or 0) - 1 do
      add(original_fx_name(reaper.TrackFX_GetNamedConfigParm, reaper.TrackFX_GetFXName, track, 0x1000000 + i))
    end
  end
  track_fx(reaper.GetMasterTrack(0))
  for t = 0, (reaper.CountTracks(0) or 0) - 1 do track_fx(reaper.GetTrack(0, t)) end
  for it = 0, (reaper.CountMediaItems(0) or 0) - 1 do
    local item = reaper.GetMediaItem(0, it)
    for k = 0, (item and reaper.CountTakes(item) or 0) - 1 do
      local take = reaper.GetTake(item, k)
      for i = 0, (take and reaper.TakeFX_GetCount(take) or 0) - 1 do
        add(original_fx_name(reaper.TakeFX_GetNamedConfigParm, reaper.TakeFX_GetFXName, take, i))
      end
    end
  end
  return counts
end

local function publish_used_fx(now)
  if now - last_used_fx < USED_FX_INTERVAL then return end
  last_used_fx = now
  -- Parenthesised: exactly one value, even from an API stub that returns nothing
  local change_count = (reaper.GetProjectStateChangeCount(0))
  local state = tostring((reaper.EnumProjects(-1))) .. ":" .. tostring(change_count)
  -- An unknown change count (older REAPER, tests) means: recount every time
  if state == used_fx_state and change_count ~= nil then return end
  used_fx_state = state
  local counts = count_project_fx()
  local names = {}
  for name in pairs(counts) do names[#names + 1] = name end
  table.sort(names)
  local rows, parts = {}, {}
  for i, name in ipairs(names) do
    rows[i] = { n = name, c = counts[name] }
    parts[i] = name .. "=" .. counts[name]
  end
  local signature = table.concat(parts, "\n")
  if signature == used_fx_signature then return end
  used_fx_signature = signature
  reaper.SetExtState(STATUS_SECTION, "used", json_encode({ v = 1, fx = rows }), false)
end

-- Command timeline at three resolutions, keyed by absolute bucket id (epoch_ms // size).
-- Only buckets with commands exist, so idle time costs nothing.
-- Each bucket: { total, errors, slow (ok, >= HISTORY_SLOW_MS, not LONG_RUNNING), summed handler ms }.
-- The 10s tier is published live in ExtState `history`; the 1m and 10m tiers (for the page's
-- day and week ranges) in `history_long`, at most every 10s. All tiers persist in history.json,
-- saved every 30s and on exit, so the timeline survives a bridge or REAPER restart.
local HISTORY_TIERS = {
  { size = 10000, keep = 3600 * 1000 },
  { size = 60000, keep = 24 * 3600 * 1000 },
  { size = 600000, keep = 7 * 24 * 3600 * 1000 },
}
for _, tier in ipairs(HISTORY_TIERS) do tier.b = {} end
local HISTORY_SLOW_MS = 100
-- Commands whose duration is the work itself (renders, plugin loads, project IO, proxies that run
-- arbitrary work): never counted as slow. Mirrors LONG_RUNNING in apps/bridge-ui/src/lib/commands.ts.
local LONG_RUNNING = {}
for _, c in ipairs({
  "render_project", "render_track_to_wav", "render_tracks_to_wav", "render_versions", "run_plan", "run_action", "save_project", "undo_project",
  "redo_project", "add_fx", "add_take_fx", "setup_fx_chain", "copy_fx", "move_fx", "set_fx_offline",
  "set_fx_preset", "get_fx_preset_list", "list_available_fx", "load_fx_chain", "insert_track_template",
  "insert_audio_file", "snapshot_save", "snapshot_restore", "snapshot_edit",
  "analyze_track_offline", "analyze_audio_file", "measure_track_alignment", "verify_edit", "analyze_track_aesthetics",
  "detect_transients", "create_transient_automation", "detect_vocal_pitch", "correct_vocal_pitch", "create_pitch_lane", "insert_stem_tracks",
  "analyze_loudness_curve", "analyze_stereo_bands", "measure_masking", "separate_stems",
  "transcribe_voice_sketch",
  "freeze_tracks", "unfreeze_tracks", "apply_fx_to_items", "quantize_audio", "align_audio_to_guide", "detect_key", "detect_chords", "import_midi_file", "process_items",
}) do LONG_RUNNING[c] = true end
local HISTORY_MIN_PUBLISH_INTERVAL = 1.0
local HISTORY_LONG_PUBLISH_INTERVAL = 10
local HISTORY_SAVE_INTERVAL = 30
local HISTORY_FILE = bridge_dir .. "history.json"
local history_dirty, history_long_dirty, history_unsaved = false, false, false
-- Last command sequence number, saved with the timeline: the log alone forgets it after a week idle
local saved_seq = 0
local last_history_publish, last_history_long_publish, last_history_save =
  -HISTORY_MIN_PUBLISH_INTERVAL, -HISTORY_LONG_PUBLISH_INTERVAL, 0

local function record_history(handler_ms, ok, cmd_type, failed)
  local slow = ok and handler_ms >= HISTORY_SLOW_MS and not LONG_RUNNING[cmd_type]
  local t = now_ms()
  for _, tier in ipairs(HISTORY_TIERS) do
    local id = math.floor(t / tier.size)
    local b = tier.b[id]
    if not b then
      b = { 0, 0, 0, 0 }
      tier.b[id] = b
    end
    b[1] = b[1] + 1
    if failed then b[2] = b[2] + 1 end
    if slow then b[3] = b[3] + 1 end -- slow successes; errors counted apart
    b[4] = b[4] + handler_ms
  end
  history_dirty, history_long_dirty, history_unsaved = true, true, true
end

-- Rows `[bucketId, total, errors, slow, sumMs]`, oldest first; drops buckets older than the tier keeps
local function tier_rows(tier)
  local oldest = math.floor(now_ms() / tier.size) - tier.keep // tier.size + 1
  local ids = {}
  for id in pairs(tier.b) do
    if id < oldest then tier.b[id] = nil else ids[#ids + 1] = id end
  end
  table.sort(ids)
  local rows = {}
  for i, id in ipairs(ids) do
    local b = tier.b[id]
    rows[i] = { id, b[1], b[2], b[3], math.floor(b[4] * 10 + 0.5) / 10 }
  end
  return rows
end

local function publish_history(now)
  if history_dirty and now - last_history_publish >= HISTORY_MIN_PUBLISH_INTERVAL then
    last_history_publish = now
    history_dirty = false
    -- b: [bucketId, total, errors, slow, sumMs]; bucket start = bucketId * size
    local tier = HISTORY_TIERS[1]
    reaper.SetExtState(STATUS_SECTION, "history", json_encode({ v = 1, size = tier.size, b = tier_rows(tier) }), false)
  end
  if history_long_dirty and now - last_history_long_publish >= HISTORY_LONG_PUBLISH_INTERVAL then
    last_history_long_publish = now
    history_long_dirty = false
    local tiers = {}
    for i = 2, #HISTORY_TIERS do
      tiers[#tiers + 1] = { size = HISTORY_TIERS[i].size, b = tier_rows(HISTORY_TIERS[i]) }
    end
    reaper.SetExtState(STATUS_SECTION, "history_long", json_encode({ v = 1, tiers = tiers }), false)
  end
end

local function save_history(now, force)
  if not history_unsaved or (not force and now - last_history_save < HISTORY_SAVE_INTERVAL) then return end
  last_history_save = now
  history_unsaved = false
  local tiers = {}
  for i, tier in ipairs(HISTORY_TIERS) do tiers[i] = { size = tier.size, b = tier_rows(tier) } end
  write_file(HISTORY_FILE, json_encode({ v = 1, seq = status.seq, tiers = tiers }))
end

local function load_history()
  local content = read_file(HISTORY_FILE)
  if not content or not plan_lib_ok then return end
  local ok, saved = pcall(plan_lib.json_decode, content)
  if not ok or type(saved) ~= "table" or type(saved.tiers) ~= "table" then return end
  if type(saved.seq) == "number" then saved_seq = saved.seq end
  for _, st in ipairs(saved.tiers) do
    for _, tier in ipairs(HISTORY_TIERS) do
      if type(st) == "table" and st.size == tier.size and type(st.b) == "table" then
        for _, r in ipairs(st.b) do
          if type(r) == "table" and #r >= 5 then tier.b[r[1]] = { r[2], r[3], r[4], r[5] } end
        end
      end
    end
  end
  for _, tier in ipairs(HISTORY_TIERS) do tier_rows(tier) end -- drop what aged out while we were stopped
  history_dirty, history_long_dirty = true, true
end

-- Command log: every logged command is appended to history_log.jsonl (like bridge_events.jsonl)
-- and reloaded on start, so the page's log survives a restart. The newest LOG_MEM_MAX entries
-- stay in memory (and in that file, which always holds exactly them); when it grows past that,
-- the oldest LOG_SEGMENT_MAX move into a segment file history_log_<first n>_<last n>_<last t>.jsonl.
-- Segments are dropped once their newest entry is older than the week the timeline covers.
-- The saved log is published as ExtState `log` (newest first, with `older` = segments exist) only
-- when the page asks by writing ExtState `log_want` (on open, after a restart and on a gap): encoding
-- thousands of entries on every change would cost the main thread for a key that is rarely read.
-- Older entries come one segment per request: ExtState `log_older` = "<id>-<before n>" is answered
-- with ExtState `log_page` = {req = id, entries (newest first), more}.
-- (One table for the state and helpers: the main chunk is close to Lua's limit of 200 locals.)
local saved_log = {} -- newest first
local logs = {
  file = bridge_dir .. "history_log.jsonl",
  mem_max = 2000,
  segment_max = 500,
  keep_ms = HISTORY_TIERS[#HISTORY_TIERS].keep,
  segments = {}, -- newest first: { first, last, t, path }
  last_want = "",
  last_older = "",
}

function logs.scan()
  logs.segments = {}
  local cutoff = now_ms() - logs.keep_ms
  local i = 0
  while true do
    local fn = reaper.EnumerateFiles(bridge_dir, i)
    if not fn then break end
    local first, last, t = fn:match("^history_log_(%d+)_(%d+)_(%d+)%.jsonl$")
    if first then
      local path = bridge_dir .. fn
      if tonumber(t) < cutoff then os.remove(path)
      else logs.segments[#logs.segments + 1] = { first = tonumber(first), last = tonumber(last), t = tonumber(t), path = path } end
    end
    i = i + 1
  end
  table.sort(logs.segments, function(a, b) return a.first > b.first end)
end

function logs.compact()
  local lines = {}
  for i = #saved_log, 1, -1 do lines[#lines + 1] = json_encode(saved_log[i]) end
  write_file(logs.file, #lines > 0 and table.concat(lines, "\n") .. "\n" or "")
end

-- Move the `count` oldest entries of saved_log into a segment file and rewrite the active file
function logs.rotate(count)
  count = math.min(count, #saved_log)
  if count <= 0 then return end
  local lines = {}
  for i = #saved_log, #saved_log - count + 1, -1 do lines[#lines + 1] = json_encode(saved_log[i]) end
  local newest = saved_log[#saved_log - count + 1]
  local oldest = saved_log[#saved_log]
  local path = string.format("%shistory_log_%d_%d_%d.jsonl", bridge_dir, oldest.n, newest.n, newest.t)
  if write_file(path, table.concat(lines, "\n") .. "\n") then
    for _ = 1, count do saved_log[#saved_log] = nil end
  end
  logs.compact()
  logs.scan()
end

local function load_log()
  logs.scan()
  local content = read_file(logs.file)
  if not content or not plan_lib_ok then return end
  local cutoff = now_ms() - logs.keep_ms
  local entries = {} -- oldest first, as written
  for line in content:gmatch("[^\n]+") do
    local ok, e = pcall(plan_lib.json_decode, line)
    if ok and type(e) == "table" and type(e.n) == "number" and type(e.t) == "number" and e.t >= cutoff then
      entries[#entries + 1] = e
    end
  end
  for i = #entries, 1, -1 do saved_log[#saved_log + 1] = entries[i] end
  -- A file longer than memory holds (an older bridge, or a changed limit) moves its oldest entries to segments
  while #saved_log > logs.mem_max do logs.rotate(math.min(logs.segment_max, #saved_log - logs.mem_max)) end
  logs.compact()
end

local function append_log(entry)
  table.insert(saved_log, 1, entry)
  if #saved_log > logs.mem_max then return logs.rotate(logs.segment_max) end
  local f = io.open(logs.file, "a")
  if not f then return end
  f:write(json_encode(entry) .. "\n")
  f:close()
end

local function publish_log()
  local req = reaper.GetExtState(STATUS_SECTION, "log_want") or ""
  if req ~= "" and req ~= logs.last_want then
    logs.last_want = req
    -- req echoes the page's request so it can tell this answer from an older one
    reaper.SetExtState(STATUS_SECTION, "log", json_encode({ v = 1, req = req, older = #logs.segments > 0, entries = saved_log }), false)
  end
  local older = reaper.GetExtState(STATUS_SECTION, "log_older") or ""
  if older ~= "" and older ~= logs.last_older then
    logs.last_older = older
    local id, before = older:match("^(%d+)%-(%d+)$")
    if not id or not plan_lib_ok then return end
    before = tonumber(before)
    local entries, more = {}, false
    for i, seg in ipairs(logs.segments) do
      if seg.last < before then
        local content = read_file(seg.path) or ""
        for line in content:gmatch("[^\n]+") do
          local ok, e = pcall(plan_lib.json_decode, line)
          if ok and type(e) == "table" and type(e.n) == "number" then table.insert(entries, 1, e) end
        end
        more = logs.segments[i + 1] ~= nil
        break
      end
    end
    reaper.SetExtState(STATUS_SECTION, "log_page", json_encode({ v = 1, req = id, more = more, entries = entries }), false)
  end
end

load_history()
load_log()
-- Sequence numbers continue across restarts so the page can merge the saved log with live entries
status.seq = math.max(saved_seq, saved_log[1] and saved_log[1].n or 0)
for i = 1, math.min(STATUS_RECENT_MAX, #saved_log) do status.recent[i] = saved_log[i] end

local STATUS_PARAMS_MAX = 400

-- Measurement results and edit views are kept on the log entry (`r`) so the status page can draw them
-- (mcp_edit_views_lib.lua); everything else logs params only.
if edit_lib_ok then
  edit_lib.init({
    api = reaper, to_db = to_db, json_decode = plan_lib_ok and plan_lib.json_decode or nil, json_decode_array = json_decode_array,
    get_midi_notes = function(p) return handlers.get_midi_notes(p) end, get_midi_take = get_midi_take,
    get_midi_cc = function(p) return handlers.get_midi_cc(p) end,
    recording = not ext.recording.load_error and ext.recording or nil,
    resolve_track = function(ref)
      local res = plan_lib_ok and plan_lib.resolve_track(reaper, ref, {}) or nil
      return res and res.track or nil
    end,
  })
end

-- Results of tools the server composes itself (sidecar analysis), sent as `_log_result` so the page shows them
-- like any command: c = the tool, its own duration, and `r` (a JSON string) for the measurement views.
local STATUS_RESULT_MAX = 6000
local function record_tool_result(cmd, session)
  local p = cmd.params
  local entry = {
    n = status.seq + 1, t = now_ms(), c = p.command:sub(1, 64), ms = math.floor((tonumber(p.ms) or 0) * 100 + 0.5) / 100,
    ok = p.ok ~= 0 and p.ok ~= false,
  }
  if session then entry.s = session.id end
  if type(p.p) == "string" and p.p ~= "" and p.p ~= "{}" then entry.p = p.p:sub(1, STATUS_PARAMS_MAX) end
  if type(p.e) == "string" then entry.e = p.e:gsub("%c", " "):sub(1, 300) end
  if type(p.r) == "string" and #p.r <= STATUS_RESULT_MAX and plan_lib_ok then
    local got, r = pcall(plan_lib.json_decode, p.r)
    if got and type(r) == "table" then entry.r = r end
  end
  status.commands = status.commands + 1
  status.seq = status.seq + 1
  table.insert(status.recent, 1, entry)
  status.recent[STATUS_RECENT_MAX + 1] = nil
  status_dirty = true
  record_history(entry.ms, entry.ok, entry.c, false)
  append_log(entry)
end

local function record_command(cmd, handler_ms, ok, err, data, before)
  local cmd_type = cmd.type
  -- Internal commands (e.g. the server's _bridge_diagnostics poller) are noise, but still mark the session alive
  if type(cmd_type) ~= "string" or cmd_type:sub(1, 1) == "_" then
    local s = touch_session(cmd, nil)
    if s and cmd_type == "_session" and type(cmd.params) == "table" and cmd.params.ended then s.ended = true end
    if cmd_type == "_log_result" and ok and type(cmd.params) == "table" and type(cmd.params.command) == "string" then
      record_tool_result(cmd, s)
    end
    return
  end
  -- Only system errors count as errors. A refused request ("Track 9 not found") is a
  -- warning: the caller asked for something that can't be done. Same prefixes as
  -- classifyBridgeError() in bridge.ts and SYSTEM_ERROR_PREFIXES in the page's lib/commands.ts.
  local e_str = err and tostring(err) or ""
  local failed = not ok and (e_str:find("^Handler error:") or e_str:find("^Unknown command type")
    or e_str:find("^Internal error:")) ~= nil
  local session = touch_session(cmd, ok, failed)
  status.commands = status.commands + 1
  status.seq = status.seq + 1
  if failed then status.errors = status.errors + 1 end
  local entry = { n = status.seq, t = now_ms(), c = cmd_type, ms = math.floor(handler_ms * 100 + 0.5) / 100, ok = ok }
  if session then entry.s = session.id end
  if type(cmd.params) == "table" and next(cmd.params) ~= nil then
    -- Decode arrays the flat command parser left as JSON text, as the handlers do, so they log as JSON
    local logged = {}
    for k, v in pairs(cmd.params) do
      logged[k] = type(v) == "string" and v:find("^%s*[%[{]") and decode_list(v, k) or v
    end
    entry.p = json_encode(logged):sub(1, STATUS_PARAMS_MAX)
  end
  if err then
    entry.e = tostring(err):gsub("%c", " "):sub(1, 300)
  end
  -- Sent from the status page (a snapshot restore or save), not by an agent
  if cmd.source == "page" then entry.src = "page" end
  if ok and edit_lib_ok then
    local got, r = pcall(edit_lib.summary, cmd_type, cmd.params or {}, data, before)
    entry.r = got and r or nil
  end
  table.insert(status.recent, 1, entry)
  status.recent[STATUS_RECENT_MAX + 1] = nil
  status_dirty = true
  record_history(handler_ms, ok, cmd_type, failed)
  append_log(entry)
end

-- cfg_open_on_start ("1"/"0") overrides OPEN_UI_ON_START once the user has chosen in the page
local function open_on_start()
  local v = reaper.GetExtState(STATUS_SECTION, "cfg_open_on_start")
  if v == "" then return OPEN_UI_ON_START end
  return v == "1"
end

-- REAPER loads only csurf_0 … csurf_<cnt-1>; an HTTP line past the count is a leftover it ignores
local function find_web_port()
  local ini = read_file(reaper.get_ini_file())
  if not ini then return nil end
  local active = tonumber(ini:match("\ncsurf_cnt=(%d+)")) or 0
  for i, port in ini:gmatch("\ncsurf_(%d+)=HTTP %S+ (%d+)") do
    if tonumber(i) < active then return port end
  end
end

-- REAPER's web server never frees a socket whose client hung up first: it stays in CLOSE_WAIT or CLOSED, and
-- at about 100 the server stops answering until REAPER restarts. Count them every 30 s so the page can warn
-- before that, with lsof (~50 ms) in the background so the defer loop never waits. macOS and Linux only.
local web_watch = { interval = 30, limit = 100, last = -30, file = bridge_dir .. "web_sockets" }
os.remove(web_watch.file) -- a count left by an earlier REAPER run describes a server that is gone

function web_watch.check(now)
  if is_windows or now - web_watch.last < web_watch.interval then return end
  web_watch.last = now
  web_watch.port = web_watch.port or find_web_port()
  if not web_watch.port then return end
  local stuck = tonumber((read_file(web_watch.file) or ""):match("%d+"))
  if stuck and stuck ~= (web_watch.status and web_watch.status.stuck) then
    web_watch.status = { stuck = stuck, limit = web_watch.limit }
    status_dirty = true
    if stuck >= web_watch.limit * 0.9 and not web_watch.warned then
      web_watch.warned = true
      reaper.ShowConsoleMsg(string.format("MCP Bridge: REAPER's web server holds %d of about %d connections it never "
        .. "freed, so the status page will stop loading. Restart REAPER to clear them.\n", stuck, web_watch.limit))
    end
  end
  local tmp = shell_quote(web_watch.file .. ".tmp")
  os.execute("(lsof -nP -iTCP:" .. web_watch.port .. " -sTCP:CLOSE_WAIT,CLOSED 2>/dev/null"
    .. " | awk 'NR > 1 && tolower($1) == \"reaper\"' | wc -l > " .. tmp
    .. " && mv " .. tmp .. " " .. shell_quote(web_watch.file) .. ") >/dev/null 2>&1 &")
end

local function publish_status(now, force)
  if not force and (not status_dirty or now - last_status_publish < STATUS_MIN_PUBLISH_INTERVAL) then
    return
  end
  last_status_publish = now
  status_dirty = false

  local defer_sum, defer_n = 0, math.min(defer_count, defer_buf_size)
  for i = 1, defer_n do defer_sum = defer_sum + defer_intervals[i] end

  reaper.SetExtState(STATUS_SECTION, "status", json_encode({
    v = 1,
    ts = now_ms(),
    startedAt = status.startedAt,
    reaperVersion = reaper.GetAppVersion(),
    project = select(2, reaper.EnumProjects(-1)) or "",
    bridgeDir = bridge_dir,
    instance = ext.instance,
    commands = status.commands,
    errors = status.errors,
    deferMs = defer_n > 0 and math.floor(defer_sum / defer_n * 100000 + 0.5) / 100 or 0,
    recent = status.recent,
    sessions = session_list(),
    settings = {
      paused = cfg("cfg_paused"), readonly = cfg("cfg_readonly"), openOnStart = open_on_start(), dev = dev_mode(),
      -- Start with REAPER: on unless turned off ("0"); read by the startup block, not by this script
      autostart = reaper.GetExtState(STATUS_SECTION, "cfg_autostart") ~= "0",
    },
    health = health,
    web = web_watch.status,
    control = control_status(),
  }), false)
end

-- =============================================================================
-- Command dispatcher
-- =============================================================================

-- Runs one command (from a command file, or a status-page request) and logs it; returns the response
local function run_command(cmd)
  -- Dispatch to handler
  local handler = handlers[cmd.type]
  local response = {}
  local handler_ms = 0
  local before -- what a write is about to change, for its edit view

  local internal = type(cmd.type) == "string" and cmd.type:sub(1, 1) == "_"
  local housekeeping = type(cmd.type) == "string" and ext.housekeeping[cmd.type]
  local preview = ext.previews[cmd.type] and type(cmd.params) == "table" and cmd.params.dryRun == true
  local blocked
  if not housekeeping and cfg("cfg_paused") then
    blocked = "Paused by user in the MCP Bridge window. Ask the user to resume agent control."
  elseif cfg("cfg_readonly") and not preview and not readonly_allows(cmd.type) then
    blocked = "Read-only mode is on in the MCP Bridge window: '" .. tostring(cmd.type)
      .. "' would change the project. Ask the user to turn read-only off."
  end

  if blocked then
    response = { id = cmd.id, success = false, error = blocked, timestamp = os.time() * 1000 }
  elseif handler then
    local handler_start = reaper.time_precise()
    if not internal then pcall(ext.resolve_fx_writes, cmd.type, cmd.params or {}) end
    if edit_lib_ok then
      local got, snapshot = pcall(edit_lib.before, cmd.type, cmd.params or {})
      before = got and snapshot or nil
    end
    local ok, data_or_err, err_msg = pcall(handler, cmd.params or {})
    handler_ms = (reaper.time_precise() - handler_start) * 1000
    -- A command that may have changed the project makes every cached render stale
    if ext.render.ok and not internal and not preview and not readonly_allows(cmd.type) then ext.render.lib.note_write() end

    if not ok then
      -- pcall caught a Lua runtime error — handler crashed
      local err_str = tostring(data_or_err)
      log_event("handler_error", { commandType = cmd.type, commandId = cmd.id, error = err_str })
      response = { id = cmd.id, success = false, error = "Handler error: " .. err_str, timestamp = os.time() * 1000 }
    elseif err_msg then
      -- Handler returned (nil, errorString)
      response = { id = cmd.id, success = false, error = err_msg, timestamp = os.time() * 1000 }
    else
      -- Handler returned (data, nil) — success
      response = { id = cmd.id, success = true, data = data_or_err, timestamp = os.time() * 1000 }
    end
  else
    log_event("handler_unknown", { commandType = cmd.type, commandId = cmd.id })
    response = {
      id = cmd.id,
      success = false,
      error = "Unknown command type: " .. tostring(cmd.type),
      timestamp = os.time() * 1000,
    }
  end

  -- Add handler timing to response (rounded to microsecond precision)
  response._handlerMs = math.floor(handler_ms * 1000 + 0.5) / 1000

  record_command(cmd, handler_ms, response.success, response.error, response.data, before)
  -- A write that worked: link its entry on the status page (its before/after view), at the port REAPER serves
  -- the page on. false = no web interface, so reaper.ini is read once, not on every write. Meter cleanup after a
  -- measurement is housekeeping, not the user's change, so it gets no link.
  if response.success and not internal and not readonly_allows(cmd.type) and cmd.type ~= "remove_mcp_meters" then
    if web_watch.port == nil then web_watch.port = find_web_port() or false end
    if web_watch.port then
      response._page = "http://localhost:" .. web_watch.port .. "/mcp_bridge.html?view=%22calls%22&entry=" .. status.seq
    end
  end
  if snaps_lib_ok then snaps_lib.after_command(cmd, response) end
  return response
end

local function process_command(filename)
  local pickup_time = reaper.time_precise()
  local path = bridge_dir .. filename
  local content = read_file(path)
  if not content then return end

  local cmd = json_decode(content)
  if not cmd or not cmd.id or not cmd.type then
    -- Invalid command, remove file
    os.remove(path)
    return
  end

  local response = run_command(cmd)

  -- Add pickup timing to response for profiling
  if cmd.timestamp then
    response._pickupMs = math.floor((pickup_time - (cmd.timestamp / 1000)) * 1000 + 0.5)
    response._deferCycle = defer_count
    response._scanCycle = scan_count
  end

  -- Write response
  local response_path = bridge_dir .. "response_" .. cmd.id .. ".json"
  write_file(response_path, json_encode(response))

  -- Remove command file
  os.remove(path)
end

if snaps_lib_ok then
  snaps_lib.init({
    api = reaper, section = STATUS_SECTION, files = ext.snapshots.snapshot_files, storage = ext.snapshots.storage_location,
    decode = plan_lib_ok and plan_lib.json_decode or json_decode, encode = json_encode, read_file = read_file,
    token = function() return control_token end, run = run_command,
  })
  snaps_lib.register_actions(reaper, script_dir, read_kb_ini())
end

if ext.prefs then
  local windows = reaper.GetOS and tostring(reaper.GetOS()):find("Win") ~= nil
  ext.prefs.init({
    api = reaper, section = STATUS_SECTION, dir = ext.prefs.default_dir(os.getenv, windows),
    decode = plan_lib_ok and plan_lib.json_decode or json_decode, encode = json_encode, read_file = read_file,
    token = function() return control_token end,
    chmod = not windows and function(path)
      if not path:find("'", 1, true) then os.execute("chmod 600 '" .. path .. "'") end
    end or nil,
  })
end

if ext.remote then
  ext.remote.init({
    api = reaper, section = STATUS_SECTION, dir = bridge_dir, read_file = read_file, write_file = write_file, remove = os.remove,
    decode = plan_lib_ok and plan_lib.json_decode or json_decode, clock = os.time, launch = sidecar_job.start_remote,
  })
end

-- The phone remote for an agent: turns it on and answers how it is doing; _phone_remote is asked until it runs
function handlers.open_phone_remote()
  if not (ext.remote and sidecar_job.can) then return nil, "The phone remote cannot run here. It needs macOS or Linux, and an installed reaper-mcp: run reaper-mcp setup in a terminal." end
  return ext.remote.open(reaper.time_precise())
end

handlers._phone_remote = function() return ext.remote and ext.remote.status() or { on = false } end

-- =============================================================================
-- Heartbeat
-- =============================================================================

local function write_heartbeat()
  local heartbeat = {
    timestamp = os.time() * 1000,
    reaperVersion = reaper.GetAppVersion(),
    projectName = select(2, reaper.EnumProjects(-1)) or "",
  }
  write_file(bridge_dir .. "heartbeat.json", json_encode(heartbeat))
end

-- =============================================================================
-- Main defer loop
-- =============================================================================

local function main_loop()
  local now = reaper.time_precise()

  -- Track defer cadence
  if last_defer_time > 0 then
    defer_count = defer_count + 1
    defer_idx = (defer_idx % defer_buf_size) + 1
    defer_intervals[defer_idx] = now - last_defer_time
  end
  last_defer_time = now

  -- Poll for commands: prefer notify file (instant), fall back to dir listing
  if now - last_poll >= POLL_INTERVAL then
    last_poll = now
    local scan_start = reaper.time_precise()
    local files = read_notify() or list_files(bridge_dir, "command_")
    for _, filename in ipairs(files) do
      process_command(filename)
    end
    local scan_dur = reaper.time_precise() - scan_start
    scan_count = scan_count + 1
    scan_idx = (scan_idx % defer_buf_size) + 1
    scan_durations[scan_idx] = scan_dur
  end

  -- Write heartbeat at interval
  if now - last_heartbeat >= HEARTBEAT_INTERVAL then
    last_heartbeat = now
    write_heartbeat()
    publish_status(now, true)
  else
    publish_status(now, false)
  end
  publish_history(now)
  save_history(now, false)
  publish_log()
  check_health(now)
  web_watch.check(now)
  check_control(now)
  check_source_changes(now)
  publish_installed_fx(now)
  publish_used_fx(now)
  if snaps_lib_ok then snaps_lib.poll(now) end
  if env_ext.ok then pcall(env_ext.lib.pitch_lane_poll, reaper) end -- re-apply pitch lanes whose targets were edited
  if ext.prefs then ext.prefs.poll() end
  if ext.remote and ext.remote.poll(now) then status_dirty = true end

  reaper.defer(main_loop)
end

-- =============================================================================
-- Startup
-- =============================================================================

-- Find the REAPER web interface port (reaper.ini: csurf_N=HTTP <flags> <port> ...)
-- The page pings ExtState ui_seen on every poll; a recent ping means it's already open
local function ui_recently_seen()
  local seen = tonumber(reaper.GetExtState(STATUS_SECTION, "ui_seen"))
  return seen ~= nil and math.abs(os.time() * 1000 - seen) < 6000
end

-- Open the status page as a small chromeless app window (Chromium --app), else the default browser
local function open_status_window(url)
  local os_name = reaper.GetOS()
  local cmd
  if os_name:match("^OSX") or os_name:match("^macOS") then
    for _, app in ipairs({ "Google Chrome", "Microsoft Edge", "Brave Browser", "Chromium" }) do
      local bin = "/Applications/" .. app .. ".app/Contents/MacOS/" .. app
      if file_exists(bin) then
        cmd = shell_quote(bin) .. " --app=" .. shell_quote(url) .. " --window-size=980,720 >/dev/null 2>&1 &"
        break
      end
    end
    cmd = cmd or ("open " .. shell_quote(url))
  elseif os_name:match("^Win") then
    cmd = 'start "" msedge --app="' .. url .. '" --window-size=980,720'
  else
    local q = shell_quote(url)
    cmd = "(google-chrome --app=" .. q .. " || chromium --app=" .. q .. " || xdg-open " .. q .. ") >/dev/null 2>&1 &"
  end
  os.execute(cmd)
end

-- A second bridge on one folder would split the commands between two REAPERs at random, so a bridge that
-- finds another one's heartbeat still fresh waits a few seconds (a bridge that is being restarted stops writing
-- it) and then stands down. No heartbeat, or a stale one, starts at once.
-- One function holds the whole startup: the main chunk is at Lua's 200-locals limit
local function run_bridge()
local function start_bridge()
  local cause = reaper.GetExtState(STATUS_SECTION, "restart_cause")
  reaper.DeleteExtState(STATUS_SECTION, "restart_cause", false)
  status.restartCause = (cause == "rebuild" or cause == "update" or cause == "restart") and cause or "startup"
  local web_port = find_web_port()
  -- A build that never installed the status page (the Claude plugin) has nothing to open and no `reaper-mcp` command
  local page_installed = file_exists(reaper.GetResourcePath() .. "/reaper_www_root/mcp_bridge.html")
  if not page_installed then
    -- nothing to show
  elseif not web_port then
    reaper.ShowConsoleMsg("MCP Bridge: running. For the status window, quit REAPER and run `reaper-mcp setup` "
      .. "(or enable Preferences > Control/OSC/Web > Web browser interface).\n")
  elseif open_on_start() and not ui_recently_seen() then
    open_status_window("http://localhost:" .. web_port .. "/mcp_bridge.html?app=window")
  end

  -- Write initial heartbeat
  write_heartbeat()

  -- Log bridge start event for OTel consumption
  log_event("bridge_start", { reaperVersion = reaper.GetAppVersion(), bridgeDir = bridge_dir })

  -- Register shutdown handler
  -- Renders a previous run left behind
  if ext.render.ok then pcall(ext.render.lib.sweep, reaper) end

  reaper.atexit(function()
    if ext.render.ok then pcall(ext.render.lib.purge) end
    log_event("bridge_stop", {})
    os.remove(bridge_dir .. "heartbeat.json") -- a bridge starting right after (a restart) need not wait for it to go stale
    save_history(reaper.time_precise(), true)
    reaper.DeleteExtState(STATUS_SECTION, "status", false) -- UI flips to offline at once
    for _, key in ipairs({ "history", "history_long", "log" }) do reaper.DeleteExtState(STATUS_SECTION, key, false) end
  end)

  -- Start the loop
  main_loop()
end

local HEARTBEAT_FRESH_MS = 2500
local GUARD_WAIT_S = 6
local function other_bridge_alive()
  local raw = read_file(bridge_dir .. "heartbeat.json")
  local hb = raw and json_decode(raw)
  local ts = type(hb) == "table" and tonumber(hb.timestamp)
  return ts ~= nil and ts ~= false and math.abs(os.time() * 1000 - ts) < HEARTBEAT_FRESH_MS
end

if not other_bridge_alive() then
  start_bridge()
else
  local waited_from = reaper.time_precise()
  local function wait_for_folder()
    if not other_bridge_alive() then return start_bridge() end
    if reaper.time_precise() - waited_from > GUARD_WAIT_S then
      reaper.ShowConsoleMsg("MCP Bridge: another bridge is already serving " .. bridge_dir
        .. "\nA second REAPER needs its own resource folder (reaper-mcp instance create); this bridge did not start.\n")
      return
    end
    reaper.defer(wait_for_folder)
  end
  wait_for_folder()
end
end
run_bridge()
