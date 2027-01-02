---
title: Keep LoreKit on your computer
nav: Local LoreKit
summary: No account needed. One command, and the assistant keeps its notes as plain files in your home folder.
section: yours
order: 2
keywords: offline local memory no account lorekit
---

[LoreKit](https://lorekit.io) is the memory the assistant reads before it works and writes to when it learns something. [Connect LoreKit](connect-lorekit.md) covers the account route. This page is the other one: the notes stay on your computer as Markdown files in a `.lorekit` folder in your home folder. Nothing is sent anywhere, and it works offline. About two minutes.

## Local or an account?

| | On your computer | LoreKit account |
|---|---|---|
| Sign-up | None | Free, at lorekit.io |
| Setup | One command | A key and a command, about five minutes |
| Where the notes live | The `~/.lorekit` folder | Your account |
| Works offline | Yes | Partly: a saved copy covers outages |
| Status window's Plugins tab lists them | No | Yes, with a read-only key |

Everything else is the same: the same skills, the same kinds of notes, and the built-in plugin knowledge still comes along when you're online. Not sure? Start local. You can [switch later](#switch-between-local-and-an-account).

## You'll need

- **reaper-mcp [installed](install.md)**, and your AI app installed *first*. `init` can only connect apps it finds.
- **Node.js**, which reaper-mcp needs anyway. The LoreKit command downloads itself the first time it's used. Prefer to install it yourself? `npm install -g @lorekit/cli`.

## 1. Run one command

In a terminal:

```bash
reaper-mcp init --lorekit local
```

It does what a plain `init` does, then adds a `lorekit` server next to `reaper` in each app it finds: Claude Code, Codex CLI, Gemini CLI, Antigravity CLI and Cursor. [Antigravity CLI](antigravity-cli.md) gets underscore tool names, which it needs. For each one it prints either `Local LoreKit memory added`, or `already has a "lorekit" server: left as it is`. Running it again is safe. To use only some apps, add `--harness claude,codex`.

## 2. Restart your AI app

Quit it completely and start it again. Apps read their connections when they launch.

## 3. Check it worked

In Claude Code, type `/mcp`. You should see both `reaper` and `lorekit` as connected. Then:

> say: /mix-memory status

The first time it uses memory, Claude Code asks permission. Choose **Yes, and don't ask again**. The very first start can take a few seconds while the LoreKit command downloads, so be online for that one.

## 4. Teach it something

[`/learn-plugin`](teach-it-a-plugin.md) now saves into your own folder.

> your-call: Only what you ask it to remember is saved, and you can look at it or delete it any time. [How it remembers](it-remembers.md).

## See what it saved

Each note is a file under `~/.lorekit`, so you can back the folder up like any other. These commands list and print them:

```bash
lorekit list --scope project::reaper-mcp
lorekit show project::reaper-mcp::user::plugins::fabfilter/pro-q-3
```

No `lorekit` command installed? Put `npx @lorekit/cli` in its place.

## Bring notes you already have

Plugin notes written as Markdown files (the format is on [GitHub](https://github.com/mthines/reaper-mcp/blob/main/knowledge/contributions/README.md)) move over with one command. Without `--yes` it only lists what it would add:

```bash
reaper-mcp knowledge import ~/my-plugin-notes
reaper-mcp knowledge import ~/my-plugin-notes --local --yes
```

It never overwrites a note that's already there.

## Switch between local and an account

`init` never replaces a `lorekit` server an app already has. To switch, remove the old one first:

- **Claude Code:** `claude mcp remove lorekit --scope user`
- **Codex CLI:** `codex mcp remove lorekit`
- **Gemini CLI:** `gemini mcp remove --scope user lorekit`
- **Antigravity CLI:** `agy mcp remove lorekit`
- **Cursor:** delete the `lorekit` entry in `~/.cursor/mcp.json`

Then run `reaper-mcp init --lorekit local` for the local memory, or follow [Connect LoreKit](connect-lorekit.md#3-add-it-to-claude-code) for an account. Notes don't move between the two. Each keeps what it saved, and the assistant only sees the one that's connected.

## Something's off?

- **`lorekit` isn't in `/mcp`.** Restart the app. Still missing? Run `reaper-mcp init --lorekit local` again and read the line for your app.
- **It says `already has a "lorekit" server`.** The app has a memory already, hosted or local. To use the local one, [switch](#switch-between-local-and-an-account).
- **It says `Could not add local LoreKit memory`.** It prints the command to add it yourself. Run that in a terminal.
- **It's listed but fails to start.** Run `node --version` to check Node.js is installed. The first start also needs internet to fetch the LoreKit command. To skip that, run `npm install -g @lorekit/cli`, [remove](#switch-between-local-and-an-account) the `lorekit` entry, and run `reaper-mcp init --lorekit local` again so it registers the installed command. Antigravity CLI always runs it through npx.
- **The status window's Plugins tab is empty.** It reads an account, so it doesn't list local notes. Use the commands above.
- **The assistant says it can't save.** Ask it to check `/mcp`. Without LoreKit, hosted or local, `/learn-plugin` has nowhere to put the record.
