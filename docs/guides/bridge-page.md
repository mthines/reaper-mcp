---
title: The status window
nav: The status window
summary: A window next to REAPER that shows every move the assistant makes, with before and after.
section: know
order: 2
poster: media/bridge-status.png
---

When the connector is running, a small window opens next to REAPER. Think of it as the assistant's receipt printer: every question it asks, every change it makes, in order.

![The status window: a log of calls, the timeline, and the connected agents](media/bridge-status.png)

## What's in it

- **Activity.** What changed, in chunks. The agent's calls are grouped into short stretches of work, each saying in plain words what it changed (a fader from −6.0 to −4.2 dB, a plugin added), with Before, Both and After buttons to see either state. When the agent measured, changed something and measured again, the chunk shows the two readings side by side; the page says what the numbers did, not whether the result is good. Open a chunk (the newest one that changed something is already open) to see a card for each thing it changed and each reading it took; click one to see its details. This view is on only where the `activity-view` flag is. On a short window, the `compact-overview` flag folds the stats and timeline at the top into one line you can open.
- **Calls.** A list of everything it did, with how long each took and whether it worked. Click one for details.
- **Cards.** A change shows its before and after: a mixer, a plugin's knobs, notes on a piano roll, automation curves. A measurement shows what it read, like a spectrum or a loudness curve.
- **Snapshots.** Save your mix, or flip between saved ones to compare while you listen.
- **Plugins.** Which of your plugins the assistant knows about.
- **Settings.** Read-only mode, Pause, start with REAPER, and the usage statistics switch. See [safety](undo-and-safety.md).

![A call opened: what changed, and how it was before](media/bridge-drawer.png)

## Try it without REAPER

The [live demo](https://reaper-mcp.vercel.app/demo) is the same window with pretend data, so you can click around before installing anything.

## Shortcuts

Press **Cmd/Ctrl+K** for the command palette, and **?** for the shortcut list.

## If it's not showing

Run `reaper-mcp doctor`, or see [Install](install.md#somethings-off).
