---
title: Antigravity CLI
summary: Using Google's Antigravity CLI with reaper-mcp. Community-tested, and memory needs one setting that init adds for you.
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

## Give it a memory

For notes that stay on your computer, run this, then restart `agy`:

```bash
reaper-mcp init --lorekit local
```

For a LoreKit account, make a key as in [Connect LoreKit](connect-lorekit.md), then paste this with your key in place of `lk_rw_YOUR_KEY`:

```bash
agy mcp add -e LOREKIT_MODE=remote -e LOREKIT_CACHE=on -e LOREKIT_MCP_URL=https://pqokxlhvnosogizsjztg.supabase.co/functions/v1/mcp -e LOREKIT_TOKEN=lk_rw_YOUR_KEY -e LOREKIT_TOOL_NAMES=underscore lorekit -- npx -y "@lorekit/cli@^1.87.0" mcp
```

If `/mcp` shows `lorekit` failing, npm may not be offering LoreKit 1.87.0 on your computer yet. Some security tools hide new releases for a few days.

## Worth knowing

- Memory needs LoreKit's underscore tool names, because Antigravity drops any tool with a dot in its name. See [Give it a memory](#give-it-a-memory).
- Antigravity asks before it uses a tool. Its own permission settings decide how often.
- Running [a second REAPER](second-reaper.md)? Keep its name to 20 characters or fewer, or some tools get dropped.

## How well it's tested

Community-tested. A community member got reaper-mcp working in Antigravity CLI; the maintainer hasn't run it. The automatic setup and the memory setting follow Google's documentation and haven't been tried against the real app. The Antigravity desktop app and editor are untested. If something breaks, say so on [GitHub](https://github.com/mthines/reaper-mcp/issues).
