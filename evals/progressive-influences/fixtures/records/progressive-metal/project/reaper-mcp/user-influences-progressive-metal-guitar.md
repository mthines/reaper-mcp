---
scope: "project::reaper-mcp"
key: "user::influences::progressive-metal/guitar"
tags: ["influence","influence::progressive-metal/guitar","layer::user"]
source_agent: "add-influence"
trigger: "manual"
created: "2026-12-31T08:38:05.426Z"
updated: "2026-12-31T08:38:05.426Z"
archived_at: null
origin_repo: null
origin_branch: null
origin_commit: null
origin_pr: null
expires_at: null
seen_count: 1
kind: "signal"
host: "mixing"
id: "a2e1a5f6-87ea-418b-8089-596e59d3a173"
attributes: {}
content_type: null
supersedes: null
version: 1
---
# Progressive metal guitar

Inspired by bands like TesseracT.

Rows come from the composition record or are guessed.

**Direction:** *Elastic half-time* (the only one so far) · **Tempo:** 105..130 · **Meters:** 4/4 pulse, odd-length riffs

**Records:** `riffs` (5) · `leads` (2)

## Shared core (guessed)

Low extended-range riffs, palm mutes against open accents; a clean or high layer for contrast.

## Identifies them most

1. `riff.shapes` - a low syncopated pedal riff that restarts on each downbeat (now and then an odd-length loop over the pulse)
2. `layer.second_guitar` - high, spacious clean or ambient line over or between riffs
3. `riff.palm_mutes` - tight mutes punctured by ringing accents

## Characteristics (Elastic half-time)

| Id | Target | Evidence | Do this |
|----|--------|----------|---------|
| `rhythm.offbeat` | - | guessed | syncopate |
| `rhythm.triplets` | - | guessed | straight |
| `rhythm.variation` | - | guessed | the loop lands differently each bar |
| `rhythm.cross_bars` | - | researched | restart on the downbeat by default; an odd-length loop now and then |
| `rhythm.cross_grouping` | - | guessed | 10 and 13 tried in the examples |
| `rhythm.cross_beats` | - | guessed | cut at the 4-bar phrase |
| `rhythm.feel` | - | researched | straight over half-time |
| `density.per_bar` | - | guessed | |
| `space.rests` | - | guessed | gaps inside the riff |
| `dynamics.velocity_sd` | - | unknown | |
| `timing.ms` | - | unknown | |
| `sections.lift` | - | unknown | |
| `sections.description` | - | researched (partly guessed) | riff verse, open wide chorus, clean soft parts |
| `role.parts` | - | researched | the riff leads |
| `signature.moves` | - | user, by ear | riff restarting on the downbeat, turn at the phrase end |
| `signature.avoid` | - | researched | long virtuoso solos |
| `riff.shapes` | - | researched (details guessed) | low pedal, b3/b5/b7 accents |
| `riff.palm_mutes` | - | guessed | most low notes muted |
| `riff.open_chugs` | - | guessed | open low string is home |
| `chords.voicing` | - | guessed | root-fifth-octave wide chords in choruses |
| `register.low` | - | researched | low 7-string tunings |
| `picking.style` | - | unknown | |
| `articulation.slides` | - | guessed | mark the loop point |
| `articulation.bends` | - | unknown | |
| `articulation.legato` | - | unknown | |
| `articulation.harmonics` | - | unknown | |
| `lead.share` | - | guessed | |
| `fills.per_8_bars` | - | unknown | |
| `layer.second_guitar` | - | researched | textural, not soloing |
| `layer.speed` | - | guessed | slow lines or dotted-8th arpeggios |
| `tone.sound` | - | researched | glassy cleans against tight gain |

## Sources

Interviews, album reviews, lessons and reference pages about the inspired-by bands (2026), and listening notes. Nothing was measured from recordings or MIDI, and most numbers are guesses.
