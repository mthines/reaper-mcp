---
name: clip-video
description: >
  Makes listening-clip videos: MIDI parts or existing MIDI tracks played through real instrument
  plugins in a second REAPER, with a video of the audio and a scrolling MIDI strip (piano rolls,
  drum rows, articulation marks) sized for a phone. One clip, or a set for comparison where every
  clip has the same sounds, level, layout and zoom. The user's open project is never touched.
  Use when asked for a video or clip of a part to listen to, to compare takes or variations
  by ear, or to share a riff with others. Triggers on "make a listening clip", "video of
  this part", "clip these so I can compare", "A/B these as videos", "/clip-video".
argument-hint: '[what to make clips of, and with which instruments]'
license: MIT
metadata:
  author: mthines
  version: '1.0.0'
  workflow_type: applied
  tags: [midi, video, listening, comparison, reaper]
---

# /clip-video

One `.mp4` per clip: title, waveform, and a MIDI strip scrolling past a playhead, 1080x1440.
The scripts in `scripts/` do the repeatable work (project copy, note mapping, rendering, level,
drawing, checks). You make the choices: what is compared, which sounds, what each note means to
each instrument, and whether the result sounds right.

`CLIPS` below is `scripts/clips.py` in this skill's folder; run it with `python3` (`python` on
Windows). The job file format is in [reference/job.md](reference/job.md): read it before writing one.

## Rules that hold the whole way

- **Never the user's open project or REAPER.** Work happens in a second REAPER
  (`reaper-mcp instance create|start`), on a copy of the project that the `project` step writes.
  Never call `save_project` there, never `reaper-mcp setup` for this.
- **A comparison differs only in the parts.** Same project, plugins, presets, tempo, gain,
  limiter, layout and zoom. The job file gives you this; do not tweak one clip on its own.
- **Do not change the parts** beyond note mapping. When an instrument cannot play something
  (a drum the kit lacks, a note below its range, an articulation with no keyswitch), say so.
- **Added notes are disclosed and opt-in.** A slide lead-in (`leadIn`) adds a note: only set it
  when the user agrees, and report the count.
- **Measure, then listen.** `verify` decides whether notes sound, at which octave and in time. Do
  not replace it with an audio model's opinion.

## Step 1: Set up

1. `python3 CLIPS check`. It names what is missing (ffmpeg with libx264, Pillow, numpy). Ask
   before installing. A venv is fine: `python3 -m venv <dir> && <dir>/bin/pip install pillow numpy`.
2. Agree on the set if the request leaves it open: which parts, which clips, titles, the
   instruments, and where the output goes. Ask once; otherwise decide and say what you decided.
