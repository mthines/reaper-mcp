---
title: FAQ and fixes
nav: FAQ and fixes
summary: Quick answers to the questions people ask first, and what to try when something isn't working.
section: know
order: 5
---

## Questions

### Do I need to know how to code?

No. You paste three commands to install, then type in plain words.

### Is this voice control?

No. You type to it, like any chat. Use your OS dictation if you'd rather speak.

### Will it replace me?

No. It handles the tedious, measurable parts. Taste and the final call stay with you, and it explains itself so you can push back. See [honest expectations](honest-expectations.md).

### Can it do things the tools don't cover?

Usually, yes. It can search REAPER's roughly 6,000 actions and run one, so anything you'd do from a menu or shortcut is in reach. [What it can do](what-it-can-do.md).

### Can it wreck my project?

Every edit is one undo step, and the mix skills snapshot first. [What is and isn't guarded](undo-and-safety.md).

### Do my audio files get uploaded?

No. reaper-mcp analyses audio on your computer. The assistant sees measurements and settings, not your audio files. Your AI provider sees what the assistant sees, like track names and plugin settings.

### Does it run on your server? Do I pay for traffic?

No server: reaper-mcp runs on your computer. The only traffic you pay for is your AI app plan. [How it works](how-it-works.md) has the whole flow.

### What does it cost?

reaper-mcp and LoreKit are free and open source. You need REAPER and an AI app plan. [Who pays for what](how-it-works.md#who-pays-for-what).

### Which plugins does it work with?

Any plugin REAPER can load. It knows some already, and [learns](teach-it-a-plugin.md) the rest.

### Which AI apps?

Claude Code is the one it's built and tested around. Codex CLI, Gemini CLI, Antigravity CLI and Cursor connect with `reaper-mcp init`. Each has [its own guide](set-up-your-ai-app.md).

### Do I need LoreKit?

No. Without it, everything works but it starts fresh each conversation, and `/learn-plugin` can't save. [Connect it](connect-lorekit.md) when you want it to remember, with an account or with no account at all: `reaper-mcp init --lorekit local` keeps the notes on your computer ([how](local-lorekit.md)).

### What if LoreKit is down?

With an account connected [the recommended way](connect-lorekit.md#3-add-it-to-claude-code), the assistant keeps a saved copy of your notes. When LoreKit can't be reached it answers from that copy, and what it writes waits until LoreKit is back ([what you'll see](connect-lorekit.md#when-lorekit-is-down)). The no-account route never needed LoreKit.

### What does it collect?

See [what gets collected](telemetry.md). Short version: counts of which tools ran, never your projects, names or audio, and you can turn it off.

## Fixes

### Which piece is broken?

Follow the chain in [How the pieces connect](what-you-need.md#how-the-pieces-connect), from you to REAPER, and check each link:

- **AI app to reaper-mcp**: run `reaper-mcp doctor`. It shows which AI apps are connected; `reaper-mcp init` connects the rest.
- **reaper-mcp to the connector**: the status window shows a green light while the connector runs. `reaper-mcp status` checks the same from the terminal.
- **Connector to REAPER**: REAPER is open and the connector started with it. If not, see the next answer.
- **Audio analysis**: the tools that listen to the audio (loudness, masking, stems, transients, alignment and more) need it. See [the fix below](#loudness-masking-or-stem-tools-fail).

### The status window doesn't show a green light.

The connector isn't running. In REAPER, run `mcp_bridge.lua` from the action list.

### My AI app can't see REAPER.

Run `reaper-mcp init` again after installing the AI app. Then `reaper-mcp doctor`.

### `/mixer` and `/critique` aren't found.

Run `reaper-mcp install-skills`.

### The assistant says memory isn't connected.

In Claude Code, type `/mcp`. If `lorekit` isn't there, follow [Connect LoreKit](connect-lorekit.md), or run `reaper-mcp init --lorekit local` for the no-account version ([fixes](local-lorekit.md#somethings-off)). If it works in one folder but not another, it was added for that folder only: add it again with `--scope user`.

### Loudness, masking or stem tools fail.

Install the audio add-on: press **Install** in the notice on the status page (it appears when a tool fails for that reason), or run `reaper-mcp setup-sidecar` (Python 3.10+).

### The window shows an old version.

Run `reaper-mcp update`, or use **Update** in the window, then **Reload**.

### Everything's weird.

Run `reaper-mcp doctor` first. It names the broken piece.

Still stuck? Ask in the [Discord](https://discord.gg/Eg8tznuXp4) or [open an issue](https://github.com/mthines/reaper-mcp/issues).
