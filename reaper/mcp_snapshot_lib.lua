-- =============================================================================
-- MCP Snapshot Library — shared helpers for snapshot action scripts
-- =============================================================================
-- Single source of truth for path resolution, JSON encode/decode, listing,
-- mixer-state capture, full restore, and save. Loaded via dofile() by the
-- snapshot action scripts (next/prev/quick-save), so all of them share ONE save/restore implementation (no drift).
--
-- Uses only built-in REAPER APIs (no ReaImGui, no SWS required). CF_Json_Parse
-- is used opportunistically when present, but a pure-Lua decoder is the
-- guaranteed fallback.
-- =============================================================================

local M = {}

-- ExtState section for persisting the current snapshot across action calls.
-- Keyed by snapshot NAME (not list position) so add/delete/re-sort can't make
-- next/prev jump to an unrelated snapshot.
M.EXT_SECTION = "MCP_Snapshots"
M.EXT_KEY_NAME = "current_name"

-- =============================================================================
-- Path helpers
-- =============================================================================

-- Where snapshots live:
--   a saved project:   <project>/.reaper-mcp/snapshots/
--   one never saved:   Scripts/mcp_bridge_data/snapshots/unsaved-<id>/, a folder of its own
-- The id is kept in the project (SetProjExtState), so REAPER writes it to the .rpp on the first Save. The
-- saved project then copies the snapshots it made before into its own folder, once. Save As and project
-- templates copy the id too, so the unsaved folder is never changed for a saved project.

local PROJECT_SECTION, PROJECT_KEY = "reaper-mcp", "snapshots"

-- The project's folder, or nil for a project that was never saved: GetProjectPath then returns REAPER's
-- default media folder, shared by every such project.
local function saved_project_dir()
  local _, file = reaper.EnumProjects(-1, "")
  if not file or file == "" then return nil end
  local dir = reaper.GetProjectPath()
  return dir and dir ~= "" and dir .. "/.reaper-mcp/snapshots/" or nil
end

local function global_dir()
  return reaper.GetResourcePath() .. "/Scripts/mcp_bridge_data/snapshots/"
end

local function file_name(name)
  local safe = name:gsub("[^%w%-_%.%s]", "_"):gsub("%s+", "_")
  return safe .. ".json"
end

local function file_exists(path)
  local f = io.open(path, "rb")
  if f then f:close() end
  return f ~= nil
end

