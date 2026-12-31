---
name: clip-video
description: >
  Old name of /clip. Use only when the user types /clip-video: it stands for `/clip --video`.
disable-model-invocation: true
argument-hint: '[what to make clips of, and with which instruments]'
license: MIT
metadata:
  author: mthines
  version: '2.0.0'
---

# /clip-video is now /clip --video

Tell the user in one line that `/clip-video` was renamed: `/clip` renders audio, and `/clip --video`
also makes the video with the MIDI strip. Then run the `clip` skill with `--video` and their request
(its `SKILL.md` is in the `clip` folder next to this one).

Scripts left in this folder by an earlier install are no longer used and can be deleted. This pointer
will be removed in a later release.
