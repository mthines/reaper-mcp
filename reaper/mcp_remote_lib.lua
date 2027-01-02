-- =============================================================================
-- Phone remote switch (apps/bridge-ui, Settings → Phone remote)
-- =============================================================================
-- The phone talks to a small server of its own (`reaper-mcp remote`), never to REAPER's web interface: that one
-- leaks a socket for every client that hangs up, which a phone on a mobile network does all the time. This lib
-- owns whether that server runs. Page requests arrive through the bridge's control channel (action + token):
--
--   remoteon     turn it on, remembered over restarts (ExtState cfg_remote)
--   remoteoff    turn it off and forget every paired phone
--   remotepair   ask the server for a new pairing code
--
-- Files in the bridge folder, shared with the server (apps/reaper-mcp-server/src/remote/command.ts):
--   remote.on             which start is current, a new value each time; a server stops once it is not its own
--   remote.pair           rewritten to ask for a new pairing code
--   remote.json           written by the server every few seconds: { at, port, urls, code, codeExpires, phones }
--   remote.port           the port the server keeps, also when it is turned off: a phone's home-screen icon points there
--   remote.log            what the server printed; names the reason when it could not start
--   remote_phones.json    the paired phones (hashed); removed when it is turned off
--
-- Loaded by mcp_bridge.lua (keeps the bridge under Lua's 200-locals limit).
-- =============================================================================

local M = {}

local ctx
local KEY = "cfg_remote"
local STALE_S = 15      -- the server writes remote.json every 2 s; a render does not block it
local RETRY_S = 60      -- a server that died is started again at most this often
local POLL_S = 1
local CODE_LEFT_S = 90    -- a code an agent hands out still works this long; its tool wants 60 s and counts in milliseconds
local last_poll, started_at, feed = -math.huge, -math.huge, nil
local last_clock, woke_at = nil, -math.huge
local looked = false    -- whether this bridge has looked for a server, or started one
local values = 0
local replaced = nil    -- the code on its way out: nobody is told it while the new one is on its way
local problem = nil     -- why the last start failed, for the person in Settings
local NO_REASON = "The phone remote did not start. Run reaper-mcp setup in a terminal, then try again. If it still fails, restart REAPER."

-- ctx: api (reaper), section (ExtState section), dir (bridge folder), read_file, write_file, remove, decode,
-- clock() (wall clock in seconds), launch(run) → true when the server process was started (false: no CLI known)
function M.init(c)
  ctx = c
  last_poll, started_at, feed, values = -math.huge, -math.huge, nil, 0
  problem, replaced = nil, nil
  last_clock, woke_at = nil, -math.huge
  looked = false
end

function M.enabled() return ctx.api.GetExtState(ctx.section, KEY) == "1" end

local function read_feed()
  local text = ctx.read_file(ctx.dir .. "remote.json")
  local ok, value = pcall(ctx.decode, text or "")
  feed = ok and type(value) == "table" and type(value.at) == "number" and ctx.clock() - value.at / 1000 < STALE_S and value or nil
end

local function new_value()
  values = values + 1
  return ctx.clock() .. "-" .. values
end

local function start(now)
  started_at, looked = now, true
  ctx.remove(ctx.dir .. "remote.log") -- an earlier start's reason
  local run = new_value()
  ctx.write_file(ctx.dir .. "remote.on", run)
  ctx.launch(run)
end

-- After a sleep remote.json looks old though its server is alive: give that one time to write again
local function look(now)
  local clock = ctx.clock()
  if last_clock and clock - last_clock > STALE_S then woke_at = now end
  last_clock = clock
  if M.enabled() then read_feed() end
  -- A server from before this bridge started may be an older version: an update restarts the bridge, not its server.
  -- The new one takes over its port and its phones. Before 0.145 a server did not save its port.
  if not looked and feed then
    if feed.port and not ctx.read_file(ctx.dir .. "remote.port") then
      ctx.write_file(ctx.dir .. "remote.port", string.format("%d", feed.port))
    end
    replaced, feed = feed.code, nil
    ctx.remove(ctx.dir .. "remote.json") -- or the old one reads as running, also when the new one cannot start
    start(now)
  end
  looked = true
end

-- The server's own words (remote/command.ts) as soon as it gives up; a start that stays silent gets a general hint
local function find_problem(now)
  local reason = (ctx.read_file(ctx.dir .. "remote.log") or ""):match("Phone remote could not start%. ([^\r\n]+)")
  return reason or (now - started_at > STALE_S and NO_REASON or nil)
end

--- Returns true when the action was one of ours
function M.request(action, now)
  if action == "remoteon" then
    ctx.api.SetExtState(ctx.section, KEY, "1", true)
    read_feed()
    problem = nil
    if not feed then start(now) end
  elseif action == "remoteoff" then
    ctx.api.SetExtState(ctx.section, KEY, "0", true)
    for _, f in ipairs({ "remote.on", "remote.json", "remote_phones.json", "remote.pair" }) do ctx.remove(ctx.dir .. f) end
    feed, problem = nil, nil
  elseif action == "remotepair" then
    if M.enabled() then ctx.write_file(ctx.dir .. "remote.pair", new_value()) end
  else
    return false
  end
  last_poll = -math.huge
  return true
end

--- For an agent: on, running, and with a code someone has time to type. Answers status(), to be asked again until it is so.
function M.open(now)
  look(now)
  if M.enabled() and not feed and now - woke_at < STALE_S then
    M.request("remotepair", now) -- for when it is back: its code has run out
  elseif M.enabled() and not feed and not problem and now - started_at < STALE_S then
    return M.status() -- one is starting
  elseif not M.enabled() or not feed then
    M.request("remoteon", now)
  elseif not feed.code or (feed.codeExpires or 0) / 1000 - ctx.clock() < CODE_LEFT_S then
    replaced = feed.code
    M.request("remotepair", now)
  end
  return M.status()
end

--- From the defer loop. Returns true when what status() reports may have changed.
function M.poll(now)
  if now - last_poll < POLL_S then return false end
  last_poll = now
  look(now)
  if not M.enabled() then return false end
  if feed then
    problem = nil
  elseif now - woke_at > STALE_S then
    if now - started_at > RETRY_S then start(now) else problem = find_problem(now) or problem end
  end
  return true
end

--- The bridge page on a paired phone: what it asks REAPER's web interface for on the computer, for this section only.
-- ops, in order: { get = key } or { set = key, value = text, persist = true? }. Nothing is written unless all are well-formed.
function M.page_values(ops)
  -- Without CF_Json_Parse the command parser hands arrays over as a JSON string
  if type(ops) == "string" then ops = ctx.decode(ops) end
  if type(ops) ~= "table" then return nil, "Expected a list of reads and writes" end
  for _, op in ipairs(ops) do
    local key = type(op) == "table" and (op.get or op.set)
    if type(key) ~= "string" or not key:match("^[%l%d_]+$") or (op.set and type(op.value) ~= "string") then
      return nil, "Not a read or write of the bridge's own values"
    end
  end
  local values = {}
  for _, op in ipairs(ops) do
    if op.set then
      ctx.api.SetExtState(ctx.section, op.set, op.value, op.persist == true)
    else
      values[#values + 1] = { key = op.get, value = ctx.api.GetExtState(ctx.section, op.get) }
    end
  end
  return { values = values }
end

--- For the status feed: nil while it is off
function M.status()
  if not M.enabled() then return { on = false } end
  return { on = true, running = feed ~= nil, error = problem, urls = feed and feed.urls, code = feed and feed.code ~= replaced and feed.code or nil, codeExpires = feed and feed.codeExpires, phones = feed and feed.phones }
end

return M
