---
title: Gemini CLI
summary: Using Google's Gemini CLI with reaper-mcp. Who can still sign in, the folder trust prompt, and what is tested.
section: apps
order: 3
keywords: google
---

Gemini CLI is Google's older terminal app. Google no longer offers its free personal sign-in, so with a personal account you probably want [Antigravity CLI](antigravity-cli.md) instead.

## Get it

If you have an API key or a business account that still works with it, install it with `npm install -g @google/gemini-cli` and sign in. [Google's page](https://github.com/google-gemini/gemini-cli) has the current steps.

## Connect it

Run [the three install commands](install.md). `init` registers reaper-mcp with `gemini mcp add`, which writes to `~/.gemini/settings.json`, and puts the skills in `~/.agents/skills`.

## Check it

Restart it, then type `/mcp`, or run `gemini mcp list` in a terminal. `reaper` should be connected.

## Run the skills

There's no slash command per skill. Ask for one by name, and say yes when it asks to load it. `/skills list` shows what it found.

> say: Use the mixer skill to gain stage my tracks.

## Worth knowing

- It turns connections off in a folder you haven't trusted. It asks once per folder, so say yes, or REAPER won't show up there.
- Old versions don't load skills at all. Update it if `/skills list` is missing.

## How well it's tested

It lists reaper-mcp as connected. A tool call from Gemini has not been run, so treat it as untested beyond that.
