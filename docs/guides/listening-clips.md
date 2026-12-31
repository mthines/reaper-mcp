---
title: Make clips you can compare by ear
nav: Listening clips
summary: It plays MIDI parts through your own instruments and sends you short audio clips, so you can compare takes on your phone. Videos with a scrolling note strip are optional.
section: create
order: 5
keywords: audio mp3 video clip compare share riff piano roll drums midi phone a/b versions
duration: 10 min
---

Two versions of a riff are hard to judge from a piano roll, and harder to send to a bandmate. A clip of each, with the same sounds and level, makes the difference easy to hear.

## Say this

> say: /clip Make clips of these two bass lines with my bass track from the template, so I can compare them.

## What happens

1. **It asks what to compare and with which sounds.** Your project or template is copied and cut down to the tracks it needs. The original is only read.
2. **It opens a [second REAPER](second-reaper.md).** Your open session is not touched.
3. **It maps the notes to your instruments.** Drum notes go to your kit's map, and palm mutes or slides become your guitar plugin's keyswitches. If it wants to add a note (a short lead-in before a slide), it asks first.
4. **It tries every part first.** A moment of each is rendered on its own, so a plugin that has not loaded, or an amp that stays mute, is found before anything long is rendered.
5. **It renders.** Every clip gets the same plugins and level, so only the playing differs. If a part or one side of a doubled guitar is silent, you are told and no file is written.

You get one `.mp3` per clip.

## Want to see the notes too?

> say: /clip --video Make clips of these two bass lines so I can compare them.

You also get one `.mp4` per clip: the audio with a scrolling note strip, tall enough to read on a phone. It takes longer, so the audio arrives first.

## You'll need

ffmpeg and the Python package numpy; videos also need Pillow. The assistant checks and tells you what is missing. The instrument plugins are yours: without any it can use REAPER's basic synths, which are fine for judging the notes and not the tone.

It has been run against a real REAPER on macOS. It is written to work on Windows and Linux too, but has not been tried there. Taking the notes from tracks already in your project, and working without a project or template, have only been tested against a stand-in, not a real REAPER.

> your-call: Listen and say which one wins, and at which bar. That bar is where to work next.