3. Make a work folder (not inside the user's project folder) for `job.json` and everything built.

## Step 2: Choose the sounds

Prefer what the user already plays: their project or template (`project.source`), cut down to the
tracks the clips need (`project.tracks`: folders, routing and receives follow). A template with
many tracks loads every plugin, so never copy it whole. No template: give each part `fx`
(`search_fx` to see what is installed; `ReaSynth (Cockos)` for a pitched part and
`ReaSynDr (Cockos)` for drums ship with REAPER, and are sketch sounds: say so).

**Plugin gate.** Before writing the mapping for an instrument, read its record:
`list_builtin_knowledge { query: "<plugin>" }` / `get_builtin_knowledge`, and `memory.search` /
`memory.read` of `user::plugins::{vendor}/{plugin}` (the user's wins). Copy from it into the job:

- **Drums**: the kit's note map (`map`, source note to kit note). Fast close kicks usually need
  the other foot (`alternate`).
- **Pitched**: the octave offset (`transpose` and `sounds`), keyswitches (`articulations.markers`),
  and the playable range. Keyswitches usually act only while held, which the script does.
- **Presets and effects**: a fresh instance can load with heavy reverb or delay. Choose a preset
  or settings (`setup` in the job, so a re-render repeats them) and tell the user which.

Source MIDI may mark articulations with short low notes (for example 24 = palm mute, 25 = slide,
none = picked). Look at the pitches in the files before assuming: list each marker in
`articulations.markers` and set `markersBelow` under the lowest real note.

No record for a plugin: probe it (one note per clip, then `verify`) before trusting a map.

## Step 3: Build

```sh
python3 CLIPS project job.json                 # copy of the project, or a blank one
reaper-mcp instance create clips               # once; `npx -y @mthines/reaper-mcp ...` without a global install
reaper-mcp instance start clips <path printed by project>
python3 CLIPS extract job.json --instance clips    # only when a clip takes its notes from a track
python3 CLIPS prepare job.json                 # read the report: map, markers, added notes, warnings
python3 CLIPS render  job.json --instance clips    # read the track list and every PROBLEM line
python3 CLIPS video   job.json                 # --still 9.3 writes one frame instead
python3 CLIPS verify  job.json
python3 CLIPS close   job.json --instance clips    # ends that REAPER without saving
```

`render` brings offline plugins online, unfreezes part tracks, turns their fixed lanes off,
imports each part and reads it back, and renders each clip's mix plus each part alone. For a part
on several tracks (a doubled guitar) each render also writes every side's stem: a side that is mute
while the other plays is reloaded and rendered again, and reported if it stays mute. A part that
renders silent on its own gets the same reload. Anything
else on the instance goes through your `reaper-clips` connection if it is loaded, or
`python3 CLIPS call --instance clips <tool> '<json>'`.

## Step 4: Check and fix

- **Silent part, side or notes**: a sample library that is missing, a plugin that loads but makes no
  sound, a sampler state that did not recall, an amp with an empty preset, a wrong note in the drum
  map, a note outside the instrument's range. Fix the sound or the map; never ship a silent part.
  When a record's range and `verify` disagree, believe `verify` and say so.
- **A doubled part with one side mute or far louder**: an amp sim instance can load mute, go mute
  seconds later, or fail to load and pass the raw signal. `render` retries; if it still reports it,
  run `render` again a few minutes later in the same instance, or `close` and start it again. Do
  not deliver a clip with that PROBLEM line. `verify` repeats it.
- **Sounds N semitones off**: `verify` prints the `transpose` and `sounds` to set. Check the
  lowest note is in the instrument's range after the change. Then `prepare`, `render`, `video`,
  `verify` again.
- **Audio vs strip**: a plugin with a long attack or latency reads late. Look at which part,
  and say so rather than shifting the video to hide it.
- **Levels**: every clip gets one gain. A template's faders can leave kick or snare 10 dB down:
  compare the track volumes `render` prints and fix them with `setup` (for every clip alike).
- **Look at it.** Open a frame from `video --still` at a busy bar: labels readable, the drum rows
  right, marks where expected. Then watch or listen to one clip when you can.

## Step 5: Report

Give the video paths, the instruments and presets, the gain (`out/clips.json`), what `verify`
measured, what was changed or added (mapping, lead-in notes, anything the plugin could not play),
and what you did not check by ear.

## When the instance misbehaves

- **Start hangs on a macOS permission prompt, or sampled parts render silent** (the copied
  REAPER.app has no access to their libraries yet): answer the prompt, or close the instance and
  start the installed app on its settings instead:
  `open -n -g -a /Applications/REAPER.app --args -newinst -nosplash -cfgfile "$HOME/.reaper-mcp/instances/clips/REAPER/reaper.ini" "<project>"`.
- **No sound or a device error**: set the audio device in the instance (run `create --visible`,
  or edit the `[audioconfig]` section of its `reaper.ini` while it is closed).
- **Calls time out after loading**: samples are still loading; wait and run `render` again.
- **You stopped `render` half way**: a plugin may be left offline. Close the instance and start it
  again before rendering.
- **`instance stop` waits**: REAPER is asking about unsaved changes. Answer it, or, for an instance
  this job started, end it with `CLIPS close job.json --instance clips --force`.
- **`close` says the instance is left running**: it ends only an instance that has this job's copy
  open, so unsaved work in another project is not lost. A REAPER that shows a question (as after
  `instance stop`) or is still loading cannot be checked. Add `--force` only for an instance this job
  started, or when the user says to.
- **Extract finds no notes after a render**: `render` cleared the copy in memory; `close`, then
  `instance start` again.

## Not supported

Tempo or time-signature changes inside a clip (clips of one set can differ in tempo), audio-only parts on the strip (no MIDI to draw;
they can play as `project.backing`), pitch bend and program changes (REAPER's import leaves them
out; `prepare` says so), and repeats of a looped MIDI item. The scripts are written for macOS,
Linux and Windows; only macOS has been run against a real REAPER. Reading notes from existing
tracks (`extract`) and the no-template fallback have only been tested against a stand-in server.
