-- =============================================================================
-- The FX browser's categories (EQ, Dynamics, Reverb, …) for installed plugins
-- =============================================================================
-- REAPER keeps them in <resource path>/reaper-fxtags.ini:
--
--   [category]
--   reaeq.dll=EQ
--   FabFilter_Pro_Q_3.vst3=EQ
--   Archetype_Gojira_X.vst3=Distortion|Dynamics|Reverb
--   WaveShell1_VST3_16.0_x64.vst3<799588655=Surround
--   com.tone3000.plugin=Distortion
--
-- A VST's key is its file name with everything but letters, digits, "_" and "." turned into "_",
-- plus "<id" for one plugin of a shell. A CLAP's key is its plugin id. Keys ignore case. JSFX and
-- plugins REAPER has no category for are not in the file.
--
-- Pure Lua, no REAPER API: unit-tested via wasmoon (fxtags-lib.test.ts).

local M = {}

--- The [category] section of reaper-fxtags.ini as { [lowercase key] = { "EQ", … } }.
function M.parse(text)
  local categories, in_section = {}, false
  for line in (text or ""):gmatch("[^\r\n]+") do
    local section = line:match("^%s*%[(.-)%]%s*$")
    if section then
      in_section = section:lower() == "category"
    elseif in_section then
      local key, value = line:match("^(.-)=(.*)$")
      local list = {}
      for tag in (value or ""):gmatch("[^|]+") do
        tag = tag:match("^%s*(.-)%s*$")
        if tag ~= "" then list[#list + 1] = tag end
      end
      if key and key ~= "" and #list > 0 then categories[key:lower()] = list end
    end
  end
  return categories
end

--- Read and parse the file; {} when REAPER has not written one.
function M.load(resource_path)
  local f = io.open(resource_path .. "/reaper-fxtags.ini", "rb")
  if not f then return {} end
  local text = f:read("a")
  f:close()
  return M.parse(text)
end

--- The key REAPER files an installed FX under, from its type and EnumInstalledFX ident.
function M.key(fx_type, ident)
  if not ident or ident == "" then return nil end
  if fx_type ~= "VST" and fx_type ~= "VST3" then return ident:lower() end
  local file, shell_id = ident:match("^([^<]*)(.*)$")
  return (file:match("([^/\\]*)$"):gsub("[^%w_.]", "_") .. shell_id):lower()
end

--- True when one of the categories is `filter`, or a subcategory of it: "dynamics" also
--- matches "Dynamics - Multiband". Case-insensitive.
function M.matches(list, filter)
  local want = filter:lower()
  for _, tag in ipairs(list or {}) do
    tag = tag:lower()
    if tag == want or tag:sub(1, #want + 3) == want .. " - " then return true end
  end
  return false
end

--- Every category in use across `fx_list`, sorted, so a filter that found nothing can be corrected.
function M.in_use(fx_list)
  local seen, names = {}, {}
  for _, fx in ipairs(fx_list) do
    for _, tag in ipairs(fx.categories or {}) do
      if not seen[tag] then
        seen[tag] = true
        names[#names + 1] = tag
      end
    end
  end
  table.sort(names)
  return names
end

return M
