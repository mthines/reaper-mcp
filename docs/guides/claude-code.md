---
title: Claude Code
summary: The app reaper-mcp is built and tested around. What init does for it, and how to run the ready-made jobs.
section: apps
order: 1
keywords: claude anthropic
---

Claude Code is Anthropic's terminal app, and the one reaper-mcp is built around. If you have no reason to pick another, pick this.

## Get it

Follow [Anthropic's setup page](https://code.claude.com/docs/en/setup), then type `claude` and sign in. You need a Claude plan that includes Claude Code (Pro or above), or an API account that bills you by usage. New to terminals? [Set up your AI app](set-up-your-ai-app.md) goes slower.

## Connect it

Run [the three install commands](install.md). For Claude Code, `init` does three things: registers reaper-mcp for every folder, pre-approves the REAPER tools so you aren't asked for every knob, and installs the skills.

## Check it

Quit Claude Code if it was open, start it again and type `/mcp`. `reaper` should be listed as connected.

> say: Are you connected to REAPER? What's the project tempo?

## Run the skills

Type `/` to see them: `/mixer`, `/critique`, `/mastering`, `/editing`, `/learn-plugin` and more. Or just ask in plain words.

## Worth knowing

- Memory is optional and worth it. [Connect LoreKit](connect-lorekit.md) or [keep it on your computer](local-lorekit.md).
- Anything other than REAPER tools still asks for permission. Choose **Yes, and don't ask again** for the ones you trust.

## How well it's tested

Used daily. This is the setup every other page assumes.
