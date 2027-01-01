---
title: The status window
nav: The status window
summary: A window next to REAPER that shows every move the assistant makes, with before and after.
section: know
order: 2
poster: media/video-bridge-page.webp
youtube: wJHx1RdxrVk
duration: 6 min
---

When the connector is running, a small window opens next to REAPER. Think of it as the assistant's receipt printer: every question it asks, every change it makes, in order.

![The status window: a log of calls, the timeline, and the connected agents](media/bridge-status.png)

## What's in it

- **Calls.** A list of everything it did, with how long each took and whether it worked. Click one for details.
- **Cards.** A change shows its before and after: a mixer, a plugin's knobs, notes on a piano roll, automation curves. A measurement shows what it read, like a spectrum or a loudness curve.
- **Snapshots.** Save your mix, or flip between saved ones to compare while you listen.
- **Plugins.** Which of your plugins the assistant knows about.
- **Influences** (a preview, off until you run `reaper-mcp flags set influence-styles on`). Playing styles you saved, plus built-in ones (which work without this page: ask for "drums in the metalcore style"). Nothing uses them on its own. Each artist or style is one entry, tagged with its parts (drums, bass and so on), and its drawer switches between them. The buttons copy the prompt to use a part or to add your own, and Contribute offers yours to everyone. Yours show up once your LoreKit is connected in Settings; notes kept only on your computer don't.
- **Settings.** Read-only mode, Pause, start with REAPER, and the usage statistics switch. A preview adds a [phone remote](phone-remote.md). See [safety](undo-and-safety.md).

![A call opened: what changed, and how it was before](media/bridge-drawer.png)

## New plugins banner

When people have taught the assistant new plugins since you last looked, a banner says so and thanks them. **See what's new** opens a list of those plugins, grouped by who added them, with the new ones marked. To switch the banner off, use the switch at the bottom of that list, or run **Turn off the new plugins banner** from the command palette. To open the list again later, run **What's new in plugins** from the palette.

## Try it without REAPER

The [live demo](https://reaper-mcp.vercel.app/demo) is the same window with pretend data, so you can click around before installing anything.

## Shortcuts

Press **Cmd/Ctrl+K** for the command palette, and **?** for the shortcut list. On a phone or a narrow window, tap the **⌘** button at the bottom right.

## If it's not showing

Run `reaper-mcp doctor`, or see [Install](install.md#somethings-off).
