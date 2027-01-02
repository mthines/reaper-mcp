---
title: Antigravity CLI
summary: Using Google's Antigravity CLI with reaper-mcp. Community-tested, and memory does not work there yet.
section: apps
order: 4
keywords: google agy gemini
---

Antigravity CLI (`agy`) is Google's terminal app, the successor to Gemini CLI for personal accounts.

## Get it

Follow [Google's getting started page](https://antigravity.google/docs/getting-started), then type `agy` and sign in.

## Connect it

Run [the three install commands](install.md). `init` registers reaper-mcp with `agy mcp add`, which writes to `~/.gemini/config/mcp_config.json`, and puts the skills in `~/.agents/skills`. If `init` doesn't list Antigravity CLI, run `reaper-mcp update` first.

## Check it

Restart `agy`, then type `/mcp`, or run `agy mcp list` in a terminal. `reaper` should be connected.

> say: List the tracks in my REAPER project and tell me the tempo.

## Run the skills

Each skill is a slash command: `/mixer`, `/critique` and the rest. `/skills` lists them.

## Worth knowing

- **Memory doesn't work here yet.** Antigravity drops any tool with a dot in its name, and every LoreKit tool has one. `init` skips it and says so. The REAPER tools work, but each conversation starts fresh and `/learn-plugin` can't save.
- Antigravity asks before it uses a tool. Its own permission settings decide how often.
- Running [a second REAPER](second-reaper.md)? Keep its name to 20 characters or fewer, or some tools get dropped.

## How well it's tested

Community-tested. A community member got reaper-mcp working in Antigravity CLI; the maintainer hasn't run it. The automatic setup follows Google's documentation and hasn't been tried against the real app. The Antigravity desktop app and editor are untested. If something breaks, say so on [GitHub](https://github.com/mthines/reaper-mcp/issues).
