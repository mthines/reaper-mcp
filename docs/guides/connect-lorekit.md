---
title: Connect LoreKit so it remembers
nav: Connect LoreKit
summary: A free account, one key, one command. Then it keeps what it learns about your plugins and your taste.
section: yours
order: 1
poster: media/video-connect-lorekit.webp
youtube: wJHx1RdxrVk
start: 4:08
end: 4:50
duration: 1 min
---

The assistant starts every conversation from scratch. [LoreKit](https://lorekit.io) is a free memory it reads before it works and writes to when it learns something. It's optional, but [`/learn-plugin`](teach-it-a-plugin.md) needs it, and it carries your corrections and favourite plugins over to the next song. [More on what it stores](it-remembers.md).

## Pick a route

- **No account, notes on your computer.** One command and a restart, about two minutes:

  ```bash
  reaper-mcp init --lorekit local
  ```

  The whole walk-through, with checks and fixes, is [Keep LoreKit on your computer](local-lorekit.md).
- **A free LoreKit account.** The steps below, about five minutes. The notes live in your account, a saved copy [covers outages](#when-lorekit-is-down), and the status window's Plugins tab can list them.

Not sure? Start local. You can [switch later](#switch-between-an-account-and-local).

## 1. Make an account

Go to [lorekit.io](https://lorekit.io) and sign in (GitHub, email, or a magic link).

## 2. Create a key

In LoreKit, open **Settings → API keys** and click **Generate new token** (LoreKit says token; same thing).

- Name it something you'll recognise, like `reaper-mcp`.
- Pick **read + write**. The key starts with `lk_rw_`.
- Copy it now. LoreKit only shows it once.

Treat it like a password, and never paste it into the chat.

## 3. Add it to Claude Code

Leave Claude Code with `/exit` first. Then, in the terminal, paste this with your key in place of `lk_rw_YOUR_KEY`. It's one long line; paste it whole:

```bash
claude mcp add --env LOREKIT_MODE=remote --env LOREKIT_CACHE=on --env LOREKIT_MCP_URL=https://pqokxlhvnosogizsjztg.supabase.co/functions/v1/mcp --env LOREKIT_TOKEN=lk_rw_YOUR_KEY --scope user lorekit -- npx -y @lorekit/cli mcp
```

It runs LoreKit's command on your computer, which keeps a saved copy of your notes; the first start downloads it. The key sits in Claude Code's MCP config file, so treat that file like the key.

`--scope user` makes it work whichever folder you start Claude Code in. Then start Claude Code again with `claude`.

::: details Without the outage fallback

A direct connection also works, with no saved copy:

```bash
claude mcp add --transport http --scope user lorekit https://pqokxlhvnosogizsjztg.supabase.co/functions/v1/mcp --header "Authorization: Bearer lk_rw_YOUR_KEY"
```

:::

::: details Using Cursor, Codex CLI, Gemini CLI or Antigravity CLI instead

Use the app's **global** settings with the same variables. Codex CLI takes them as `codex mcp add lorekit --env … -- npx -y @lorekit/cli mcp`, and Gemini CLI as `gemini mcp add --scope user -e … lorekit npx -- -y @lorekit/cli mcp`. For Cursor, edit `~/.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "lorekit": {
      "command": "npx",
      "args": ["-y", "@lorekit/cli", "mcp"],
      "env": {
        "LOREKIT_MODE": "remote",
        "LOREKIT_CACHE": "on",
        "LOREKIT_MCP_URL": "https://pqokxlhvnosogizsjztg.supabase.co/functions/v1/mcp",
        "LOREKIT_TOKEN": "lk_rw_YOUR_KEY"
      }
    }
  }
}
```

Restart the app.

Antigravity CLI needs [one extra setting](antigravity-cli.md).

:::

## 4. Check it worked

In Claude Code, type `/mcp`. You should see both `reaper` and `lorekit` as connected. Then:

> say: /mix-memory status

The first time it uses memory, Claude Code asks permission: choose **Yes, and don't ask again**. A fresh account shows only the built-in plugin knowledge.

## 5. Teach it something

> say: /learn-plugin (the name of a plugin you use a lot)

Pick one that isn't on the [built-in list](https://github.com/mthines/reaper-mcp/blob/main/docs/PLUGINS.md); it knows those already. [What happens next](teach-it-a-plugin.md).

> your-call: Only what you ask it to remember is saved, and you can clear it any time. [How it remembers](it-remembers.md).

## When LoreKit is down

The saved copy answers and marks it as possibly old. Notes the assistant writes meanwhile wait on your computer and go to LoreKit on the first memory call after it's back. After two failed calls it stops waiting for half a minute, so you get one short pause, then quick answers. If a note changed in both places, LoreKit's version wins and yours is saved in `conflicts/` in your account's folder under `~/.lorekit/cache/`; the assistant mentions it. The status window's Plugins tab reads LoreKit directly, so it doesn't use the copy.

## Switch between an account and local

`reaper-mcp init --lorekit local` never replaces a `lorekit` server an app already has, so remove the old one first. In Claude Code that's `claude mcp remove lorekit --scope user`; the other apps are on the [local page](local-lorekit.md#switch-between-local-and-an-account). Then follow the other route. Notes don't move between the two: each keeps what it saved.

## Optional: see your records in the status window

The status window's **Plugins** tab can show what it learned about your plugins. In LoreKit, create a second key, this time **read-only** (it starts with `lk_ro_`). In the status window, open **Settings → Your plugin knowledge** and paste it there. Only a read-only key goes in that box.

## Something's off?

- **`lorekit` isn't in `/mcp`.** Restart Claude Code. Still missing? Run `claude mcp list`; if it's not there, repeat step 3.
- **It's listed but shows an error.** The key is wrong or was deleted, or the first start couldn't download the command (check `node --version`). Make a new key if needed (it starts a fresh saved copy, so let one memory call sync first), then run `claude mcp remove lorekit --scope user` and step 3 again.
- **Memory works in one folder but not another.** It was added per folder. Add it again with `--scope user`.
- **You chose the local route and it isn't working.** Run `reaper-mcp init --lorekit local` again and read the line for your app, or see the [local fixes](local-lorekit.md#somethings-off).
- **The assistant says it can't save.** Ask it to check `/mcp`; without LoreKit, `/learn-plugin` has nowhere to save.
