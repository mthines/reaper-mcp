---
title: How it works
nav: How it works
summary: Where everything runs, what leaves your computer, and who you pay. Choose the simple version or the specifics.
section: know
order: 1
keywords: server cloud cost traffic offline local model privacy mcp simple explain beginner
---

The short version, for the "is this on your server? do I pay for traffic?" question.

- **There is no reaper-mcp server.** Nothing of reaper-mcp runs on our side. It all runs on your computer.
- **Your audio stays put.** The AI company sees your messages and what the assistant reads back, nothing else.
- **The only traffic you pay for is your AI app plan**, which you'd pay for anyway. reaper-mcp itself is free.

::: simple

## The idea in one minute

You don't need to know anything about AI for this. It works like asking a helpful assistant who sits next to your computer.

![Three steps: you ask in a chat app, an AI online decides what to do, and a helper on your computer makes the change in REAPER. Your audio never leaves your computer.](media/how-it-works-simple.svg)

1. **You ask.** You type something like "make the vocal a bit louder" into a chat app.
2. **An AI decides.** The chat app sends your words, as text, to an AI online. It's the same kind of AI as in a chatbot. It works out what to do.
3. **REAPER does it.** A small helper on your computer makes the change in your open project. You can undo it like anything else.

That's the whole flow. Your songs and recordings are never sent anywhere.

Two extras are optional. If you leave the anonymous [usage numbers](telemetry.md) on, they tell the project which tools work, and you can turn them off any time. If you connect [LoreKit](connect-lorekit.md), the assistant's notes about your plugins and taste are saved to your own free account there. Neither includes your audio.

## Three words you'll see

- **AI app**: the chat you type to, like Claude Code. It's the one you pay a plan for.
- **reaper-mcp**: the small helper on your computer that does the changes in REAPER. Free.
- **MCP**: just the name of the plug between the chat app and the helper. You never need to touch it.

Want the full picture, with every piece named? Switch to **Specifics** above.

:::

::: specifics

## The pieces, in band terms

![You type to your AI app, which talks to its AI model in the cloud and starts reaper-mcp on your computer; reaper-mcp passes each step to the connector script inside REAPER, which changes your project. Your audio and project files stay on your computer.](media/how-it-connects.svg)

- **The AI model** is the brain. It lives at the AI company (Anthropic, OpenAI, Google) and is the only part that isn't on your computer.
- **The AI app** is the phone you call the brain on: Claude Code, Codex CLI, Gemini CLI, Antigravity CLI or Cursor. It runs on your computer.
- **reaper-mcp** is the hands. It runs on your computer, started by the AI app.
- **The connector** is the grip inside REAPER. It starts with REAPER and does the actual changes.
- **MCP** is the standard plug that lets the AI app use the hands. See the [glossary](glossary.md).

## One request, step by step

You type "make the vocal a bit louder."

1. The AI app sends your message to the AI model over the internet.
2. The model decides it needs to look at the vocal track and asks for a tool.
3. The AI app hands that request to reaper-mcp, on your computer.
4. reaper-mcp passes it to the connector, which reads or changes your open REAPER project.
5. The result (a level, a setting) goes back up to the model.
6. The model answers you, in the AI app. Steps 2 to 5 repeat as often as it needs.

Only steps 1, 2 and 5 touch the internet, and only as text.

## What leaves your computer

| Leaves | Stays |
|---|---|
| Your messages | Your audio files and renders |
| What the assistant reads back: track names, plugin settings, measurements | Your project files |
| [Anonymous usage numbers](telemetry.md): which tool ran, whether it worked, how long it took. On by default, off with one command | Audio analysis, which runs on your computer |
| Memory notes (what it learned about your plugins and taste), only if you [connect LoreKit](connect-lorekit.md) | Track names, plugin settings and anything you typed, as far as the usage numbers go |

Two optional things have a place of their own to send to. The **usage numbers** go to the project, so its maker can see which tools break. Setup asks before sending anything, and you can turn it off any time. The **memory notes** go to your own free [LoreKit](https://lorekit.io) account, and only if you connect one. Nothing else leaves, and neither one ever includes your audio.

## Can it run offline or with a local model?

reaper-mcp itself needs no internet. The brain is the AI app's choice, and some apps can use a model running on your own machine. That is possible, but it isn't what reaper-mcp is built and tested around (Claude is), and small local models tend to struggle with this many tools. Treat it as an experiment, not a promise.

:::

## Who pays for what

- **reaper-mcp**: free and open source. No account, no server, no traffic bill.
- **Your AI app plan**: the one bill. Long sessions with many steps use more of it than short chats, so check what yours includes.
- **REAPER**: its own license, as always.

## Want to support it?

reaper-mcp is open source and free, all the way. If it helps you and you'd like to give something back, [give the repo a star on GitHub](https://github.com/mthines/reaper-mcp) and share it with a friend who makes music. That's all it takes.

## Where to go next

[What you need](what-you-need.md) lists what to download, [Install](install.md) takes about five minutes, and the [FAQ](faq.md) has quick answers.
