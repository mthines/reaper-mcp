# Safety: what the agent can and cannot do to a session

The first worry is usually "what if it deletes my project?". This page says what reaper-mcp guarantees, where each
guarantee lives in the code, and what it does **not** cover. Everything here is checked against the source; if a row
and the code disagree, the code wins and this page has a bug.

## What is enforced

| Guarantee | How it works | Where |
|---|---|---|
| **Read-only mode** | A switch in the bridge window. While on, only `get_*`, `list_*`, `read_*`, `analyze_*`, `search_*`, `measure_*`, `snapshot_list`, renders to a temp file, `play`, `stop`, cursor and time-selection moves, and a `run_plan` or `correct_vocal_pitch` dry run pass. Everything else, including `record`, is refused with an error that tells the agent to ask you. Persists across REAPER restarts. | `readonly_allows()` and `ext.previews` in `reaper/mcp_bridge.lua` |
| **Pause** | A button in the bridge window. While on, every command fails until you resume. Resets when REAPER restarts. | `cfg_paused` in `reaper/mcp_bridge.lua` |
| **Pitch lanes wait too** | While paused or read-only, the notes you edit on a pitch lane are not applied to the vocal. The edits are kept, and the bridge applies them once both are off. | `pitch_lane_poll` in `reaper/mcp_envelopes_lib.lua` |
| **One change, one undo** | Each edit runs in one undo block labelled `MCP: …`, so `undo_project` (or Cmd/Ctrl+Z) reverts exactly that edit. A multi-step edit that fails half way is undone, but only when its own block is the top undo entry, so an earlier edit is never undone by mistake. `run_plan` is all-or-nothing the same way. | `with_undo` in `reaper/mcp_*_lib.lua`, `reaper/mcp_plan_lib.lua` |
| **Validate, then write** | Indexes, files, colors and paths are checked before the first write. A refused call changes nothing and says why. | the `*-lib.test.ts` suites |
| **No dialogs** | An action whose name ends in `...` opens a modal dialog that would freeze REAPER and the bridge, so `run_action` refuses it unless `allowDialog: true`. `save_project` without a path on a never-saved project is refused, and `render_project` refuses when a target file exists. | `reaper/mcp_actions_lib.lua`, `reaper/mcp_project_lib.lua` |
| **Never closes or quits** | Quit, close/open/new project, project tabs and switching tabs are always refused, including inside a `Custom:` macro (every step is checked). | `reaper/mcp_actions_lib.lua` |
| **The master track is never deleted** | `delete_track` refuses it. | `reaper/mcp_tracks_lib.lua` |
| **FX chains and templates stay in REAPER's folders** | `save_fx_chain` and `save_track_template` take a name under `FXChains/` or `TrackTemplates/`. Absolute paths, drive letters and `..` are refused. An existing file is replaced only with `overwrite: true`. | `resource_path()` in `reaper/mcp_items_lib.lua` |
| **See everything it does** | Every command is logged with timing and errors in the bridge window, tagged by session. | `apps/bridge-ui` |

## The phone remote

**Phone remote** (Settings on the bridge page, off by default and behind the `phone-remote` flag) starts a small server
that listens on every network interface of your computer, on port 8097 or the next free one. Nothing listens before it is
turned on.

| Guarantee | How it works | Where |
|---|---|---|
| **Only paired phones** | A phone pairs with a code that works once, for 10 minutes, and is refused after 5 wrong tries. Every other call answers 401 without the cookie it got, and nothing reaches REAPER. The computer keeps only hashes of those cookies. | `apps/reaper-mcp-server/src/remote/phones.ts`, `server.ts` |
| **The bridge page, and no more** | The Navigator reads the song map, the transport and the names of the open projects, and can switch project, play, pause, move, loop, add a marker and render the mix to a temp file. `/bridge` is the whole bridge page, so a paired phone can also do what that page does on the computer: change Settings, save and restore snapshots, update and restart. Everything else REAPER's web interface can do is refused. | `api` and `pageOps` in `apps/reaper-mcp-server/src/remote/server.ts` |
| **Computer-wide Navigator** | Navigator controls the main REAPER and all running managed instances, including ones started later with their own remote off. The bridge page stays on the instance you paired through. Turning off a switch stops that server and forgets its phones. To revoke all access, turn off every remote and stop any started from the terminal. | `apps/reaper-mcp-server/src/remote/command.ts`, `reaper/mcp_remote_lib.lua` |
| **Gone when REAPER is** | The server stops within seconds of REAPER quitting. It starts again with REAPER while the switch is on, and the phones stay paired. One you started yourself (`reaper-mcp remote`) runs until you stop it, or until the bridge starts while the switch is on: the switch's own server then takes its place. | `apps/reaper-mcp-server/src/remote/command.ts` |

