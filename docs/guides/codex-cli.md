---
title: Codex CLI
summary: Using OpenAI's terminal app with reaper-mcp. How to connect it, call a skill, and what is tested.
section: apps
order: 2
keywords: openai chatgpt
---

Codex CLI is OpenAI's terminal app. reaper-mcp connects to it the same way, with a few differences in how you call things.

## Get it

Install it with `npm install -g @openai/codex` (or `brew install codex`), type `codex` and sign in. [OpenAI's page](https://developers.openai.com/codex/cli) has the current steps.

## Connect it

Run [the three install commands](install.md). `init` registers reaper-mcp with `codex mcp add`, which writes to `~/.codex/config.toml`, and puts the skills in `~/.agents/skills`.

## Check it

Restart Codex, then type `/mcp`, or run `codex mcp list` in a terminal. `reaper` should be there.

> say: Are you connected to REAPER? What's the project tempo?

## Run the skills

Type `$` and the name, such as `$mixer` or `$critique`, or type `/skills` to browse. Naming the skill is the surest way to get it.

## Worth knowing

- `init` doesn't pre-approve any tools here. How often Codex asks is set by its own approval settings.
- The skills were written for Claude Code. They work, but expect the odd rough edge.

## How well it's tested

Checked with Codex CLI 0.155: it lists the skills and calls the REAPER tools. It gets less use than Claude Code.
