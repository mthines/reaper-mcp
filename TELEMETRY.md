# Telemetry

reaper-mcp is built by one developer — me, in my spare time. Pseudonymous usage telemetry is the only way I can see which tools people use, which ones fail, and where things are slow, so it's **on by default**. You can turn it off any time, and setup asks you before anything is sent.

The Claude plugin (see [docs/PLUGIN-DIRECTORY.md](docs/PLUGIN-DIRECTORY.md)) asks first: telemetry is **off** there until you tick *Share anonymous usage data* in the plugin's options.

## Opting out

Any one of these turns it off:

```bash
reaper-mcp telemetry off       # asks once more at a terminal (Enter keeps it on), then saves in ~/.reaper-mcp/config.json
REAPER_MCP_TELEMETRY=0         # environment variable
DO_NOT_TRACK=1                 # the common convention, honored too
```

`reaper-mcp telemetry status` (or `reaper-mcp doctor`) shows the current state and why. `reaper-mcp telemetry on` turns it back on. Restart Claude Code (or run `/mcp`) so the running server picks up the change.

## When you opt in or out

Your answer at setup, and `reaper-mcp telemetry on` / `off` when it changes your choice, sends **one** event, so I can count how many people opt in and how many opt out. Without it, everyone who opts out would be invisible, and I'd have no idea how many people use reaper-mcp at all.

That event carries only:

- on or off
- where you chose: the setup question, setup without a terminal (the notice was shown and the default kept), or the `telemetry` command
- reaper-mcp version, OS type and version

It carries **no install id** and nothing else from your machine, so it can't be linked to any usage telemetry you sent before or after. It is sent once per change: running `telemetry off` twice sends one. After an opt-out, nothing else is sent.

It is not sent when `DO_NOT_TRACK=1` or `REAPER_MCP_TELEMETRY=0` is set, or when you use your own `OTEL_*` exporters. Set one of those before `reaper-mcp telemetry off` (or before setup) if you'd rather opt out without being counted.

## What is sent

For each tool call:

- the tool name and the bridge command it ran (e.g. `set_fx_parameter`). Only the names of reaper-mcp's own tools: a tool that comes from an extension on your machine is sent as `<extension>`, and a call to a tool that does not exist is counted as `<unknown>` without the name that was asked for. One gap: the bridge command an extension sends itself (not a tool name) is not bounded yet
- the tool's feature area, a fixed list of names such as `fx`, `tracks` or `analysis` (`uncategorized` for a tool in none, `extension` for an extension's)
- which MCP client called, as the client reported itself when it connected: its name and version (e.g. `claude-code`, `2.1.3`), so a client that misbehaves can be found. The name is sent only when it is one of a fixed list of known clients (Claude Code, Cursor, VS Code, Codex, Gemini CLI, Zed and similar); any other name, such as a host or user name, is sent as `other`. The version is sent only as dotted numbers with an optional pre-release word like `-beta.2`, otherwise it is left out, so it can't carry text about you
- whether it succeeded, and if not, the **kind** of error (`timeout`, `tool_error`, …)
- if it failed because a setup step is missing, which one: the audio sidecar isn't installed, the bridge isn't running, or REAPER runs an older bridge (one of those words, never the message)
- how long it took
- how many calls to a tool that does not exist a client made, and how many tool-call records this process left out because it sent more than 600 in a row and then more than one per five seconds (a client calling in a loop). Those calls are still timed and counted; only the per-call record is dropped
- for key and chord detection: whether it read MIDI, rendered audio or a file, which engine it used, how many chords it found and how sure it was of the key (never the key or the chords)
- for plugin research runs (`/learn-plugin`, or `/mixer` or `/mastering` looking up a plugin they don't know): how the run ended (new record, refined, plugin not installed, failed to load, LoreKit not connected), which skill started it and how many plugins it researched at once, how long it took, the plugin's category (`compressor`, `eq`, …) and style (`transparent`, `vintage`, …) and its format (VST3, AU, CLAP, JS, …, and whether it's an instrument), its number of parameters as a range (`16-63`), how many were tested, how many sources were cited and questions left open, and whether the scratch track was cleaned up. Anything outside these fixed lists is sent as `other`. Never the plugin's name, and never details that point to one plugin in combination, such as its exact parameter count or whether it has a built-in record
- for plugins made with `/make-plugin`: whether each write was accepted or why it was refused (a fixed list: `written`, `refused_lint`, `refused_breaking`, `refused_exists`, `refused_name`, `refused_presets`, `refused_accent`, `failed`), whether it replaced an earlier version, and the plugin's **size and shape** as capped counts and ranges: how many controls it has, how many are in the core view and how many under Advanced, the file size as a range (`8-16k`), the version number, how many lint problems and warnings there were and how many suggested presets were written (never their names or values), and whether its accent colour is automatic, a named colour or a custom one (`auto`, `named`, `custom`; never the colour itself). When a run ends: how it ended (`shipped`, `compile_failed`, `checks_failed`, `abandoned`), how many rounds it took, how many checks passed and failed, which of the three shipped examples it started from (or `none`) and how long it took. Never the plugin's name, what you asked for, its code or any control's label. The plugins themselves contain no telemetry
- for the built-in knowledge tools (`list_builtin_knowledge`, `get_builtin_knowledge`): where the answer came from (`live`, `cache`, `stale` or `snapshot`, the copy shipped in the package, used when LoreKit does not answer), whether the circuit breaker that skips LoreKit after repeated failures was `open` or `closed`, and why LoreKit did not answer (`timeout`, `network`, `rate_limited`, `http_5xx`, `http_4xx`, `bad_response`, `breaker_open`). Never the key or the search text asked for
- when a tool call ran under a feature flag: the flag's key, which variant it resolved to and why (`static`, `split` or `override`), so an A/B test can compare its arms. Flags are declared by the developer ([docs/FEATURE-FLAGS.md](docs/FEATURE-FLAGS.md)); never the install id on those attributes
- reaper-mcp version, OS type and version, Node.js version
- a random install id (`~/.reaper-mcp/install-id`), so one person's calls can be grouped without knowing who they are

While the phone remote runs, its server sends the same for the two bridge commands it uses to load the song map and render the mix: the command, whether it succeeded or the kind of error, and how long it took. Never the song, its name or anything about your phone. Play, pause and the other buttons send nothing.

Once per server start, whether an MCP client (your agent) connected to it, and which one (name and version, above). A server started with no agent attached, by a script or a package scanner, is not counted as someone using reaper-mcp.

Plus periodic health numbers for the REAPER bridge, such as whether it's running and how fast its loop runs, and whether the bridge answered at startup and, if not, which setup step is missing: REAPER not found, bridge not installed, never started, or stopped (one of those words, never a path). The same word is attached to any tool call refused because the bridge wasn't running. At startup, also: whether REAPER itself is running when the bridge doesn't answer (to tell a closed REAPER from a stopped bridge), how long ago the bridge last answered as a coarse range (under a minute, an hour, a day, a week, or longer), whether the bridge is set to start with REAPER, whether the audio sidecar is installed, and whether that start updated REAPER's reaper-mcp files or added the start-with-REAPER block (yes or no each). Also how this copy was installed (npx, a global npm install, a git clone, or other), and for npx what it was asked for: a fixed version, a version range, `latest`, no version, or another tag such as `beta` (that word only, never the version or the command). Whether a newer release is out, from the last answer of the update check below (yes or no; not sent when the update check is off or has never had an answer). And on the first start after `reaper-mcp update`, whether the bridge page's Update button or the command in a terminal installed it.

## What is never sent

- your projects, track names, plugin names or settings
- tool parameters (values, positions, names you type), apart from the fixed values and counts a plugin research run or a `/make-plugin` run reports (above)
- error messages or stack traces, which can contain any of the above
- file paths, your user name, host name or machine id
- audio, MIDI or anything rendered

Nothing is collected while telemetry is off, apart from the single event at the moment you turn it off (above). If you set your own `OTEL_*` exporter variables, telemetry goes only to your destination, in full, and nothing goes to the developer.

## The bridge page

The bridge status page (`mcp_bridge.html`, opened from REAPER) sends its own pseudonymous usage statistics so I can see which parts of it people use: which views you open (Calls, Tools, Sessions, Plugins), how long the What's new drawer stays open, which buttons and settings you use (Teach, Contribute, Publish, filters, the timeline range…), whether the bridge goes offline while the page is open, which variant of a feature flag the page ran with (the flag's key and variant, once per page load, so an A/B test can compare its arms), page load speed, and the kind of error when the page's own code fails (e.g. `TypeError`, never the message), with where the page caught it (thrown, a failed background task, or the page's own error notice) and whether your browser had translated the page; for an error from the browser's page structure, also the name of the browser call that failed, such as `Node.removeChild`. Each event carries a random id kept in that browser, the reaper-mcp version, and whether the page runs as the bridge window, an installed app or a browser tab. The full list is in [`apps/bridge-ui/tracking-plan.yaml`](apps/bridge-ui/tracking-plan.yaml).