local function json_files(dir)
  local names, i = {}, 0
  reaper.EnumerateFiles(dir, -1) -- REAPER caches directory listings; -1 re-reads this one
  while true do
    local fn = reaper.EnumerateFiles(dir, i)
    if not fn then return names end
    if fn:match("%.json$") then names[#names + 1] = fn end
    i = i + 1
  end
end

-- The folder and id of what this project saved before its first Save, or nil. An unsaved project whose id
-- a saved one has used comes from that project's template: the snapshots there are not its own.
local ADOPTED = "adopted"
local function unsaved_dir(saved)
  local _, id = reaper.GetProjExtState(0, PROJECT_SECTION, PROJECT_KEY)
  -- The id comes out of a project file: only what we write there may become part of a path
  if not id or not id:match("^%x[%x%-]+$") then return nil end
  local dir = global_dir() .. "unsaved-" .. id .. "/"
  -- Only the live unsaved project that created the id may write here. Templates copy
  -- project state, but not this session key, even if the disk guard failed to write.
  local key = "unsaved-" .. id
  if saved then
    reaper.DeleteExtState(PROJECT_SECTION, key, false)
  elseif reaper.GetExtState(PROJECT_SECTION, key) ~= tostring(reaper.EnumProjects(-1, "")) or file_exists(dir .. ADOPTED) then
    -- Clear it before the template's first Save can turn it into a Save As.
    reaper.SetProjExtState(0, PROJECT_SECTION, PROJECT_KEY, "")
    return nil
  end
  return dir, id
end

-- The same snapshot under another name; its first "name" key is the snapshot's own (metadata comes first)
local function renamed(content, name)
  local _, from = content:find('"name"%s*:%s*"')
  local to = from and from + 1
  while to and to <= #content and content:sub(to, to) ~= '"' do
    to = to + (content:sub(to, to) == "\\" and 2 or 1)
  end
  return to and content:sub(1, from - 1) .. M.json_encode(name) .. content:sub(to + 1)
end

-- Copies the snapshots from before the first Save into the saved project's folder. True when that is done;
-- a copy that stopped half way carries on next time.
local function adopt(dir, id, project)
  local marker = project .. ADOPTED .. "-" .. id
  local guard = dir .. ADOPTED
  local complete, guarded = file_exists(marker), file_exists(guard)
  if complete and guarded then return true end
  local names = json_files(dir)
  if #names == 0 then return true end
  if not guarded and not M.write_file(guard, "") then return false end
  if complete then return true end -- repair an earlier migration that wrote only the destination marker
  reaper.RecursiveCreateDirectory(project, 0)
  for _, fn in ipairs(names) do
    local content = M.read_file(dir .. fn)
    if not content then return false end
    -- Another project in the same folder may have this name: keep both
    local name = M.parse_flat_object(content:match('^(.-)"mixerState"') or content).name or fn:sub(1, -6)
    local path, copy, n = project .. fn, content, 1
    while true do
      local there = M.read_file(path)
      if there == copy then break end
      if not there then
        if not M.write_file_atomic(path, copy) then return false end
        break
      end
      n = n + 1
      local other = name .. " (" .. n .. ")"
      path, copy = project .. file_name(other), renamed(content, other) or content
    end
  end
  return M.write_file(marker, "")
end

-- adopt, but after a failure not again for a while: the status page lists once a second
local RETRY_SECONDS, retry_at = 30, {}
local function adopted(dir, id, project, retry)
  local key = project .. id
  if not retry and retry_at[key] and os.time() < retry_at[key] then return false end
  retry_at[key] = nil
  if adopt(dir, id, project) then return true end
  retry_at[key] = os.time() + RETRY_SECONDS
  return false
end

-- Every folder the open project reads, the one that wins a shared name first. Second value: why its
-- snapshots can't be changed now, or nil.
local function snapshot_dirs(retry)
  local project = saved_project_dir()
  local unsaved, id = unsaved_dir(project ~= nil)
  if project then
    if not unsaved or adopted(unsaved, id, project, retry) then return { project } end
    -- A copy of this project (Save As) may still need the unsaved folder, so it is only read
    return { project, unsaved }, "the snapshots from before the project's first save could not be copied to "
      .. project .. " (is the folder writable, the disk full?). They can only be listed and restored."
  end
  local dirs = { unsaved }
  -- Earlier releases saved every unsaved project to one of these. Nothing says whose those snapshots
  -- are, so they are offered to unsaved projects only, as before.
  local media = reaper.GetProjectPath()
  if media and media ~= "" then dirs[#dirs + 1] = media .. "/.reaper-mcp/snapshots/" end
  dirs[#dirs + 1] = global_dir()
  return dirs
end

-- "project" for a saved project, else "global"
function M.storage_location()
  return saved_project_dir() and "project" or "global"
end

-- The file a save under this name writes; makes its folder
function M.save_path(name)
  local dir = saved_project_dir()
  if dir then
    -- Finish copying before replacing a snapshot, even during the polling backoff.
    local _, locked = snapshot_dirs(true)
    if locked then return nil, locked end
  else
    dir = unsaved_dir()
    if not dir then
      local id = reaper.genGuid(""):gsub("[{}]", "")
      reaper.SetExtState(PROJECT_SECTION, "unsaved-" .. id, tostring(reaper.EnumProjects(-1, "")), false)
      reaper.SetProjExtState(0, PROJECT_SECTION, PROJECT_KEY, id)
      dir = global_dir() .. "unsaved-" .. id .. "/"
    end
  end
  reaper.RecursiveCreateDirectory(dir, 0)
  return dir .. file_name(name)
end

-- The file of the snapshot with this name, or nil; and why it can't be changed now, or nil
function M.find_snapshot(name)
  local dirs, locked = snapshot_dirs()
  for _, dir in ipairs(dirs) do
    local path = dir .. file_name(name)
    if file_exists(path) then return path, locked end
  end
  return nil
end

-- The file a snapshot gets under a new name: in the folder it is in
function M.renamed_path(path, new_name)
  return path:match("^(.*/)") .. file_name(new_name)
end

-- The files of every snapshot the project can use, one per name
function M.snapshot_files()
  local files, dirs = {}, snapshot_dirs()
  for d, dir in ipairs(dirs) do
    for _, fn in ipairs(json_files(dir)) do
      -- Asking the disk, not comparing names: Windows and macOS ignore case, Linux does not
      local hidden = false
      for e = 1, d - 1 do hidden = hidden or file_exists(dirs[e] .. fn) end
      if not hidden then files[#files + 1] = dir .. fn end
    end
  end
  return files
end

-- =============================================================================
-- File I/O
-- =============================================================================

function M.read_file(path)
  local f = io.open(path, "rb")
  if not f then return nil end
  local content = f:read("*a")
  f:close()
  return content
end

function M.write_file(path, content)
  local f = io.open(path, "wb")
  if not f then return false end
  f:write(content)
  f:close()
  return true
end

-- Atomic write: write to a temp file, then rename over the target. Prevents a
-- crash mid-write from corrupting (or truncating) an existing snapshot.
function M.write_file_atomic(path, content)
  local tmp = path .. ".tmp"
  local f = io.open(tmp, "wb")
  if not f then
    return M.write_file(path, content)  -- temp not writable; best-effort direct
  end
  f:write(content)
  f:close()
  -- POSIX rename atomically replaces; Windows rename fails if dest exists, so
  -- remove first and retry. Fall back to a direct write if rename can't work.
  local ok = os.rename(tmp, path)
  if not ok then
    os.remove(path)
    ok = os.rename(tmp, path)
  end
  if not ok then
    os.remove(tmp)
    return M.write_file(path, content)
  end
  return true
end

-- =============================================================================
-- Base64 (standard alphabet)
-- =============================================================================
-- Used to store REAPER track state chunks inside the snapshot JSON: chunks
-- contain quotes, newlines and {GUID} braces that a naive JSON round-trip can
-- mangle. Base64's alphabet (A-Za-z0-9+/=) is safe for both the encoder above
-- and the decoder below. Mirrors the implementation in mcp_bridge.lua so the
-- action scripts and the MCP tool capture plugin internal state identically.

local B64_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'
local B64_LOOKUP = {}
for _b = 1, #B64_CHARS do B64_LOOKUP[B64_CHARS:sub(_b, _b)] = _b - 1 end

function M.base64_encode(data)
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

function M.base64_decode(data)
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

-- =============================================================================
-- Minimal JSON encode
-- =============================================================================

local function json_encode_string(s)
  s = tostring(s)
  s = s:gsub('\\', '\\\\')
  s = s:gsub('"', '\\"')
  s = s:gsub('\n', '\\n')
  s = s:gsub('\r', '\\r')
  s = s:gsub('\t', '\\t')
  return '"' .. s .. '"'
end

function M.json_encode(val)
  local t = type(val)
  if t == "nil" then return "null"
  elseif t == "boolean" then return val and "true" or "false"
  elseif t == "number" then
    if val ~= val then return "null" end           -- NaN
    if val == math.huge or val == -math.huge then return "null" end  -- inf
    return tostring(val)
  elseif t == "string" then return json_encode_string(val)
  elseif t == "table" then
    local is_array = true
    local max_i = 0
    for k, _ in pairs(val) do
      if type(k) ~= "number" or k ~= math.floor(k) or k < 1 then
        is_array = false; break
      end
      if k > max_i then max_i = k end
    end
    if is_array and max_i == #val then
      local parts = {}
      for i = 1, #val do parts[i] = M.json_encode(val[i]) end
      return "[" .. table.concat(parts, ",") .. "]"
    else
      local parts = {}
      for k, v in pairs(val) do
        parts[#parts + 1] = json_encode_string(tostring(k)) .. ":" .. M.json_encode(v)
      end
      return "{" .. table.concat(parts, ",") .. "}"
    end
  end
  return "null"
end

-- =============================================================================
-- JSON decode
-- =============================================================================
-- A real recursive-descent decoder: string-aware (braces/brackets inside string
-- values never confuse it) and arbitrarily nested. This is what lets restore
-- read the full mixerState (FX params, sends) safely — the old brace-counting
-- approach miscounted on FX names containing { } [ ] characters.

local function json_decode_pure(str)
  local pos = 1
  local len = #str
  local parse_value  -- forward declaration

  local function skip_ws()
    local _, e = str:find('^[ \t\r\n]+', pos)
    if e then pos = e + 1 end
  end

  local function parse_string()
    pos = pos + 1  -- skip opening quote
    local buf = {}
    while pos <= len do
      local ch = str:sub(pos, pos)
      if ch == '"' then
        pos = pos + 1
        return table.concat(buf)
      elseif ch == '\\' then
        local nx = str:sub(pos + 1, pos + 1)
        if nx == 'n' then buf[#buf + 1] = '\n'; pos = pos + 2
        elseif nx == 't' then buf[#buf + 1] = '\t'; pos = pos + 2
        elseif nx == 'r' then buf[#buf + 1] = '\r'; pos = pos + 2
        elseif nx == 'b' then buf[#buf + 1] = '\b'; pos = pos + 2
        elseif nx == 'f' then buf[#buf + 1] = '\f'; pos = pos + 2
        elseif nx == 'u' then
          local cp = tonumber(str:sub(pos + 2, pos + 5), 16)
          if cp and cp < 128 then buf[#buf + 1] = string.char(cp)
          else buf[#buf + 1] = '?' end  -- non-ASCII \u (our encoder never emits these)
          pos = pos + 6
        else buf[#buf + 1] = nx; pos = pos + 2 end  -- \" \\ \/ and any other
      else
        buf[#buf + 1] = ch
        pos = pos + 1
      end
    end
    return table.concat(buf)  -- unterminated; best-effort
  end

  local function parse_number()
    local num_str = str:match('^%-?%d+%.?%d*[eE]?[%-+]?%d*', pos)
    if not num_str or num_str == "" then
      pos = pos + 1
      return 0
    end
    pos = pos + #num_str
    return tonumber(num_str) or 0
  end

  local function parse_object()
    pos = pos + 1  -- skip {
    local obj = {}
    skip_ws()
    if str:sub(pos, pos) == '}' then pos = pos + 1; return obj end
    while pos <= len do
      skip_ws()
      if str:sub(pos, pos) ~= '"' then break end
      local key = parse_string()
      skip_ws()
      if str:sub(pos, pos) ~= ':' then break end
      pos = pos + 1
      obj[key] = parse_value()
      skip_ws()
      local c = str:sub(pos, pos)
      if c == ',' then pos = pos + 1
      elseif c == '}' then pos = pos + 1; return obj
      else break end
    end
    return obj
  end

  local function parse_array()
    pos = pos + 1  -- skip [
    local arr = {}
    skip_ws()
    if str:sub(pos, pos) == ']' then pos = pos + 1; return arr end
    while pos <= len do
      arr[#arr + 1] = parse_value()
      skip_ws()
      local c = str:sub(pos, pos)
      if c == ',' then pos = pos + 1
      elseif c == ']' then pos = pos + 1; return arr
      else break end
    end
    return arr
  end

  parse_value = function()
    skip_ws()
    local ch = str:sub(pos, pos)
    if ch == '{' then return parse_object()
    elseif ch == '[' then return parse_array()
    elseif ch == '"' then return parse_string()
    elseif ch == '-' or ch:match('%d') then return parse_number()
    else
      local word = str:match('^[%a]+', pos)
      if word == 'true' then pos = pos + 4; return true
      elseif word == 'false' then pos = pos + 5; return false
      elseif word == 'null' then pos = pos + 4; return nil
      else
        pos = pos + (word and #word or 1)  -- unknown bareword (inf/nan); treat as 0
        return 0
      end
    end
  end

  return parse_value()
end

function M.json_decode(str)
  if type(str) ~= "string" then return nil end
  if reaper.CF_Json_Parse then
    local ok, val = reaper.CF_Json_Parse(str)
    if ok and type(val) == "table" then return val end
  end
  local ok, val = pcall(json_decode_pure, str)
  if ok then return val end
  return nil
end

-- =============================================================================
-- Flat top-level parser (cheap metadata reads for the snapshot list)
-- =============================================================================

local function extract_json_string(str, pos)
  local result = {}
  local i = pos
  while i <= #str do
    local ch = str:sub(i, i)
    if ch == '\\' then
      local next_ch = str:sub(i + 1, i + 1)
      if next_ch == '"' then result[#result + 1] = '"'
      elseif next_ch == '\\' then result[#result + 1] = '\\'
      elseif next_ch == 'n' then result[#result + 1] = '\n'
      elseif next_ch == 't' then result[#result + 1] = '\t'
      elseif next_ch == '/' then result[#result + 1] = '/'
      elseif next_ch == 'r' then result[#result + 1] = '\r'
      elseif next_ch == 'b' then result[#result + 1] = '\b'
      elseif next_ch == 'f' then result[#result + 1] = '\f'
      elseif next_ch == 'u' and str:sub(i + 2, i + 5):match('^%x%x%x%x$') then
        result[#result + 1] = utf8.char(tonumber(str:sub(i + 2, i + 5), 16))
        i = i + 4
      else result[#result + 1] = next_ch end
      i = i + 2
    elseif ch == '"' then
      return table.concat(result), i + 1
    else
      result[#result + 1] = ch
      i = i + 1
    end
  end
  return nil, i
end

function M.parse_flat_object(str)
  local obj = {}
  local i = 1
  while i <= #str do
    local key_start = str:find('"', i)
    if not key_start then break end
    local key, after_key = extract_json_string(str, key_start + 1)
    if not key then break end
    i = after_key
    local colon = str:find(':', i)
    if not colon then break end
    local val_start = str:match('^%s*()', colon + 1)
    local ch = str:sub(val_start, val_start)
    if ch == '"' then
      local val, next_pos = extract_json_string(str, val_start + 1)
      if val then obj[key] = val; i = next_pos
      else i = val_start + 1 end
    elseif ch == '{' or ch == '[' then
      local depth = 1
      local close_c = ch == '{' and '}' or ']'
      local j = val_start + 1
      while j <= #str and depth > 0 do
        local c = str:sub(j, j)
        if c == ch then depth = depth + 1
        elseif c == close_c then depth = depth - 1 end
        j = j + 1
      end
      i = j
    else
      local val_end = str:find('[,}%]]', val_start)
      if not val_end then val_end = #str + 1 end
      local raw = str:sub(val_start, val_end - 1):match("^%s*(.-)%s*$")
      if raw == "true" then obj[key] = true
      elseif raw == "false" then obj[key] = false
      elseif raw == "null" then obj[key] = nil
      else obj[key] = tonumber(raw) end
      i = val_end
    end
  end
  return obj
end

-- Rough track count for legacy snapshots that don't store trackCount (capped).
local function count_tracks(content)
  local mixer_start = content:find('"mixerState"')
  if not mixer_start then return nil end
  local tracks_start = content:find('"tracks"', mixer_start)
  if not tracks_start then return nil end
  local arr_start = content:find('%[', tracks_start)
  if not arr_start then return nil end
  local cnt, depth, i = 0, 0, arr_start
  while i <= math.min(#content, arr_start + 50000) do
    local ch = content:sub(i, i)
    if ch == '[' or ch == '{' then
      depth = depth + 1
      if ch == '{' and depth == 2 then cnt = cnt + 1 end
    elseif ch == ']' or ch == '}' then
      depth = depth - 1
      if depth == 0 then break end
    end
    i = i + 1
  end
  return cnt > 0 and cnt or nil
end

-- Read just the metadata (name/description/timestamp/trackCount) cheaply.
-- save_snapshot writes metadata BEFORE mixerState, so the prefix is flat and
-- string-safe to parse. Falls back to a whole-file flat parse for old files.
local function read_snapshot_meta(content)
  local ms = content:find('"mixerState"')
  local prefix = ms and content:sub(1, ms - 1) or content
  local ok, obj = pcall(M.parse_flat_object, prefix)
  if ok and obj and obj.name then
    obj.timestamp = tonumber(obj.timestamp) or 0
    obj.trackCount = obj.trackCount and tonumber(obj.trackCount) or nil
    return obj
  end
  local ok2, obj2 = pcall(M.parse_flat_object, content)
  if ok2 and obj2 and obj2.name then
    obj2.timestamp = tonumber(obj2.timestamp) or 0
    obj2.trackCount = (obj2.trackCount and tonumber(obj2.trackCount)) or count_tracks(content)
    return obj2
  end
  return nil
end

-- =============================================================================
-- Snapshot listing
-- =============================================================================

function M.load_snapshots()
  local result = {}
  for _, path in ipairs(M.snapshot_files()) do
    local content = M.read_file(path)
    local meta = content and read_snapshot_meta(content)
    if meta and meta.name then
      result[#result + 1] = {
        name = meta.name,
        description = meta.description or "",
        timestamp = meta.timestamp or 0,
        trackCount = meta.trackCount,
        path = path,
      }
    end
  end
  -- Newest first, with a stable tiebreak (timestamps are 1-second granular, so
  -- before/after pairs saved in the same second must not reorder randomly).
  table.sort(result, function(a, b)
    if a.timestamp == b.timestamp then return a.name < b.name end
    return a.timestamp > b.timestamp
  end)
  return result
end

-- =============================================================================
-- FX parameters, shared with the bridge
-- =============================================================================

-- The values of the first `limit` parameters (all of them without a limit), how many were left out, and the
-- numbers of those that could not be read. A list in JSON cannot hold "no value", and a gap would move all
-- later values down, so such a place holds 0 and restore passes over it.
function M.capture_params(track, fx_idx, limit)
  local count = reaper.TrackFX_GetNumParams(track, fx_idx)
  local kept = math.min(count, limit or count)
  local values, unreadable = {}, nil
  for p = 0, kept - 1 do
    local value = reaper.TrackFX_GetParam(track, fx_idx, p)
    if value ~= value or math.abs(value) == math.huge then
      value, unreadable = 0, unreadable or {}
      unreadable[#unreadable + 1] = p
    end
    values[p + 1] = value
  end
  return values, count - kept, unreadable
end

-- Surge Master refuses a whole set of values when one of them is a readout, and REAPER does not tell
-- scripts which parameters are readouts: its state is kept as well. nil for every other plugin.
function M.capture_plugin_state(track, fx_idx)
  local found, ident = reaper.TrackFX_GetNamedConfigParm(track, fx_idx, "fx_ident")
  if not found or ident ~= "com.surgemaster.master" then return nil end
  local ok, text = reaper.TrackFX_GetNamedConfigParm(track, fx_idx, "clap_chunk")
  return ok and text ~= "" and text or nil
end

-- REAPER's own Bypass, Wet and Delta are the last three parameters of every plugin, and all that an offline
-- one shows
local OWN = 3

-- Can a written value still be on its way? A CLAP plugin gets it with its next audio block, and until then
-- reads as before. Plugins of the other kinds read back at once.
local function may_wait(track, fx_idx)
  local _, kind = reaper.TrackFX_GetNamedConfigParm(track, fx_idx, "fx_type")
  if not (kind or ""):match("^CLAP") then return false end
  local _, stopped = reaper.get_config_var_string("runallonstop") -- "Run FX when stopped"
  return reaper.Audio_IsRunning() ~= 1 or (stopped == "0" and reaper.GetPlayState() & 1 == 0)
    or not reaper.TrackFX_GetEnabled(track, fx_idx) or reaper.TrackFX_GetOffline(track, fx_idx)
    or reaper.GetMediaTrackInfo_Value(track, "I_FXEN") == 0
end

-- Puts one FX's saved settings back: by its state where one was kept, else by its values. `waits`: a value
-- written before may still be on its way, so what reads right proves nothing and everything is written.
-- Returns false when REAPER refused the state.
function M.restore_fx(track, fx_idx, fx, waits)
  local count = reaper.TrackFX_GetNumParams(track, fx_idx)
  local saved = fx.paramCount or count -- files from earlier versions: by place
  local skip, wanted = {}, {}
  for _, p in ipairs(fx.unreadable or {}) do skip[p] = true end
  for i, value in ipairs(fx.params) do
    local p = i - 1
    if not skip[p] then
      if saved ~= count then
        -- A plugin version with other parameters: REAPER's own are at the end of both
        if p >= saved - OWN then p = p + count - saved elseif p >= count - OWN then p = nil end
      end
      if p then wanted[p] = tonumber(value) end
    end
  end
  local ok = true
  if type(fx.state) == "string" then
    local _, now = reaper.TrackFX_GetNamedConfigParm(track, fx_idx, "clap_chunk")
    ok = (not waits and now == fx.state) or reaper.TrackFX_SetNamedConfigParm(track, fx_idx, "clap_chunk", fx.state)
    -- The state holds the plugin's own values. A value on its way would come after the state, so then the
    -- values are written too, unless their places are no longer the saved ones.
    if not waits or saved ~= count then
      for p = 0, count - OWN - 1 do wanted[p] = nil end
    end
  end
  M.write_params(track, fx_idx, wanted, count, waits)
  return ok
end

-- Writes the wanted values (by parameter number) that differ from the present ones (the JSON keeps 14
-- digits), or `all` of them: some plugins react to a write even without a change. The second pass is for
-- what an earlier write moved.
function M.write_params(track, fx_idx, wanted, count, all)
  local written = {}
  for _ = 1, 2 do
    for p = 0, count - 1 do
      local value = wanted[p]
      if value and not written[p] then
        local now = reaper.TrackFX_GetParam(track, fx_idx, p)
        -- "not <=": a present value that is no number differs from every saved one
        if all or not now or not (math.abs(now - value) <= 1e-12 * math.max(1, math.abs(value))) then
          reaper.TrackFX_SetParam(track, fx_idx, p, value)
          written[p] = true
        end
      end
    end
  end
end

-- One saved plugin back to its place in the chain; `label` names the track in the warnings
function M.restore_slot(track, fx_idx, fx, label, warnings)
  local function warn(text) warnings[#warnings + 1] = label .. " FX " .. fx_idx .. ": " .. text end
  local function truthy(v) return v == true or v == "true" or v == 1 end
  if fx_idx >= reaper.TrackFX_GetCount(track) then
    warn("'" .. tostring(fx.name) .. "' is not there, not restored")
    return
  end
  local _, name = reaper.TrackFX_GetFXName(track, fx_idx)
  local same = name == fx.name
  local mismatch = "name mismatch ('" .. tostring(name) .. "' vs '" .. tostring(fx.name) .. "'), "
  -- Files from earlier versions (no paramCount) set the switches by place, as they always did
  if not same and fx.paramCount then
    warn(mismatch .. "left as it is")
    return
  end
  local waits = same and may_wait(track, fx_idx) -- asked before the switches below are changed
  if fx.enabled ~= nil then reaper.TrackFX_SetEnabled(track, fx_idx, truthy(fx.enabled)) end
  if fx.offline ~= nil then reaper.TrackFX_SetOffline(track, fx_idx, truthy(fx.offline)) end
  if not same then
    warn(mismatch .. "skipped params; its on/off switches were still set")
    return
  end
  if type(fx.params) ~= "table" or #fx.params == 0 then return end
  local count = reaper.TrackFX_GetNumParams(track, fx_idx)
  if truthy(fx.offline) and #fx.params <= OWN then
    warn("was offline when saved, so only its switches were kept")
  elseif fx.paramCount and fx.paramCount ~= count and not fx.state then
    warn(count .. " parameters now, " .. fx.paramCount .. " when saved; its values went back by place")
  end
  if fx.unreadable then
    warn(#fx.unreadable .. " parameter(s) could not be read when saved and were left as they are")
  end
  if not M.restore_fx(track, fx_idx, fx, waits) then warn("REAPER refused the saved plugin state") end
end

-- =============================================================================
-- Capture mixer state
-- =============================================================================

-- opts.fullChunk (default TRUE) — capture each track's exact state chunk
--   (GetTrackStateChunk), which faithfully reproduces every plugin's internal
--   state including Helix Native's internal SNAPSHOT selection. A param-VALUE
--   capture cannot do this: the Helix snapshot index lives in the opaque VST
--   chunk, not in the host-visible automatable parameter list, so a param-only
--   restore lands Helix on its default (clean) snapshot. This is the same fix
--   the MCP bridge uses; the action scripts share this lib so all of them
--   (quick-save / next / prev / manager) get faithful capture at once.
--   Set fullChunk=false for the legacy lightweight param-value capture.
function M.capture_mixer_state(opts)
  opts = opts or {}
  local full_chunk = opts.fullChunk ~= false  -- default true
  local state = { version = 2, fullChunk = full_chunk and true or false, tracks = {} }
  local function capture(track, i)
    local _, name = reaper.GetTrackName(track)
    local vol  = reaper.GetMediaTrackInfo_Value(track, "D_VOL")
    local pan  = reaper.GetMediaTrackInfo_Value(track, "D_PAN")
    local mute = reaper.GetMediaTrackInfo_Value(track, "B_MUTE")
    local solo = reaper.GetMediaTrackInfo_Value(track, "I_SOLO")
    local color = reaper.GetMediaTrackInfo_Value(track, "I_CUSTOMCOLOR")

    local track_entry = {
      index = i, name = name, color = color,
      volume = vol, pan = pan,
      mute = mute ~= 0, solo = solo ~= 0,
    }

    if full_chunk then
      -- Exact, complete track state: FX chain + each plugin's internal VST state
      -- (incl. Helix snapshot selection), routing, envelopes. Base64 so the
      -- chunk's quotes/newlines/{GUID} braces survive the JSON round-trip.
      local ok, chunk = reaper.GetTrackStateChunk(track, "", false)
      if ok and chunk and chunk ~= "" then
        track_entry.chunkB64 = M.base64_encode(chunk)
      end
    else
      -- Legacy lightweight capture: FX bypass/offline + param values + sends.
      local fx_count = reaper.TrackFX_GetCount(track)
      local fx_states = {}
      for j = 0, fx_count - 1 do
        local enabled = reaper.TrackFX_GetEnabled(track, j)
        local offline = reaper.TrackFX_GetOffline(track, j)
        local _, preset = reaper.TrackFX_GetPreset(track, j)
        local _, fx_name = reaper.TrackFX_GetFXName(track, j)
        local params_data, _, unreadable = M.capture_params(track, j)
        local plugin_state = M.capture_plugin_state(track, j)
        fx_states[j + 1] = {
          name = fx_name, enabled = enabled, offline = offline,
          preset = preset or "", params = params_data, state = plugin_state,
          paramCount = reaper.TrackFX_GetNumParams(track, j), unreadable = unreadable,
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
          destTrackIndex = dest_idx, destTrackName = dest_name,
          volume = reaper.GetTrackSendInfo_Value(track, 0, s, "D_VOL"),
          pan    = reaper.GetTrackSendInfo_Value(track, 0, s, "D_PAN"),
          muted  = reaper.GetTrackSendInfo_Value(track, 0, s, "B_MUTE") ~= 0,
        }
      end

      local fx_enabled = {}
      for j = 1, #fx_states do fx_enabled[j] = fx_states[j].enabled end

      track_entry.fx = fx_states
      track_entry.sends = sends
      track_entry.fxEnabled = fx_enabled
    end

    return track_entry
  end

  -- The master has a key of its own: earlier versions read `tracks` and leave it alone
  state.master = capture(reaper.GetMasterTrack(0), -1)
  for i = 0, reaper.CountTracks(0) - 1 do
    state.tracks[i + 1] = capture(reaper.GetTrack(0, i), i)
  end
  return state
end

-- =============================================================================
-- Save
-- =============================================================================

function M.snapshot_exists(name)
  return M.find_snapshot(name) ~= nil
end

-- The name a save without one gets: the local date and time (the status page's timeSnapshotName()
-- matches), with " 2", " 3"… when a snapshot already saves to that file.
function M.time_name(t)
  local base = os.date("%Y-%m-%d %H:%M:%S", t)
  local name, n = base, 1
  while M.snapshot_exists(name) do
    n = n + 1
    name = base .. " " .. n
  end
  return name
end

-- Captures and writes a snapshot. Metadata is written BEFORE mixerState so the
-- list can read name/timestamp/trackCount from a cheap, string-safe prefix.
-- Returns: ok, err, trackCount, path
function M.save_snapshot(name, description)
  if not name or name == "" then return false, "name required" end
  local state = M.capture_mixer_state()
  local ts = os.time() * 1000
  local content = "{"
    .. '"name":' .. json_encode_string(name) .. ","
    .. '"description":' .. json_encode_string(description or "") .. ","
    .. '"timestamp":' .. tostring(ts) .. ","
    .. '"trackCount":' .. tostring(#state.tracks) .. ","
    .. '"mixerState":' .. M.json_encode(state)
    .. "}"
  local path, err = M.save_path(name)
  if not path then return false, err end
  if not M.write_file_atomic(path, content) then
    return false, "Failed to write: " .. path
  end
  return true, nil, #state.tracks, path
end

-- =============================================================================
-- Restore (FULL v2 restore — parity with the MCP bridge)
-- =============================================================================
-- opts.restoreTrackMeta  (default false) — also restore track name + color
-- opts.restoreSendLevels (default true)  — restore send volume/pan/mute
-- Returns: ok, err, tracksRestored, warnings
function M.restore_snapshot(snap, opts)
  opts = opts or {}
  local restore_meta  = opts.restoreTrackMeta == true
  local restore_sends = opts.restoreSendLevels ~= false

  local content = M.read_file(snap.path)
  if not content then return false, "File not found" end

  local data = M.json_decode(content)
  if type(data) ~= "table" or type(data.mixerState) ~= "table" then
    return false, "Could not parse snapshot"
  end

  local state = data.mixerState
  local version = tonumber(state.version) or 1
  local tracks = state.tracks
  if type(tracks) ~= "table" then return false, "No tracks in snapshot" end

  local warnings = {}
  local function truthy(v) return v == true or v == "true" or v == 1 end

  reaper.Undo_BeginBlock()
  local restored = 0

  -- Files from earlier versions have no master
  local master = type(state.master) == "table" and state.master or nil
  local entries = { master }
  for _, ts in ipairs(tracks) do entries[#entries + 1] = ts end

  for _, ts in ipairs(entries) do
    if type(ts) == "table" and ts.index ~= nil then
      local is_master = ts == master
      local label = is_master and "Master" or "Track " .. tostring(ts.index)
      local track
      if is_master then
        track = reaper.GetMasterTrack(0)
      else
        track = reaper.GetTrack(0, tonumber(ts.index))
      end
      if track then
        -- Track identity check: warn (don't block) if the track at this index
        -- isn't the one that was saved — tracks may have been added/reordered.
        if not is_master and ts.name and ts.name ~= "" then
          local _, cur = reaper.GetTrackName(track)
          if cur and cur ~= ts.name then
            warnings[#warnings + 1] = label
              .. ": is now '" .. cur .. "' (saved as '" .. ts.name .. "')"
          end
        end

        if ts.chunkB64 then
          -- Exact restore: replace the entire track state from the saved chunk.
          -- This faithfully reproduces each plugin's internal state (incl. Helix
          -- Native snapshot selection) which a parameter-value restore cannot.
          -- The chunk is this track's own state only, so sibling/child tracks
          -- (e.g. guitars under a folder) are untouched.
          if reaper.SetTrackStateChunk(track, M.base64_decode(ts.chunkB64), false) then
            -- The master's chunk does not hold its mute
            if is_master then reaper.SetMediaTrackInfo_Value(track, "B_MUTE", truthy(ts.mute) and 1 or 0) end
            restored = restored + 1
          else
            warnings[#warnings + 1] = label .. ": SetTrackStateChunk failed"
          end
        else
        -- Basic mixer state (all versions)
        if ts.volume ~= nil then reaper.SetMediaTrackInfo_Value(track, "D_VOL", tonumber(ts.volume)) end
        if ts.pan ~= nil then reaper.SetMediaTrackInfo_Value(track, "D_PAN", tonumber(ts.pan)) end
        if ts.mute ~= nil then reaper.SetMediaTrackInfo_Value(track, "B_MUTE", truthy(ts.mute) and 1 or 0) end
        if ts.solo ~= nil then reaper.SetMediaTrackInfo_Value(track, "I_SOLO", truthy(ts.solo) and 1 or 0) end

        -- Track metadata (v2, opt-in)
        if restore_meta and version >= 2 then
          if ts.name and not is_master then reaper.GetSetMediaTrackInfo_String(track, "P_NAME", ts.name, true) end
          local col = tonumber(ts.color)
          if col and col ~= 0 then reaper.SetMediaTrackInfo_Value(track, "I_CUSTOMCOLOR", col) end
        end

        -- FX state (v2: enabled/offline + params; v1: bypass only)
        if version >= 2 and type(ts.fx) == "table" then
          for j, fx in ipairs(ts.fx) do M.restore_slot(track, j - 1, fx, label, warnings) end
        elseif type(ts.fxEnabled) == "table" then
          for j, en in ipairs(ts.fxEnabled) do
            local fx_idx = j - 1
            if fx_idx < reaper.TrackFX_GetCount(track) then
              reaper.TrackFX_SetEnabled(track, fx_idx, truthy(en))
            end
          end
        end

        -- Send levels (v2, default on) — matched by destination track index
        if version >= 2 and restore_sends and type(ts.sends) == "table" then
          local send_count = reaper.GetTrackNumSends(track, 0)
          for _, sv in ipairs(ts.sends) do
            for s = 0, send_count - 1 do
              local dest = reaper.GetTrackSendInfo_Value(track, 0, s, "P_DESTTRACK")
              if dest then
                local dest_idx = reaper.GetMediaTrackInfo_Value(dest, "IP_TRACKNUMBER") - 1
                if dest_idx == tonumber(sv.destTrackIndex) then
                  reaper.SetTrackSendInfo_Value(track, 0, s, "D_VOL", tonumber(sv.volume) or 1)
                  reaper.SetTrackSendInfo_Value(track, 0, s, "D_PAN", tonumber(sv.pan) or 0)
                  reaper.SetTrackSendInfo_Value(track, 0, s, "B_MUTE", truthy(sv.muted) and 1 or 0)
                  break
                end
              end
            end
          end
        end

        restored = restored + 1
        end  -- close: chunkB64 vs legacy param-value restore
      end
    end
  end

  reaper.Undo_EndBlock("MCP Snapshot: Restore '" .. snap.name .. "'", -1)
  reaper.TrackList_AdjustWindows(false)
  reaper.UpdateArrange()
  return true, nil, restored, warnings
end

-- =============================================================================
-- Delete
-- =============================================================================

function M.delete_snapshot(snap)
  local ok, err = os.remove(snap.path)
  if not ok then return false, err or "unknown error" end
  return true
end

-- =============================================================================
-- Persisted current-snapshot (by name) for A/B next/prev
-- =============================================================================

function M.get_current_name()
  local v = reaper.GetExtState(M.EXT_SECTION, M.EXT_KEY_NAME)
  if v == "" then return nil end
  return v
end

function M.set_current_name(name)
  reaper.SetExtState(M.EXT_SECTION, M.EXT_KEY_NAME, name or "", false)
end

-- =============================================================================
-- Toast (brief feedback in the REAPER help bar)
-- =============================================================================

function M.toast(msg)
  reaper.Help_Set(msg, false)
end

return M
