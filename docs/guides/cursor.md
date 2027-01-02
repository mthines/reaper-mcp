---
title: Cursor
summary: Using the Cursor editor's chat with reaper-mcp. Where to find the connection and how to call a skill.
section: apps
order: 5
keywords: editor
---

Cursor is a code editor with a chat built in. You don't write any code for this, you only use the chat.

## Get it

[Download Cursor](https://cursor.com/download), open it once and sign in. Opening it first matters: `init` looks for the folder Cursor creates.

## Connect it

Run [the three install commands](install.md). `init` adds reaper-mcp to `~/.cursor/mcp.json`, keeping whatever is already there, and puts the skills in `~/.agents/skills`.

## Check it

Restart Cursor and open its settings page for MCP servers. `reaper` should be listed and switched on. Then, in the Agent chat:

> say: Are you connected to REAPER? What's the project tempo?

## Run the skills

Type `/` in the Agent chat and pick one, such as `mixer` or `critique`.

## Worth knowing

- reaper-mcp has a lot of tools. Older Cursor versions only passed the first 40 to the assistant, so keep Cursor up to date.
- Cursor asks before it runs a tool unless you allow it in its settings.

## How well it's tested

The setup is covered by automated tests. It hasn't been checked in the real app, so tell us on [GitHub](https://github.com/mthines/reaper-mcp/issues) if something is off.
