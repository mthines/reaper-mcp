---
title: Let it work in a second REAPER
nav: A second REAPER
summary: Run a second REAPER for the assistant, so it can edit, render and measure one project while you keep working in another.
section: yours
order: 4
duration: 5 min
keywords: background instance parallel two projects renders freeze interrupt
---

Some things the assistant does make REAPER stop for a moment: a render, a freeze, measuring a whole song. In your own REAPER that means your playback stops and a window grabs focus. A second REAPER takes that hit instead, so you can keep working on something else.

## What you get

A separate copy of REAPER that runs next to yours. It has its own settings and its own status page. It shares your plugins, so nothing gets scanned again, and it does not share your open project: it starts empty, or with the project you give it.

Your assistant sees it as a second connection, called `reaper-<name>`. Your own REAPER stays `reaper`. You say which one a job is for.

## Set it up once

Pick a name. This guide uses `background`.

```
reaper-mcp instance create background
reaper-mcp instance connect background
```

The first command makes the instance and installs the bridge into it. On a Mac it also copies REAPER.app (about 160 MB), so the instance has its own identity and does not grab focus. The second one adds the `reaper-background` connection to your assistant. Restart the assistant afterwards.

## Use it

```
reaper-mcp instance start background ~/Music/song.rpp
```

Then tell the assistant which REAPER to use.

> say: Using the reaper-background connection, balance the drums in this project and bounce a 20 second section to check it.

> your-call: Whether to save what it did. The instance is a normal REAPER, so the project there is yours to keep or throw away.

While it renders, your own REAPER keeps playing. Its status page is at `http://localhost:8100/mcp_bridge.html`, next to your own on 8099.

## Good to know

- It costs memory. The instance loads its project's plugins on top of yours, so a big session in both at once can use a lot. One heavy project per REAPER is a good rule.
- It starts empty. It never reopens your last project on its own.
- You can have several. Each gets its own port (8100, 8101, and so on): `reaper-mcp instance list` shows them.
- Two programs must never share one REAPER folder. If a second bridge finds one already running in its folder, it waits a few seconds and then stands down, and says why in REAPER's console.
- Its page says which REAPER it is: the name sits first in the line under the title and in the browser tab (for example `MCP Bridge · background`), so two pages are easy to tell apart. The bridge learns the name from a small file, `mcp_instance.conf`, that `instance create` puts next to the bridge script. Your own REAPER has none, so its page looks the same as before.
- `reaper-mcp status` and `reaper-mcp doctor` list your instances and say whether each one's bridge answers.
- Stop it with `reaper-mcp instance stop background`. On macOS that asks the app to quit. On Windows and Linux it sends REAPER a quit request through the instance's bridge. Either way REAPER asks about unsaved changes as usual, and only an instance takes the request: your own REAPER can never be closed this way. `reaper-mcp instance remove background` deletes the instance's settings, never your projects or plugins.
