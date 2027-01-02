---
title: Install and connect
nav: Install and connect
summary: Three commands, then start REAPER. About five minutes, most of it downloading.
section: start
order: 5
poster: media/video-install.webp
youtube: -Ruh0vJryx8
duration: 3 min
---

You'll paste three commands into a terminal, then start REAPER. That's it. No cloning, no building.

## Before you start

Have [REAPER, an AI app and Node.js](what-you-need.md) installed, and install the AI app *first*: `init` can only connect apps it finds. Never used a terminal or Claude Code? [Start here](set-up-your-ai-app.md). If you only just installed Node.js, open a fresh terminal window afterwards.

## The three commands

Open a terminal (Terminal on Mac, PowerShell on Windows) and paste these one at a time:

```bash
npm install -g @mthines/reaper-mcp
reaper-mcp setup
reaper-mcp init
```

- `npm install` downloads reaper-mcp.
- `setup` puts the connector files into REAPER and opens a small status window next time REAPER starts.
- `init` finds the AI apps on your computer (Claude Code, Codex CLI, Gemini CLI, Antigravity CLI, Cursor) and connects each one.

`setup` ends by offering to run `init` and a health check. Pressing Enter twice does both.

![reaper-mcp init finds four AI apps and connects them all](media/every-harness.webp)

## Start REAPER

Start REAPER, or restart it if it was open. A small status window appears and shows a green light when the connector is running. If you'd rather not restart, run `mcp_bridge.lua` from REAPER's action list (**Actions → Show action list → Load ReaScript…**).

## Check it's connected

If Claude Code was already open, quit it first. Then open a terminal in any folder (your song folder is fine), type `claude`, then `/mcp`. You should see `reaper` listed as connected. In another app, [its guide](set-up-your-ai-app.md) says where to look.

Then check it can reach REAPER:

> say: Are you connected to REAPER? What's the project tempo?

If it answers with your tempo, you're done. Next: [your first conversation](first-conversation.md), then [connect LoreKit](connect-lorekit.md) so it remembers. No account? `reaper-mcp init --lorekit local` keeps its notes on your computer instead ([how](local-lorekit.md)).

## Prefer ReaPack?

::: details Install the REAPER side with ReaPack

In REAPER, go to **Extensions → ReaPack → Import repositories…** and paste:

```
https://github.com/mthines/reaper-mcp/releases/latest/download/index.xml
```

Then **Browse packages**, search for `reaper-mcp` and install the three packages (connector, meters, status page). ReaPack will offer updates like any other package.

You still run `npm install -g @mthines/reaper-mcp` and `reaper-mcp init` for the AI app side. Run `reaper-mcp setup` once too if you want the connector to start with REAPER.

:::

## Updating later

Run `reaper-mcp update`, or press **Update** in the status window inside REAPER. It does the same thing and then offers a **Reload** button. After you reload, a short note offers **See what's new**. It won't restart anything on its own.

Installed the REAPER side with ReaPack? ReaPack updates that part: in REAPER choose **Extensions → ReaPack → Synchronize packages**. The server Claude Code runs updates with `npm install -g @mthines/reaper-mcp@latest`. The status window tells you the same when it sees a ReaPack install.

## When the update can't finish

If the update fails with a message that npm can't offer the newest version, something between your computer and npm is hiding it. A security tool or a company proxy can do that. Waiting a day often fixes it. Or install from a clone, which doesn't use npm:

```bash
git clone https://github.com/mthines/reaper-mcp.git && cd reaper-mcp && ./scripts/install.sh
```

Later, `./scripts/update.sh` in that folder brings it up to date.

## Something's off?

Run `reaper-mcp doctor`. It checks each piece and says how to fix what's wrong.

- **The status window isn't showing a green light.** The connector isn't running. Run `mcp_bridge.lua` again from REAPER's action list.
- **Your AI app can't see REAPER.** Install the AI app first, then run `reaper-mcp init` again, and restart the app. In Claude Code, `/mcp` should list `reaper`.
- **`reaper-mcp: command not found`.** Close the terminal and open a new one. Still missing? Node.js isn't installed, or `npm install` failed; run it again and read the last lines it prints.
- **Missing skills** (the `/mixer` and `/critique` commands). Run `reaper-mcp install-skills`. It never overwrites files you edited.
- **Loudness, masking and stem tools don't work.** They need a small add-on. When one of them fails for that reason, the status page says so and shows an **Install** button: press it and a notification follows the install, then ask your AI to try again. Or run `reaper-mcp setup-sidecar` yourself (needs Python 3.10 or newer).

More in the [FAQ](faq.md).
