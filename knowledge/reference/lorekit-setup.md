# Connecting LoreKit (so the mix skills can remember)

Read this when a skill needs LoreKit and the `memory.*` tools are not there. The person
you are talking to is most likely a musician, not a developer: use plain words, one step
at a time, and never paste commands without saying what they do.

## What it is, in one breath

LoreKit is a free memory for AI assistants. With it connected, the mixer remembers every
plugin it has learned and every correction you gave it, in every project. Without it,
everything still works, it just starts from zero each session. The built-in plugin
library needs no account.

It comes in two forms, and the skills use either one the same way: **hosted** (a free
account at lorekit.io) and **local** (the LoreKit command keeps the notes as Markdown files
in `~/.lorekit`: no account, works offline). Ask which they prefer; if they hesitate about an
account, offer local.

## How to tell if it is connected

The tools whose names start with `memory.` (or `mcp__lorekit__memory_`) are available in
this session. If you cannot see any, it is not connected (or Claude Code has not been
restarted since it was).

## Local, no account (the quick one)

In a terminal, `reaper-mcp init --lorekit local` adds a `lorekit` server (`lorekit mcp`, or
`npx -y @lorekit/cli mcp` when the command is not installed) to every harness it finds, with
the notes kept in `~/.lorekit`. It never replaces a `lorekit` server the harness already has.
Then restart the harness and check `/mcp`. Notes they already have as Markdown files:
`reaper-mcp knowledge import <folder>` (a dry run; `--yes` writes). To look at what is stored:
`lorekit list --scope project::reaper-mcp`, `lorekit show project::reaper-mcp::user::plugins::<vendor>/<plugin>`.
Tell them the status window's Plugins tab does not list local notes. The user-facing page is
https://reaper-mcp.vercel.app/docs/local-lorekit.

## Walk the user through the hosted one

The user-facing version of these steps is https://reaper-mcp.vercel.app/docs/connect-lorekit
(`docs/guides/connect-lorekit.md`). Link it, then walk through it one step at a time:

1. **Make a free account** at https://lorekit.io (GitHub, email or magic link).
2. **Create a key**: in LoreKit, **Settings → API keys → Generate new token**, named e.g.
   `reaper-mcp`, permission **read + write** (starts with `lk_rw_`). It is shown once, so
   they copy it now.
3. **Add it to Claude Code at user scope**, in a terminal (not inside this chat), with their
   key in place of `lk_rw_YOUR_KEY`. This runs LoreKit's CLI as a local stdio server with an
   outage cache (`LOREKIT_CACHE=on`), so reads fall back to a saved copy when LoreKit is down:

   ```bash
   claude mcp add --scope user --env LOREKIT_MODE=remote --env LOREKIT_CACHE=on --env LOREKIT_MCP_URL=https://pqokxlhvnosogizsjztg.supabase.co/functions/v1/mcp --env LOREKIT_TOKEN=lk_rw_YOUR_KEY lorekit -- npx -y @lorekit/cli mcp
   ```

   `--scope user` is the point: the mix skills run from whatever folder Claude Code was
   opened in, so a per-folder `.mcp.json` (what LoreKit's own setup page shows) only works
   in that folder. The key now sits in the app's MCP config file instead of a header. Other
   apps (Cursor, Codex CLI, Gemini CLI): the same command and the same four variables in the
   app's **global** config (`~/.cursor/mcp.json`, `codex mcp add --env`, `gemini mcp add --scope user -e`);
   the page above has the exact shapes. If they would rather not run the CLI, the direct
   connection still works, without the cache:

   ```bash
   claude mcp add --transport http --scope user lorekit https://pqokxlhvnosogizsjztg.supabase.co/functions/v1/mcp --header "Authorization: Bearer lk_rw_YOUR_KEY"
   ```
4. **Restart Claude Code.** `/mcp` should list `lorekit` as connected. The first memory call
   asks permission; "Yes, and don't ask again" is fine.
5. **Run the original request again** (for example `/learn-plugin <plugin>`).

When LoreKit is unreachable, the cache answers reads (marked `stale`) and queues writes
(`queued`); a note that lost a conflict is saved in `conflicts/` in the account's folder under `~/.lorekit/cache/`
and the reply says so. Tell the user plainly when you see `stale` or `queued`. The status
window's Plugins tab does not use the cache.

Already connected but failing? `lorekit` missing from `/mcp` in this folder but present in
another means it was added per folder: add it again with `--scope user`. Listed with an
error usually means a deleted or mistyped key: `claude mcp remove lorekit --scope user`,
then step 3 with a new key.

## Rules for you

- Offer to wait while they do it; do not carry on pretending the memory exists.
- Never replace a `lorekit` server they already have with the local one, and never run
  `reaper-mcp init --lorekit local` for them without asking: it edits their harness config.
- If they would rather skip it: skills that only read memory continue with the built-in
  knowledge and say so once. `/learn-plugin` and `/mix-memory` have nothing to save to
  without LoreKit, so say that plainly and stop; do not write the record anywhere else.
- Never ask for, store or repeat their LoreKit token in chat.