What it does not cover:

- **Read-only mode and Pause do not stop a paired phone.** They hold back agents; the phone is you, and can turn both off.
- **A paired phone can pair another.** Its bridge page shows Settings, with the pairing code in it.
- **With the flag on, an agent can turn the remote on too.** `open_phone_remote` starts the server and returns its link and
  pairing code, so the code is in your chat, and with your model's provider, for the 10 minutes it works. With the flag
  off the tool refuses; read-only mode and Pause refuse it as well. Only you can turn the remote off.
- **The page is plain HTTP.** Someone who can record the traffic on your network could copy a phone's cookie. Use it on
  networks you trust, or through Tailscale, which encrypts it.
- **REAPER's own web interface has no password.** `reaper-mcp setup` enables it on port 8099 for the bridge page, and
  REAPER listens on your network with it. Anyone who can reach that port can already control REAPER. They can also turn
  the phone remote on from there, even with the `phone-remote` flag off, read its pairing code and pair a device of
  their own, which can then fetch the rendered mix. Settings shows the switch whenever the remote is on, and how many
  phones are paired. To close that, set a password in REAPER (Preferences → Control/OSC/web) or block port 8099 in your
  computer's firewall. Then turn the phone remote on and off once: a device that is already paired stays paired until the
  remote is turned off.

## What is not enforced

- **Snapshots are not automatic.** The mix skills save a snapshot before and after a task, and `run_plan` has an
  optional `snapshotBefore`. The bridge never saves one on its own, so a raw tool call from another client does not
  get one.
- **Some things cannot be undone.** `snapshot_delete`; render files that `render_project` removes when you pass
  `overwrite: true`; the metronome and repeat toggles (REAPER does not undo them); and anything saved over your
  project file. Saving after a bad edit drops REAPER's undo history for it on reopen.
- **File writes are not all confined to REAPER's folders.** `save_project` with `path` writes any absolute `.rpp`,
  `render_project` / `render_versions` write to the project's render directory, and `separate_stems` writes to its
  `outDir`. Each refuses to overwrite an existing file unless you pass `overwrite: true`.
- **The action gate reads names, not behavior.** A ReaScript or SWS action can still open its own prompt.
- **Extensions are code.** An extension runs as your user, TypeScript in the MCP server and Lua in REAPER, with no
  permission model. Their tools are not in the allow-list `reaper-mcp init` writes, so Claude Code asks before each new
  one. See [Trust](EXTENSIONS.md#trust).
- **Your model sees what the tools return.** Track names, FX settings and file paths go to whichever model your client
  uses. reaper-mcp trains nothing. Apart from that model, it sends only [opt-out usage telemetry](../TELEMETRY.md) and read-only lookups of the built-in plugin knowledge in LoreKit (search terms such as plugin names; [where your data goes](../README.md#-clients-and-models)).

## Habits that make it boring

1. **Save, then work on a copy** of a project that matters (`save_project` with a `path` writes a copy and keeps the
   open project where it is).
2. **Turn on read-only mode** when you only want it to listen, measure or advise (`/critique` never writes either).
3. **Ask for a dry run** of a big edit: `run_plan` with `dryRun: true` lists what it would do and any conflicts.
4. **Snapshot first** for anything you may want to A/B: ask for one, or let the mixer skill do it.
5. **Keep the bridge window open** next to REAPER. Pause is one click.
