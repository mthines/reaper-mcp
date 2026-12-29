# REAPER MCP

Control a live [REAPER](https://www.reaper.fm/) session from Claude. Ask for what you hear ("the vocal is harsh around 3 kHz", "gain stage the drums", "master this to -14 LUFS") and Claude measures the session, decides, and makes the change in REAPER while you listen. Every edit is one undo point, so `undo_project` (or Ctrl+Z in REAPER) takes it back.

The plugin starts the `reaper-mcp` server on your computer. It talks to a small Lua script running inside REAPER; nothing about your session leaves your machine except what is listed under [Privacy policy](#privacy-policy).

## What you need

- REAPER 6 or newer, on macOS, Windows or Linux
- Node.js 20 or newer (the plugin runs the server with `npx`)
- A client that runs local MCP servers: Claude Code, or Cowork sessions on your computer. Chat on claude.ai ignores local servers.

## First run

1. Install the plugin and start a session. The first tool call installs the REAPER side (see [What the plugin installs](#what-the-plugin-installs)) and tells you so.
2. Restart REAPER once. The bridge starts with REAPER from then on.
3. Ask Claude something about your session, for example: "List my tracks and tell me which ones are too loud."

If REAPER is not open when Claude asks, the tool answers that the bridge is not running, and Claude tells you what to start.

## Example prompts

- "List my tracks with their levels and tell me which are clipping."
- "Gain stage everything to a sensible starting point, then show me the before and after."
- "Add a compressor to the lead vocal and set it up for a gentle 3 dB of reduction."
- "Measure the loudness of the master and bring it to -14 LUFS integrated without clipping."
- "Insert a MIDI item on the piano track and write a four-bar chord progression in A minor."

## What the plugin installs

Because this plugin has no separate setup step, the first time it runs it copies these files into your REAPER resource folder, and nowhere else:

- `Scripts/mcp_bridge.lua` and its helper libraries, the bridge Claude's commands go through
- `Effects/reaper-mcp/`, the analyzer and meter plugins used for metering (JSFX)
- a start-with-REAPER block in `Scripts/__startup.lua`, which you can turn off by deleting the block marked `reaper-mcp: start the bridge with REAPER` from that file

It never edits `reaper.ini` and does not install the bridge status page. That page needs REAPER's web interface and has its own usage statistics (see [Privacy policy](#privacy-policy)); run `npx @mthines/reaper-mcp@0.104.0 setup` once if you want it, and answer no when it offers to connect your AI tools, because the plugin already did that. Commands travel as small JSON files in `Scripts/mcp_bridge_data/` inside the same folder.

## Tool set

The plugin's **Tool set** option picks which tools Claude gets. `full` (the default) offers every tool. If your client limits how many tools it accepts, or Claude picks the wrong tool, choose `mixing`, `music`, `analysis` or `minimal`.

## Optional: audio analysis (Python sidecar)

Tools that analyse audio files (perceptual scores, stem separation, loudness curves, chord and transient detection from audio) need a Python 3.10+ helper that you install yourself with `npx @mthines/reaper-mcp@0.104.0 setup-sidecar`. It downloads model weights (about 830 MB for the aesthetics model) from their public hosts the first time. Without it those tools answer with the one command to run; everything else works.

## Privacy policy

reaper-mcp runs on your computer. This is what it collects, uses, stores, shares and keeps.

**Collected and used.** The server sends no usage data unless you turn on **Share anonymous usage data** in the plugin's options (off by default). When on, it sends pseudonymous usage data: which tools ran, whether they failed and with what kind of error, how long they took, the reaper-mcp, Node.js and OS versions, and health numbers for the REAPER bridge, grouped under a random install id. It never sends your projects, track or plugin names, settings, tool parameters, file paths, error text, audio or MIDI. [TELEMETRY.md](https://github.com/mthines/reaper-mcp/blob/main/TELEMETRY.md) lists every field.

**Where it goes.** Usage data, when enabled, goes to `ingress.europe-west4.gcp.dash0-dev.com`, run by the developer on Dash0's observability platform in the EU. The server's one other network call is `pqokxlhvnosogizsjztg.supabase.co`, used by the `list_builtin_knowledge` and `get_builtin_knowledge` tools to read public mixing knowledge from LoreKit; it sends the search text or record key you ask for, nothing else. The bridge's status page, when you open it in REAPER, reads the same public knowledge from `reaper-mcp.vercel.app` and sends the text you search its Plugins tab for and the key of a record you open; the plugins you have installed are never sent. The update check is switched off in the plugin; updates arrive through the plugin.

**Third-party sharing.** Usage data is not sold or shared with anyone else. Dash0 processes it for the developer.

**The bridge status page.** If you install it with `setup`, the page (a web page REAPER serves to your browser) has its own usage statistics, on by default and switched off under Settings → Privacy in the page; the plugin's option does not cover it. It is not installed by this plugin.

**Stored on your computer.** The random install id lives in `~/.reaper-mcp/install-id`; bridge files and logs live in REAPER's `Scripts/mcp_bridge_data/` and are pruned after 7 days. Snapshots you save live in your project's `.reaper-mcp/snapshots/` folder.

**Retention and deletion.** Turning the option off stops sending at once. Usage data is kept in the developer's Dash0 dataset until it is deleted; to have the data for your install id deleted, open an issue (below) with the id from `~/.reaper-mcp/install-id`.

**What leaves your machine for other reasons.** Nothing else, except that the optional stem separation downloads its model weights from the model host the first time you use it. The tools you call can write files you ask for (renders, MIDI, stems) to folders on your computer.

Full details: [TELEMETRY.md](https://github.com/mthines/reaper-mcp/blob/main/TELEMETRY.md).

**Contact.** Mads Thines Coello, via [GitHub issues](https://github.com/mthines/reaper-mcp/issues).

## Support

Questions, bugs and deletion requests: [github.com/mthines/reaper-mcp/issues](https://github.com/mthines/reaper-mcp/issues). Documentation: [reaper-mcp.vercel.app/docs](https://reaper-mcp.vercel.app/docs).

## License

MIT. See [LICENSE](LICENSE).