It never sends plugin, track, project or agent session names, what you type in the search box, your LoreKit tokens, the page's address (host or LAN IP, or the folder you opened the file from: a page opened as a file reports only that it was a file), or the bridge's polling. The page also tells your browser to pass on no previous-page address when you move between its views. That covers only what the page itself sends: a visit that arrives from another page carries whatever that page passes along, such as the website's address when you use its "Back to the bridge" link, or the full address of an older version of this page.

Separately from these statistics, the Plugins tab reads the plugins everyone shares from `reaper-mcp.vercel.app`. Which plugins you have installed is worked out on the page and never sent. When the page is open it asks on its own for the names of all known plugins, and for how many were added since you last looked at the new plugins (it sends the date of the newest one you have seen). Beyond that, the site gets what you ask it for: the search text while the Plugins tab is open, and the record's name (such as `fabfilter/pro-q-3`) when you open a known plugin. Like any website, it also sees your IP address. No random id goes with these requests.

Turn the statistics off under **Settings → Privacy → Share usage statistics** on the page. It is also off when your browser sends Global Privacy Control or Do Not Track, and in the `?demo` preview. The page keeps its own setting, so `reaper-mcp telemetry off` doesn't switch it off. The code is in [`apps/bridge-ui/src/lib/analytics.ts`](apps/bridge-ui/src/lib/analytics.ts).

## The website's guides and changelog

The public website's guides (`/docs`) and changelog (`/changelog`) measure how they are read, so the guides can be improved: which pages are opened, how far down a page people scroll, which code blocks and prompts are copied, which videos are played, which links are followed (the demo, the install guide, GitHub, Discord), which buttons and links are pressed (the visible name of the control and the part of the page it sits in, cut to 40 characters, never anything you type), page load speed and the website's own errors. They also record a **session replay**: a reconstruction of what the page showed and where the pointer went, so a confusing step can be seen rather than guessed. Anything typed into a field (the search box) is masked before it leaves the browser; the page text is the public guides themselves. Each visit carries a random id kept in that browser.

The address's query is dropped from the page address the events carry, so a link back to your own bridge page (`?bridge=`) is not sent with them. The events do record whether the visit arrived through that link (`site.via`: `bridge` when you opened the guides from your bridge page, `web` otherwise): only that it was there, never the address. The session replay records the page as it was shown, though: once you have arrived from your bridge page, that browser remembers the link back to it, so the replay of that visit and of later ones includes its address (a `localhost` address on your own computer). It is off when your browser sends Global Privacy Control or Do Not Track, and the live demo at `/` sends nothing. The events are listed under `site:` in [`apps/bridge-ui/tracking-plan.yaml`](apps/bridge-ui/tracking-plan.yaml); the code is `startSiteAnalytics()` in [`apps/bridge-ui/src/lib/analytics.ts`](apps/bridge-ui/src/lib/analytics.ts).

## Update check

Separately from telemetry, and whether telemetry is on or off, an npm install asks the npm registry at most once a day which version of `@mthines/reaper-mcp` is the latest, so your agent can tell you when a newer release is out (at most once a day). It is a plain request for the package's public version number and sends nothing about you; the answer is kept in `~/.reaper-mcp/update-check.json`. Turn it off with `REAPER_MCP_UPDATE_CHECK=0` or `NO_UPDATE_NOTIFIER=1`. A git clone never asks.

Those two settings don't cover one other local file: when `reaper-mcp update` installs a release, it leaves `~/.reaper-mcp/last-update.json` (which way it was run and the release it installed) for the first start of that release to read and delete. It makes no request; with telemetry on, that start reports only whether the bridge page or the command installed it.

## Where it goes

The data goes to an observability backend ([Dash0](https://www.dash0.com)) over OTLP, into a dataset only the developer can read. The ingest token built into the CLI can only write to that dataset, not read from it. The code that decides all of this is in [`apps/reaper-mcp-server/src/telemetry-consent.ts`](apps/reaper-mcp-server/src/telemetry-consent.ts).
