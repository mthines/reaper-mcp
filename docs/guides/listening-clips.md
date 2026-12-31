---
title: Make a video you can compare by ear
nav: Listening clips
summary: It plays MIDI parts through your own instruments and makes short videos with a scrolling note strip, so you can compare takes on your phone.
section: create
order: 5
keywords: video clip compare share riff piano roll drums midi phone a/b versions
duration: 10 min
---

Two versions of a riff are hard to judge from a piano roll, and harder to send to a bandmate. A clip with the sound and the notes moving past makes the difference easy to hear and point at.

## Say this

> say: /clip-video Make clips of these two bass lines with my bass track from the template, so I can compare them.

## What happens

1. **It asks what to compare and with which sounds.** Your project or template is copied and cut down to the tracks it needs. The original is only read.
2. **It opens a [second REAPER](second-reaper.md).** Your open session is not touched.
3. **It maps the notes to your instruments.** Drum notes go to your kit's map, and palm mutes or slides become your guitar plugin's keyswitches. If it wants to add a note (a short lead-in before a slide), it asks first.
4. **It renders and draws.** Every clip gets the same plugins, level, layout and zoom, so only the playing differs.
5. **It checks.** Silent notes, an instrument sounding an octave off, or audio out of step with the strip are reported before you watch.

You get one `.mp4` per clip, tall enough to read on a phone.

## You'll need

ffmpeg and two Python packages (Pillow and numpy). The assistant checks and tells you what is missing. The instrument plugins are yours: without any it can use REAPER's basic synths, which are fine for judging the notes and not the tone.

It has been run against a real REAPER on macOS. It is written to work on Windows and Linux too, but has not been tried there. Taking the notes from tracks already in your project, and working without a project or template, have only been tested against a stand-in, not a real REAPER.

> your-call: Listen with the phone in your hand and say which one wins, and at which bar. That bar is where to work next.
