# Development

## Prerequisites

- Node.js >= 20
- pnpm (`corepack enable && corepack prepare`) — needed for development. End users
  don't install it: `scripts/install.sh` falls back to `corepack pnpm` or `npx pnpm`.
- REAPER with the Lua bridge running (see `reaper-mcp setup`)

## First-time setup

From a fresh clone, run the one-command installer (deps, build, link the
`reaper-mcp` CLI, install the bridge, symlink skills + knowledge, configure
Claude Code):

```bash
./scripts/install.sh
```

It's idempotent — re-run it after pulling. The rest of this doc covers the
edit-reload dev loop and the moving parts the installer wires up.

## Running the dev server

```bash
pnpm dev
```

This runs `tsx --watch` on the TypeScript source directly — no build step needed. The server auto-restarts when you save any file it depends on.

You can also run it via Nx directly:

```bash
pnpm nx dev reaper-mcp-server
```

## Using the `reaper-mcp` CLI from your local checkout

`scripts/install.sh` tries to link the CLI for you (`pnpm link --global` from
`dist/apps/reaper-mcp-server`, best effort — it needs pnpm's global bin dir set up).
To (re)link manually:

```bash
pnpm nx build reaper-mcp-server
cd dist/apps/reaper-mcp-server && pnpm link --global && cd -
reaper-mcp status
```

The link points at `dist/apps/reaper-mcp-server`, so any later
`pnpm nx build reaper-mcp-server` overwrites `main.js` in place and the
`reaper-mcp` command picks up your changes automatically — you only link once.

> The CLI is a bundled build, so changes to the one-shot commands (`setup`,
> `init`, `doctor`, `status`) require a rebuild. For the long-running MCP
> **server**, prefer `pnpm dev` (tsx watch) below, which needs no rebuild.
>
> Skills, agents + knowledge are symlinked (not built) via `scripts/sync-symlinks.sh`,
> so edits to `.claude/skills/`, `.claude/agents/` or `knowledge/` are live immediately.
>
> To unlink later: `cd dist/apps/reaper-mcp-server && pnpm unlink --global`.

## Pointing Claude Code to your local dev server

By default, `.mcp.json` points to the built output in `dist/`. During development, you want to run from source instead.

Update your `.mcp.json` (or `~/.claude.json` for global config) to use `npx tsx`:

```json
{
  "mcpServers": {
    "reaper": {
      "command": "npx",
      "args": [
        "tsx",
        "/absolute/path/to/apps/reaper-mcp-server/src/main.ts",
        "serve"
      ]
    }
  }
}
```

Replace `/absolute/path/to` with the actual path to your repo checkout. For example:

```json
{
  "mcpServers": {
    "reaper": {
      "command": "npx",
      "args": [
        "tsx",
        "/Users/you/code/reaper-mcp/apps/reaper-mcp-server/src/main.ts",
        "serve"
      ]
    }
  }
}
```

> **Note:** Using `npx tsx` ensures tsx is resolved from local devDependencies without requiring a global install. If you prefer, you can install tsx globally (`npm i -g tsx`) and use `"command": "tsx"` directly instead.

After changing `.mcp.json`, restart Claude Code (or the MCP client) to pick up the new config. Each restart of the MCP server (including watch-triggered restarts) will require the MCP client to reconnect — this is inherent to the stdio transport.

## Testing with MCP Inspector

The [MCP Inspector](https://github.com/modelcontextprotocol/inspector) lets you test tools interactively without Claude Code:

```bash
npx @modelcontextprotocol/inspector npx tsx apps/reaper-mcp-server/src/main.ts serve
```

This opens a web UI where you can invoke any registered tool and see the JSON responses.

## Building for production

```bash
pnpm build                          # Build the server (esbuild bundle)
pnpm nx run-many --target=build     # Build everything
```

The production build uses esbuild to bundle everything into `dist/apps/reaper-mcp-server/main.js`.

## Running tests

```bash
pnpm test                           # All tests
pnpm nx test reaper-mcp-server      # Server tests only
pnpm nx test protocol               # Protocol library tests only
```

### Install flow test (records the README GIF)

```bash
pnpm test:install    # needs vhs (brew install vhs) and Claude Code
```

`scripts/test-install.sh` snapshots the working tree (uncommitted changes
included) and runs the README install command in a sandbox: an empty `HOME`, a
macOS-style REAPER folder, and no pnpm on PATH. `scripts/install-demo.tape`
types the command for real (git redirects the GitHub URL to the snapshot) and
fails unless the installer prints `Done!`. The script then checks that Claude
Code, opened in an unrelated folder, sees the `reaper` server, and that `doctor`
reports it registered. It rewrites `docs/assets/install-demo.gif`, so re-run it
whenever the installer's output changes. It does not cover loading the bridge in
REAPER.

### Harness setup tests (`reaper-mcp init`)

`init` connects whichever of Claude Code, Codex CLI, Gemini CLI, Antigravity CLI and Cursor is installed, and `install-skills` puts the skills
where each one reads them. Two tests cover it:

- **In CI, and in `pnpm nx test reaper-mcp-server`:** `src/init-harnesses.test.ts` runs the built package the way an npm user
  does (outside any clone, an empty `HOME`) against stand-in `claude`, `codex`, `gemini` and `agy` commands that write the config
  files the real ones do, and snapshots what `init` prints (`src/__snapshots__/init-harnesses.*.txt`; paths and skill counts
  are normalised, but "0 new" on a second run is not). A change to what the setup says or does fails the test until the
  snapshot is reviewed and updated: `pnpm nx test reaper-mcp-server -- src/init-harnesses.test.ts -u`. It needs the build
  (CI builds first) and is skipped without one locally (a failure in CI). `src/cli-output.test.ts` does the same for `setup` and `telemetry` (`src/__snapshots__/cli-output.*.txt`), both through the `src/cli-sandbox.ts` helper (a fresh HOME + REAPER folder + fake harness commands). `harnesses.test.ts` covers the logic with no process involved.
- **Locally, against the real CLIs:** `pnpm test:harnesses` (`scripts/test-harnesses.sh`, needs `vhs` and the `claude`,
  `codex` and `gemini` commands) records `scripts/harnesses-demo.tape` into `docs/assets/harnesses-demo.gif`, then asks each
  harness's own `mcp list` what it sees and checks the skills and `doctor`. Re-run it when `init`'s output changes, so the GIF
  stays true. Not in CI: it needs three installed, logged-in CLIs.

Its terminal output (colour, the logo banner) comes from `src/terminal-ui.ts`; the GIF is recorded with `COLORTERM=truecolor`, and a
taller window than the output needs would scroll the lines the tape waits for out of sight.

Two things found while writing it: `claude mcp list` changes the terminal's keyboard mode, so it must be the last command in
the recording, and Gemini CLI disables MCP servers in a folder you have not trusted (`GEMINI_CLI_TRUST_WORKSPACE=true` for a
headless check).

### Stress / performance tests (requires REAPER)

The bridge stress tests exercise the full round-trip through the live Lua bridge — file write, Lua defer loop pickup, ReaScript execution, response write, and client poll. They measure latency, throughput, concurrency, and degradation under sustained load.

**Prerequisites:** REAPER must be running with `mcp_bridge.lua` active. The tests auto-skip when the bridge is not detected.

```bash
# Run stress tests (never part of pnpm test: they time REAPER, so nothing else should load the machine)
pnpm test:stress

# Run the live MIDI tests (they add a plugin to a track of the open project and remove it again)
pnpm test:live-midi

# Run profiling tests (phase-level latency breakdown per command)
pnpm test:profile
```

The stress test suite covers:

| Test | What it measures | Threshold |
|------|-----------------|-----------|
| **Baseline** | Single command round-trip latency | < 150ms |
| **Sequential 50** | Rapid-fire sequential throughput | p95 < 100ms |
| **Concurrent 20/50** | Parallel command handling under burst load | < 500ms / < 2s |
| **Mixed commands** | Latency consistency across different command types | p95 < 100ms |
| **Sustained 100** | Degradation detection over 100 sequential commands | p95 < 100ms, no degradation |
| **Large payload** | `list_tracks` response size handling | < 200ms |
| **Interleaved** | File contention with concurrent mixed command types | < 500ms |
| **Cleanup** | No orphaned command/response files after the run | 0 files |

The profiling test (`test:profile`) breaks down each command into phases (span setup, dir ensure, file write, poll wait, read/parse, cleanup, metrics) to identify bottlenecks. Output includes per-phase averages and a raw file I/O baseline.

## Linting

```bash
pnpm lint                           # Lint everything
pnpm nx lint reaper-mcp-server      # Lint server only
```

### Pre-push hook

`pnpm install` sets up a husky `pre-push` hook (`.husky/pre-push`) that runs `nx affected --target=build,typecheck,lint,test` against `origin/main`, the same targets CI runs, on only what your push touches. Skip it once with `git push --no-verify`.

## Developing the bridge and its status page

Run the bridge dev server while you work on `reaper/` or `apps/bridge-ui/`:

```bash
pnpm dev:bridge        # → http://localhost:8098/mcp_bridge.html (the next free port when 8098 is taken; it prints the URL)
```

- **Status page:** Vite's dev server, so a saved component hot-reloads in place (anything else reloads the page). Open
  this URL, not REAPER's own `http://localhost:8099/mcp_bridge.html`. `pnpm nx build bridge-ui` builds the single
  `mcp_bridge.html` that setup installs, with the React Compiler on (as in dev, tests and Storybook).
- **Lua scripts:** a saved file in `reaper/` that setup installs is copied into REAPER's `Scripts/` folder, and the
  running bridge is asked to restart into it.
- **JSFX:** copied into `Effects/reaper-mcp/`; remove and re-add the plugin to load the new code.
- **REAPER's `/_/` API** is proxied over one connection. REAPER's web server never frees a socket whose client hung
  up first, and near 100 of them it stops answering until REAPER restarts. Reloads and devtools hang up all the time,
  so the page talks to the dev server and REAPER sees one connection for the session. Stopping the dev server leaves
  one stuck socket.

`BRIDGE_DEV_PORT`, `REAPER_WEB_PORT`, and `REAPER_RESOURCE_PATH` override the defaults. The MCP server itself is
`pnpm dev`.

## Installing bridge files into REAPER

After making changes to files in `reaper/` (Lua bridge, JSFX analyzers) without `pnpm dev:bridge`, reinstall them:

```bash
pnpm build && node dist/apps/reaper-mcp-server/main.js setup
```

Or if running from source with tsx:

```bash
npx tsx apps/reaper-mcp-server/src/main.ts setup
```

Then reload the Lua bridge in REAPER:

1. **Stop** the running bridge script: Actions > Running Scripts > stop `mcp_bridge.lua`
2. **Reload** the updated script: Actions > Load ReaScript > select `mcp_bridge.lua` > Run

### ReaPack and a dev clone

ReaPack (see the README) installs the bridge, JSFX and status page into `Scripts/reaper-mcp/MCP Bridge/`,
`Effects/reaper-mcp/Meters/` and `reaper_www_root/`. REAPER prefers those copies: the autostart block starts ReaPack's
bridge and the meters load from `Meters/`. So in a REAPER that has the ReaPack packages, your local changes
(`setup`, `./scripts/install.sh`, `pnpm dev:bridge`, Rebuild & reload) are written to `Scripts/` and `Effects/reaper-mcp/`
and never run. The symptom is "I changed the Lua and nothing happened".

Pick one owner per REAPER. To develop from a clone, uninstall the ReaPack packages first (Extensions > ReaPack >
Manage repositories > right-click `reaper-mcp` > Uninstall packages, then remove the repository), then run
`./scripts/install.sh`. `reaper-mcp setup` from a clone warns when it finds ReaPack's copy. If you ran `setup` before uninstalling, run `./scripts/install.sh` (or `setup`) again afterwards: ReaPack's uninstall also
removes the status page that `setup` overwrote. To switch back to ReaPack, delete the clone's own copies (`Scripts/mcp_*.lua`,
`Effects/reaper-mcp/mcp_*.jsfx`; otherwise the snapshot actions show up twice in the Action List), import the repository
again and install the packages. An npm install's `setup` then leaves
the files to ReaPack; a clone keeps copying and warning.

### When is a bridge update needed?

The MCP server (TypeScript) and the Lua bridge (REAPER) are **two separate components**. When you add new MCP tools:

- **TypeScript changes** (new tool definitions in `apps/reaper-mcp-server/src/tools/`) are picked up automatically if running from source with tsx, or after rebuilding with `pnpm build`.
- **Lua bridge changes** (new handlers in `reaper/mcp_bridge.lua`) require reinstalling and reloading the bridge in REAPER using the steps above.

If the MCP server exposes a tool but the Lua bridge doesn't have a matching handler, commands will timeout. The MCP server connection itself will still work (e.g., `get_project_info` may succeed) but the new tools will fail. This is the most common cause of "tools not working after an update."
Then reload `mcp_bridge.lua` in REAPER (Actions > Run ReaScript).

## OpenTelemetry / Observability

The server ships with [OpenTelemetry](https://opentelemetry.io/) instrumentation that sends traces, metrics, and logs to any OTLP-compatible backend (Dash0, Honeycomb, Grafana, etc.).

### What is instrumented

Names follow the OTel semantic conventions; project-specific names live under `reaper.*` (the `mcp.*`
namespace belongs to the official MCP conventions). Durations are in seconds.

**Expected failures warn, regressions fail.** Every failed call is either expected or a regression, and its log
severity and span status say which:

| Kind | Log | Span status | `error.type` |
|------|-----|-------------|--------------|
| Expected: the request was refused or the user's setup is incomplete | WARN | unset | bridge `command_failed`, `bridge_not_running`, `bridge_outdated`; sidecar `sidecar_rejected`, `not_installed`, `busy`; a tool's own validation (`tool_error`) |
| Regression: something in reaper-mcp broke | ERROR | ERROR | bridge `handler_crash`, `internal_error`, `unknown_command`, `timeout`; sidecar `sidecar_error`, `timeout`; a tool that threw (the exception class) |

The tool's `tools/call` span takes its status from the calls it made (`call-outcome.ts`): ERROR only when one of
them hit a regression (or the tool threw), so `otel.span.status.code = ERROR` counts regressions and `error.type`
set with the status unset counts expected failures. The anonymous usage telemetry carries no logs, so there the
span status is the whole signal. A bridge timeout stays a regression: the bridge deletes a command file only after
its handler answered, so a hung handler and a modal dialog blocking REAPER look the same.

**Traces** — one trace per tool call:

| Span | Kind | Key attributes |
|------|------|----------------|
| `tools/call {tool}` | SERVER | `mcp.method.name`, `gen_ai.tool.name`, `gen_ai.operation.name=execute_tool`, `reaper.tool.category`, `mcp.client.name` / `mcp.client.version` (the initialize handshake's `clientInfo`, bounded by `sanitizeClientInfo` in `tool-telemetry.ts`: the name is one of `KNOWN_CLIENTS` (lower case) else `other`, the version dotted numbers with an optional known pre-release word (`-beta.2`) else left out; a new client is added to that list; also on `mcp client connected`), `jsonrpc.request.id`, `error.type` (`tool_error` when the result has `isError`), `reaper.tool.error.message` (on any failure: the message the agent got, home directory as `~`, at most 256 characters; a refused request keeps the status unset, so this is where its text is. Never in the anonymous usage telemetry). Status ERROR only when a bridge or sidecar call of the tool hit a regression, or the tool threw; `list_builtin_knowledge` / `get_builtin_knowledge` set it themselves when LoreKit times out, is unreachable, rate limits or answers 5xx (a regression: they still answer, from the snapshot) and add `reaper.knowledge.source`, `.breaker`, `.failure` |
| `reaper.Bridge/{command}` | CLIENT | `rpc.system=reaper_bridge`, `rpc.method`, `peer.service=reaper`, `reaper.bridge.command.id`, `reaper.bridge.handler_ms` / `pickup_ms`, `error.type`. Internal commands a tool runs (`_chord_grid`, `_item_range`, `_midi_pitch_profile`) are traced like any other; the plumbing (`_bridge_diagnostics`, `_session`, `_log_result`) is not, nor counted in the per-command metrics |
| `sidecar/analyze` | CLIENT | `rpc.system=jsonrpc`, `rpc.method`, `error.type` |
| `reaper-mcp startup`, `poll bridge diagnostics` | INTERNAL | root spans for headless work |
| `check bridge connection` | INTERNAL | child of `reaper-mcp startup`; `reaper.bridge.connected`, `reaper.bridge.state` (`connected`, `stale` = heartbeat older than 5 s, `never_started` = script installed but no heartbeat, `not_installed` = no `Scripts/mcp_bridge.lua`, `no_reaper` = no `reaper.ini` in the resource folder); both also on the startup span |

Recording tools add to their `tools/call` span: `reaper.record.mode`, `reaper.record.armed_count` (record setup),
`reaper.lanes.count` (fixed lanes), `reaper.comp.segment_count` and `reaper.comp.source_lane_count` (`comp_lanes`).
Mix-check tool spans add: `reaper.masking.track_count` / `conflict_count` (`measure_masking`), `reaper.stereo.flag_count`
(`analyze_stereo_bands`), `reaper.loudness.over_target_seconds` (`analyze_loudness_curve`), `reaper.separation.stem_count`
/ `device` (`separate_stems`).
Mixing tools add attributes to their `tools/call` span: `reaper.quantize.hits` / `.moved` / `.skipped`
(`quantize_audio`), `reaper.align.doubles` / `.aligned` / `.dry_run` (`align_audio_to_guide`), `reaper.freeze.mode` / `reaper.freeze.track_count` (`freeze_tracks`), `reaper.fx.pins.widened`
(`set_fx_pins`) and `reaper.fx.modulation.kind` (`set_fx_param_modulation`, e.g. `lfo,link`).

**Metrics** — error rate is each histogram's count filtered on `error.type`:

| Metric | Unit | Attributes |
|--------|------|------------|
| `mcp.server.operation.duration` | s | `mcp.method.name`, `gen_ai.tool.name`, `error.type` |
| `reaper.mcp.unknown_tool.calls` | {call} | none: `tools/call` for a tool this server does not have. The SDK answers it with an error result without running a callback, so `instrumentToolHandlers` never sees it; `instrumentUnknownToolCalls` (server.ts) counts it and records one `tools/call <unknown>` span (`error.type=unknown_tool`, the client's name). The requested name is never recorded |
| `reaper.tool.spans.dropped` | {span} | none: tool-call spans the process did not record because it used up its span budget (`ToolCallBudget`, anonymous usage telemetry only: 600, then one per 5 s). The duration histogram above still counts every call |
| `reaper.bridge.command.duration` | s | `rpc.method`, `error.type` (`timeout`, `bridge_not_running`, `bridge_outdated`, `handler_crash`, `unknown_command`, `internal_error`, `command_failed`). `bridge_outdated`: the running mcp_bridge.lua answered "Unknown command type" for a command this server ships (bridge-coverage.test.ts guarantees the same release has a handler), so REAPER runs a copy from another release; the agent is told to restart or update the bridge and the span status stays unset. `unknown_command` remains only for the bridge's own `handler_unknown` event log. `bridge_not_running`: refused without waiting because the heartbeat is missing or older than 60 s, no other command of this server is in flight, REAPER has not answered one of its commands in the last 60 s (the bridge rewrites the heartbeat a tick after a long command), and no other server's command younger than 15 min is waiting in the bridge folder (another session's render); the span carries `reaper.bridge.state` and keeps its status unset, like a refused request |
| `reaper.bridge.handler.duration` | s | `rpc.method`, `error.type` — time inside the Lua handler |
| `reaper.bridge.pickup.duration` | s | — time until the defer loop picked the command up |
| `reaper.sidecar.request.duration` | s | `rpc.method`, `error.type` (`timeout`, `busy` = waited 5 min behind an earlier request, `not_installed`, `sidecar_rejected` = server.py refused the input: JSON-RPC invalid params, or audio not found, unreadable (a format soundfile cannot open), too short or at mismatched sample rates, `sidecar_error` = any other failure: an analysis that raised, a crash, a restart); includes time queued behind earlier requests. `busy`, `not_installed` and `sidecar_rejected` keep the span status unset |
| `reaper.audio.separation.speed` | 1 | `reaper.separation.device` (cuda/mps/cpu, `cpu_fallback` when the accelerator raised and the split re-ran on CPU), `reaper.separation.model` — seconds of audio one `separate_stems` call split per second of processing |
| `reaper.midi.notes_changed` | {note} | `gen_ai.tool.name` — notes one call rewrote: the notes `quantize_midi` moved, every note `transform_midi` was given, the notes `import_midi_file` created (also on the span as `reaper.midi.notes_changed`; `detect_key` spans carry `reaper.key.source` and `reaper.key.confidence`, `detect_chords` spans `reaper.chords.source` and `reaper.chords.count`, `reaper.chords.engine` (model or template)) |
| `reaper.arrange.items_changed` | {item} | `gen_ai.tool.name`, `reaper.arrange.operation` (copy/insert/remove/section/normalize/reverse/glue) — items one arrangement edit moved, split, trimmed, deleted, copied or processed; also on the tool span with `reaper.arrange.length_s` |
| `reaper.bridge.up` | 1 | gauge: 1 while REAPER's heartbeat is fresh, 0 when the bridge is down |
| `reaper.bridge.defer.interval`, `reaper.bridge.scan.duration` | s | `reaper.statistic` (p50/p95, avg/max) |
| `reaper.comp.segments` | {segment} | — parts per successful `comp_lanes` (buckets 1–200) |
| `reaper.audio.quantize.offset` | s | `reaper.quantize.stage` (`before`/`after`) — a `quantize_audio` call's average hit distance from the grid |

**Logs** — trace-correlated OTLP log records (also mirrored as JSON lines on stderr), with event names:

| Event | Severity | When |
|-------|----------|------|
| `reaper.bridge.bridge_start` / `bridge_stop` | INFO / WARN | Lua bridge lifecycle, read from `bridge_events.jsonl` with Lua's own timestamp |
| `reaper.bridge.handler_error` / `handler_unknown` | ERROR | Lua handler crashed / unknown command |
| `reaper.bridge.command.failed` | WARN or ERROR | handler returned an error (WARN) or crashed (ERROR) |
| `reaper.bridge.command.timeout` | ERROR or WARN | no response from REAPER: ERROR for a command a tool or a user asked for, WARN for the server's own plumbing (`_session`, `_bridge_diagnostics`, `_log_result`), which times out whenever REAPER is busy, e.g. in a render |
| `reaper.bridge.command.not_sent` | WARN | command refused at once: the bridge is not running (`reaper.bridge.state` says why) |
| `reaper.sidecar.timeout` / `exit` / `spawn_error` / `restart` | ERROR/WARN | Python sidecar lifecycle |
| `reaper.sidecar.request.failed` | WARN or ERROR | a sidecar request failed (`rpc.method`, `error.type`): expected (`not_installed`, `busy`, `sidecar_rejected`, WARN) or a regression (`timeout`, `sidecar_error`, ERROR) |
| `reaper.tool.failed` | WARN or ERROR | a tool returned an error that no bridge or sidecar call below already logged (its own validation, WARN); ERROR when it passed on a bridge system error |
| `reaper.server.crash` | ERROR | uncaught exception / unhandled rejection (`exception.*` attributes) |
| `reaper.comp.undone` | ERROR | `comp_lanes` failed after it started writing and undid itself (a bug, not a refusal); `error.type=comp_undone` |

`reaper.bridge.*` lifecycle events (`bridge_start`, `bridge_stop`, `handler_*`) come from the one shared bridge, so
whichever server instance drains `bridge_events.jsonl` first reports each event exactly once — under its own
resource (`service.instance.id`, `deployment.environment.name`). Count them per host, not per server instance.

### Regression signals worth alerting on

- `reaper.bridge.up == 0` for 2 min — REAPER closed or the bridge script stopped.
- Rate of `reaper.bridge.command.duration{error.type="timeout"}` > 0 — commands not reaching REAPER.
- `reaper.bridge.command.duration{error.type="bridge_not_running"}` — tool calls made while REAPER was closed or the bridge never started; group the startup span's `reaper.bridge.state` to see which setup step people miss.
- `reaper.bridge.command.duration{error.type="bridge_outdated"}` — the bridge running in REAPER is from another release than the server (a second copy REAPER starts, or one not restarted after an update). These calls no longer count as bridge system errors; a rise after a release means updates are not reaching the REAPER side (ReaPack sync, `reaper-mcp setup`).
- p95 of `reaper.bridge.command.duration` > 0.5 s — the defer loop is starved (heavy project, blocking render).
- `mcp.server.operation.duration{error.type!=""}` / total > 5 % per `gen_ai.tool.name` — a tool fails more often for
  people. This counts expected failures too (refused requests, unfinished setups), so check the `tools/call` span status
  below before calling it a regression.
- Any `reaper.bridge.handler_error` or `reaper.server.crash` log — a bug, not a user error.
- `tools/call` spans with status ERROR, per `gen_ai.tool.name` — regressions only; `error.type` set with the status
  unset is a refused request or an unfinished setup, worth watching for friction but not a bug.
- Any `reaper.comp.undone` log — a comp broke half way; refusals (gaps, overlaps) never log it.
- p50 of `reaper.audio.separation.speed{reaper.separation.device=~"mps|cuda"}` < 1 — separation on an accelerator fell
  back to CPU speed (a torch/Demucs upgrade broke MPS or CUDA), so long songs start timing out.
- Any `reaper.audio.separation.speed{reaper.separation.device="cpu_fallback"}` — the accelerator raised and the
  split re-ran on CPU (`ReaperMcpSeparationFellBack`).
- p50 of `reaper.audio.quantize.offset{reaper.quantize.stage="after"}` > 5 ms — `quantize_audio` stopped landing hits on the grid
  (detection or marker placement regressed); compare with the `before` stage, which stays at the material's own looseness.
- p95 of `reaper.bridge.handler.duration{rpc.method="import_midi_file"}` against `reaper.midi.notes_changed` — a large import blocks REAPER's main thread; the server waits 60 s for it, and one that runs past that is reported as failed while REAPER may still finish it, so a retry imports twice.
- p95 of `reaper.bridge.handler.duration{rpc.method=~"insert_time|remove_time|copy_section"}` rising while
  `reaper.arrange.items_changed` stays flat — the whole-project walk got slower per item. Any
  `error.type="timeout"` on them (and on `copy_media_items` / `process_items`) matters more than elsewhere: REAPER may still
  finish the edit, and a retry applies it twice (`ReaperMcpArrangeTimeout`). The same edits sent as `run_plan` ops record
  no `reaper.arrange.items_changed` and time out as `run_plan`. The p95 trend is a dashboard panel, not a rule: it has no fixed threshold.

These are ready to apply as check rules in [`observability/check-rules.yaml`](observability/check-rules.yaml).

**Finding a misbehaving client.** In Dash0 (dataset `reaper-mcp`, service `reaper-mcp-usage`) group the tool-call spans by `enduser.pseudo.id` and `mcp.client.name` / `mcp.client.version`: an install with orders of magnitude more `tools/call` spans than the rest, and the client that made them, is the one to look at. `reaper.mcp.unknown_tool.calls` rising, or `tools/call <unknown>` spans, means a client asks for a tool this server does not have (a stale tool list, a client of another product); `reaper.tool.spans.dropped` shows how much a looping client was cut. In anonymous usage telemetry a tool from an extension on the person's machine is reported as `<extension>` (category `extension`), so its real name never reaches the dataset; a custom `OTEL_*` exporter gets the real names.

Every resource carries `enduser.pseudo.id`, a random id created once in `~/.reaper-mcp/install-id`. It tells
users (installs) apart without identifying anyone; delete the file to get a new one.

### Routing through an OpenTelemetry Collector (optional)

Exporting straight to Dash0 needs no Collector: the server already redacts at the source — the home directory
(which contains your OS username) becomes `~` in log bodies, log attributes, span status messages and
`reaper.tool.error.message`, and the resource carries only `process.pid` / `process.runtime.*` instead of the
SDK's path-bearing `process.*` attributes. If you route through a Collector anyway, this transform is defence in depth for other paths
(`/Users/<name>`, `/home/<name>`, `C:\\Users\\<name>`) and for other SDKs' `process.command_args`.
Validated with `otelcol-contrib validate` (v0.120.0) and against live server output.

```yaml
receivers:
  otlp:
    protocols:
      http:
        endpoint: 0.0.0.0:4318

processors:
  # Mask home directories (they carry the OS username) in free-text error
  # messages and log bodies emitted by reaper-mcp-server.
  transform/redact-home-paths:
    error_mode: ignore
    metric_statements:
      - delete_key(resource.attributes, "process.command_args")
      - replace_pattern(resource.attributes["process.executable.path"], "(/Users|/home|C:\\\\Users)/[^/\\\\\\s]+", "$$1/<user>") where resource.attributes["process.executable.path"] != nil
      - replace_pattern(resource.attributes["process.command"], "(/Users|/home|C:\\\\Users)/[^/\\\\\\s]+", "$$1/<user>") where resource.attributes["process.command"] != nil
    trace_statements:
      - delete_key(resource.attributes, "process.command_args")
      - replace_pattern(resource.attributes["process.executable.path"], "(/Users|/home|C:\\\\Users)/[^/\\\\\\s]+", "$$1/<user>") where resource.attributes["process.executable.path"] != nil
      - replace_pattern(resource.attributes["process.command"], "(/Users|/home|C:\\\\Users)/[^/\\\\\\s]+", "$$1/<user>") where resource.attributes["process.command"] != nil
      - replace_pattern(span.status.message, "(/Users|/home|C:\\\\Users)/[^/\\\\\\s]+", "$$1/<user>") where span.status.message != nil
      - replace_pattern(span.attributes["reaper.tool.error.message"], "(/Users|/home|C:\\\\Users)/[^/\\\\\\s]+", "$$1/<user>") where span.attributes["reaper.tool.error.message"] != nil
    log_statements:
      - delete_key(resource.attributes, "process.command_args")
      - replace_pattern(resource.attributes["process.executable.path"], "(/Users|/home|C:\\\\Users)/[^/\\\\\\s]+", "$$1/<user>") where resource.attributes["process.executable.path"] != nil
      - replace_pattern(resource.attributes["process.command"], "(/Users|/home|C:\\\\Users)/[^/\\\\\\s]+", "$$1/<user>") where resource.attributes["process.command"] != nil
      - replace_pattern(log.body.string, "(/Users|/home|C:\\\\Users)/[^/\\\\\\s]+", "$$1/<user>") where log.body.string != nil
      - replace_pattern(log.attributes["exception.message"], "(/Users|/home|C:\\\\Users)/[^/\\\\\\s]+", "$$1/<user>") where log.attributes["exception.message"] != nil
      - replace_pattern(log.attributes["exception.stacktrace"], "(/Users|/home|C:\\\\Users)/[^/\\\\\\s]+", "$$1/<user>") where log.attributes["exception.stacktrace"] != nil
  batch: {}

exporters:
  otlphttp/dash0:
    endpoint: https://ingress.eu1.dash0.com   # your Dash0 region
    headers:
      Authorization: Bearer ${env:DASH0_AUTH_TOKEN}

service:
  pipelines:
    traces:
      receivers: [otlp]
      processors: [transform/redact-home-paths, batch]
      exporters: [otlphttp/dash0]
    metrics:
      receivers: [otlp]
      processors: [transform/redact-home-paths, batch]
      exporters: [otlphttp/dash0]
    logs:
      receivers: [otlp]
      processors: [transform/redact-home-paths, batch]
      exporters: [otlphttp/dash0]
```

### Quick start — console output (no credentials needed)

```bash
pnpm build
node --import @opentelemetry/auto-instrumentations-node/register \
  dist/apps/reaper-mcp-server/main.js serve
```

Or via the convenience script in `package.json`:

```bash
# From repo root after building:
node dist/apps/reaper-mcp-server/main.js serve  # plain (no OTel export)

# With console exporter (prints traces/metrics to stderr):
OTEL_SERVICE_NAME=reaper-mcp-server \
OTEL_TRACES_EXPORTER=console \
OTEL_METRICS_EXPORTER=console \
  node --import @opentelemetry/auto-instrumentations-node/register \
  dist/apps/reaper-mcp-server/main.js serve
```

`@opentelemetry/auto-instrumentations-node` is a dependency of this repo's root only, not of the published `@mthines/reaper-mcp` package: the server never imports it, and its GCP detector pulls in the deprecated `glob@10` ([#243](https://github.com/mthines/reaper-mcp/issues/243)). To use `--import` against a published install, run `npm i @opentelemetry/auto-instrumentations-node` in the directory you start the server from.

### Sending to Dash0 (or another OTLP backend)

Add the `OTEL_*` environment variables to your `.mcp.json` `env` block. Get your auth token at [Settings > Auth Tokens](https://app.dash0.com/settings/auth-tokens) (Ingesting permission):

```json
{
  "mcpServers": {
    "reaper": {
      "command": "node",
      "args": ["dist/apps/reaper-mcp-server/main.js", "serve"],
      "env": {
        "OTEL_SERVICE_NAME": "reaper-mcp-server",
        "OTEL_EXPORTER_OTLP_ENDPOINT": "https://ingress.eu1.dash0.com",
        "OTEL_EXPORTER_OTLP_PROTOCOL": "http/protobuf",
        "OTEL_TRACES_EXPORTER": "otlp",
        "OTEL_METRICS_EXPORTER": "otlp",
        "OTEL_LOGS_EXPORTER": "otlp",
        "OTEL_RESOURCE_ATTRIBUTES": "service.namespace=reaper-mcp,deployment.environment.name=development",
        "OTEL_EXPORTER_OTLP_HEADERS": "Authorization=Bearer <AUTH_TOKEN>"
      }
    }
  }
}
```

This works from any MCP client (Claude Code, Claude Desktop, Cursor, etc.) — the `env` block is passed to the spawned server process.

### Configuration reference

All OTel configuration is via environment variables — no code changes needed to switch exporters or backends.

| Variable                      | Default             | Description                         |
| ----------------------------- | ------------------- | ----------------------------------- |
| `OTEL_SERVICE_NAME`           | `reaper-mcp-server` | Service name shown in your backend  |
| `OTEL_TRACES_EXPORTER`        | `none`              | `otlp`, `console`, or `none`        |
| `OTEL_METRICS_EXPORTER`       | `none`              | `otlp`, `console`, or `none`        |
| `OTEL_LOGS_EXPORTER`          | `none`              | `otlp`, `console`, or `none`        |
| `OTEL_EXPORTER_OTLP_ENDPOINT` | —                   | Your OTLP collector/backend URL     |
| `OTEL_EXPORTER_OTLP_HEADERS`  | —                   | `Authorization=Bearer <token>`      |
| `OTEL_RESOURCE_ATTRIBUTES`    | —                   | Extra resource attributes (k=v,k=v) |
| `DEPLOYMENT_ENVIRONMENT`      | `development`       | Sets `deployment.environment.name`  |
