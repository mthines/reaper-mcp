---
name: clip
description: >
  Makes listening clips: MIDI parts or existing MIDI tracks played through real instrument plugins
  in a second REAPER, delivered as audio (MP3). One clip, or a set for comparison where every clip
  has the same sounds and level. With --video, also a video with a scrolling MIDI strip (piano
  rolls, drum rows, articulation marks) sized for a phone. The user's open project is never
  touched. Use when asked for audio, a demo or a clip of a part to listen to, to compare takes or
  variations by ear, or to share a riff with others. Triggers on "make a listening clip", "render
  this so I can hear it", "clip these so I can compare", "A/B these", "video of this part",
  "/clip".
argument-hint: '[--video] [what to make clips of, and with which instruments]'
license: MIT
metadata:
  author: mthines
  version: '2.0.0'
  workflow_type: applied
  tags: [midi, audio, video, listening, comparison, reaper]
---

# /clip

One `.mp3` per clip, as soon as REAPER has rendered it. The video is opt-in: only with `--video`, or
when the user asks to see the notes, also make one `.mp4` per clip (title, waveform, and a MIDI strip
scrolling past a playhead, 1080x1440). Audio is what gets listened to, and it is much quicker.

The scripts in `scripts/` do the repeatable work (project copy, note mapping, probing, rendering,
level, drawing, checks). You make the choices: what is compared, which sounds, what each note means
to each instrument, and whether the result sounds right.

`CLIPS` below is `scripts/clips.py` in this skill's folder; run it with `python3` (`python` on
Windows). The job file format is in [reference/job.md](reference/job.md): read it before writing one.

## Rules that hold the whole way

- **Never the user's open project or REAPER.** Work happens in a second REAPER
  (`reaper-mcp instance create|start`), on a copy of the project that the `project` step writes.
  Never call `save_project` there, never `reaper-mcp setup` for this.
- **A comparison differs only in the parts.** Same project, plugins, presets, tempo, gain and
  limiter (and, in videos, layout and zoom). The job file gives you this; do not tweak one clip on
  its own.
- **Do not change the parts** beyond note mapping. When an instrument cannot play something
  (a drum the kit lacks, a note below its range, an articulation with no keyswitch), say so.
- **Added notes are disclosed and opt-in.** A slide lead-in (`leadIn`) adds a note: only set it
  when the user agrees, and report the count.
- **Deliver the audio first.** Hand over the MP3s as soon as `render` has written them; make videos
  and run the slower checks afterwards.
- **Measure, then listen.** `render` and `verify` decide whether parts and notes sound, at which
  octave and in time. Do not replace them with an audio model's opinion.

## Step 1: Set up

1. `python3 CLIPS check`. It names what is missing: ffmpeg with libmp3lame and numpy for audio,
   and, only for `--video`, libx264 and Pillow. Ask before installing. A venv is fine:
   `python3 -m venv <dir> && <dir>/bin/pip install numpy pillow`.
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
python3 CLIPS render  job.json --instance clips    # out/<clip>.mp3; read every PROBLEM line
python3 CLIPS close   job.json --instance clips    # ends that REAPER without saving
```

Run `render` as soon as the instance is started. Do not sleep first: it waits for the project to open,
then probes until every part sounds, which is what tells it that plugins and samples have loaded.

For `--video` (or when asked), after the audio is delivered:

```sh
python3 CLIPS video   job.json                 # out/<clip>.mp4; --still 9.3 writes one frame instead
python3 CLIPS verify  job.json
```

`render` does, in this order:

1. Brings offline plugins online, unfreezes part tracks, turns their fixed lanes off and runs `setup`.
2. **Probe**: renders the first moment of every part alone, until it sounds in two renders in a row.
   A silent part or side gets its effects reloaded and a longer wait, for about a minute. A side of a
   doubled part that stays mute is moved to a new track with its effects. A part that stays silent
   ends the run here, before anything long is rendered.
3. Renders each clip's mix, with a stem per part and per side of a doubled part, so a silent one is
   seen although the others cover it, and so is a pitched part that goes silent partway and stays so
   while its notes go on. A mute one is reloaded and the mix rendered again. A gap that ends before
   the part does, and drums that drop out, only `render --parts` with `verify` finds.
4. Writes `out/<clip>.mp3` with one gain for all clips. No MP3 is written while these checks find a
   silent part or side. They cannot tell a mute plugin from silence you meant: a part silenced on
   purpose partway while it still has notes (volume automation, a keyed gate) is held back too.

It prints the time each step took. `render --parts` then also renders every part alone, which
`verify` needs to check single notes and octaves: do that the first time you use an instrument or a
note map, or when something sounds wrong. A part whose instrument feeds other tracks (a multi-out
drum kit) may have a silent stem of its own; then only the probe vouches for it.

Anything else on the instance goes through your `reaper-clips` connection if it is loaded, or
`python3 CLIPS call --instance clips <tool> '<json>'`.

## Step 4: Check and fix

- **Silent part, side or notes**: a sample library that is missing, a plugin that loads but makes no
  sound, a sampler state that did not recall, an amp with an empty preset, a wrong note in the drum
  map, a note outside the instrument's range. Fix the sound or the map; never ship a silent part.
  When a record's range and `verify` disagree, believe `verify` and say so.
- **A doubled part with one side mute or far louder**: an amp sim can load mute, go silent a fraction
  of a second into a render, or fail to load and pass the raw signal. This has been seen with an amp
  sim on one of two guitar tracks, while the same sound on a new track played; the cause is not
  known, and reloading does not always cure it. The probe handles it: after a few reloads it moves
  the mute side to a new track (`<name> (clip)`) with copies of its effects, its fader and pan, into
  the same folder, and says so. Automation and extra sends of the old track stay behind, so say which
  side moved if it had any. If a PROBLEM line remains, `verify` repeats it. Never deliver around it.
- **Sounds N semitones off**: `verify` prints the `transpose` and `sounds` to set. Check the
  lowest note is in the instrument's range after the change. Then `prepare`, `render`, `video`,
  `verify` again.
- **Audio vs strip**: a plugin with a long attack or latency reads late. Look at which part,
  and say so rather than shifting the video to hide it.
- **Levels**: every clip gets one gain. A template's faders can leave kick or snare 10 dB down:
  compare the track volumes `render` prints and fix them with `setup` (for every clip alike).
- **Look at it** (videos). Open a frame from `video --still` at a busy bar: labels readable, the drum
  rows right, marks where expected.

## Step 5: Report

Give the audio paths (and video paths with `--video`), the instruments and presets, the gain
(`out/audio.json`), what was checked, what was changed or added (mapping, lead-in notes, anything
the plugin could not play), and what you did not check by ear.

## When the instance misbehaves

- **Start hangs on a macOS permission prompt, or sampled parts render silent** (the copied
  REAPER.app has no access to their libraries yet): answer the prompt, or close the instance and
  start the installed app on its settings instead:
  `open -n -g -a /Applications/REAPER.app --args -newinst -nosplash -cfgfile "$HOME/.reaper-mcp/instances/clips/REAPER/reaper.ini" "<project>"`.
- **No sound or a device error**: set the audio device in the instance (run `create --visible`,
  or edit the `[audioconfig]` section of its `reaper.ini` while it is closed).
- **Calls time out, or the probe gives up on a sampled instrument**: a big library is still loading;
  run `render` again in the same instance.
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
