# Claude plugin and directory listing

reaper-mcp ships to Anthropic's directory as a **plugin bundle** (`plugins/reaper-mcp/`). A local server can't be listed on its own: the connectors directory takes remote HTTPS servers only, and no longer accepts `.mcpb` desktop extensions ([submission docs](https://claude.com/docs/connectors/building/submission)). The plugin runs the server with a pinned `npx @mthines/reaper-mcp@<version> serve`.

## What is in the plugin

| File | Why |
| --- | --- |
| `.claude-plugin/plugin.json` | Name, version, listing URLs, and two options (`userConfig`): the **tool set** (`full` default, or any profile in `profile.ts`) and **share anonymous usage data** (off) |
| `.mcp.json` | The pinned `npx` launcher; passes the options as `REAPER_MCP_PROFILE` / `REAPER_MCP_TELEMETRY`, sets `REAPER_MCP_DISTRIBUTION=plugin` and turns the npm update check off (updates come with the plugin) |
| `README.md` | The listing text and the privacy policy the directory requires for local servers |
| `LICENSE`, `icon.png` | Required / listing icon |

`REAPER_MCP_DISTRIBUTION=plugin` changes three things in the server, and only then:

- **Telemetry is opt-in** (`resolveTelemetry`, `telemetry-consent.ts`): nothing is sent until the plugin's telemetry option is on (the option passes `REAPER_MCP_TELEMETRY`, so `reaper-mcp telemetry on` alone does not turn it on there). `DO_NOT_TRACK` and `OTEL_*` still win.
- **The bridge installs itself** on the first start (`repairBridgeInstall` with `firstInstall`, `bridge-repair.ts`): the Lua bridge, the JSFX and the start-with-REAPER block, with a notice on the first tool result. Never `reaper.ini`, and never the status page (its own usage statistics are on by default), unless the user already installed it with `setup`.
- Nothing else. npm, clone and ReaPack installs behave as before.

## Tool annotations

The directory requires every tool to carry `title` and `readOnlyHint` / `destructiveHint`. `tool-annotations.ts` sets them for every core tool after registration, from the tool's name: read prefixes (`get_`, `list_`, `read_`, `analyze_`, `search_`, `detect_`) and a short list are read-only; `delete_`, `remove_` and a short list are destructive; everything else is a write with an undo point. A new tool needs nothing unless its name breaks that pattern, then add it to the sets in that file. `tool-annotations.test.ts` fails on a tool without them.

## Releasing a new plugin version

1. Merge and release reaper-mcp as usual (CI publishes `@mthines/reaper-mcp` to npm).
2. Confirm the version exists: `npm view @mthines/reaper-mcp@<x.y.z> version`.
3. `node scripts/pin-plugin.mjs <x.y.z>` and commit. `--check` (also a test) fails when `plugin.json`, `.mcp.json` and the README disagree.

Pin on purpose, not on every release: the directory holds every version that runs a pinned npm package for a reviewer, so each pin bump is a review.

## Submitting

1. `claude plugin validate ./plugins/reaper-mcp` (must pass; the portal runs more checks).
2. Make sure the pin points at a published release that has this plugin support.
3. Open [claude.ai/directory/manage](https://claude.ai/directory/manage), **Submit new**, **Plugin bundle**; repository `mthines/reaper-mcp`, plugin path `plugins/reaper-mcp`. Validate, answer the data-handling questions from the README's privacy section, submit.
4. Expect a reviewer hold ("Runs a pinned npx package"); it is not a rejection.

Test on each surface first: `claude --plugin-dir ./plugins/reaper-mcp` in Claude Code, and (a zip of the folder) **Customize > Plugins > Add > Upload plugin** on claude.ai / Cowork; a local server loads in Claude Code and in Cowork sessions on your computer, not in chat.
