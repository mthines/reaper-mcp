---
scope: "project::reaper-mcp"
key: "user::influences::pop/synth"
tags: ["influence","influence::pop/synth","layer::user"]
source_agent: "add-influence"
trigger: "manual"
created: "2026-12-31T12:00:00.000Z"
updated: "2026-12-31T12:00:00.000Z"
archived_at: null
origin_repo: null
origin_branch: null
origin_commit: null
origin_pr: null
expires_at: null
seen_count: 1
kind: "signal"
host: "mixing"
id: "b8ffee82-f5d2-52b7-a194-50f3634f2e5e"
attributes: {}
content_type: null
---

# Pop synth

Inspired by bands like Dua Lipa, The Weeknd.

This style is retro disco and synth dance-pop. Ballads, acoustic and trap-leaning pop work differently; write those from your own knowledge.

**Typical tempo:** 100-124, or 145-172 (researched) · **Meters:** 4/4

**Records:** `patterns` (6)

## Identifies them most

1. `role.layer` - one signature lead, known again at once: its own sound playing a short hook with one rhythm every bar, in front in the chorus and back between sung sections
2. `tone.sound` - warm 1970s and 1980s analog sounds: string machine, choir, brassy saw lead
3. `movement.cc` - a plucked arpeggio or bass whose filter opens through the pre-chorus
4. `voicing.notes` - plain triads and minor sevenths, held or stabbed
5. `arp.rate` - 8th or 16th arpeggios under the verse of the synth-pop songs

## Characteristics

| Id | Target | Evidence | Do this | Examples |
|----|--------|----------|---------|----------|
| `rhythm.offbeat` | - | - | | |
| `rhythm.triplets` | 0..0.05 | guessed | | |
| `rhythm.variation` | - | user, researched | the hook keeps one rhythm, such as 3+3+2 sixteenths twice a bar, while its pitches follow the chords | patterns: hook |
| `rhythm.cross_bars` | - | - | | |
| `rhythm.cross_grouping` | - | - | | |
| `rhythm.cross_beats` | - | - | | |
| `rhythm.feel` | - | researched | straight | |
| `density.per_bar` | - | - | | |
| `space.rests` | - | researched | the hook leaves a rest after each phrase | patterns: hook |
| `dynamics.velocity_sd` | - | unknown | | |
| `timing.ms` | - | unknown | | |
| `sections.lift` | - | researched | chorus adds pads or strings; the biggest sections double the hook | |
| `sections.description` | - | researched | intro: pad or hook teaser; verse: arpeggio or nothing; pre-chorus: filter opens, riser; chorus: pads and strings; post-chorus: lead hook | |
| `role.parts` | - | researched | stands in for the voice between sung lines; pads stay under it | |
| `signature.moves` | - | researched | a high held drone through one section; stacked piano and synth chords before the drop | |
| `signature.avoid` | - | guessed | | |
| `role.layer` | - | researched | pad, arpeggio and lead are separate parts on separate tracks | |
| `arp.rate` | - | researched (partly guessed) | 2 or 4 notes a beat | patterns: arpeggio |
| `arp.pattern` | - | guessed | up through the chord, repeated | |
| `voicing.notes` | - | guessed | 3 or 4 | |
| `length.held` | - | - | | |
| `register.range` | - | - | | |
| `movement.cc` | - | researched | filter opens toward the chorus | |
| `tone.sound` | - | researched | string-and-choir machine, analog saw lead with a short echo, plucky filtered arpeggio with much reverb | |

## Sound (no note measure checks this)

Pads: slow attack, wide, chorus effect, quiet. Hook: bright saw with a little echo, in the middle. A signature version heard and kept: seven detuned saws with a quieter copy an octave up, a very short pitch slide up into each note, a plucked low-pass, a little reverb and a short echo; muffled in the intro and opened over the build. Arpeggio: short pluck, low-pass filter, long reverb.

## Sources

Producer interviews and published breakdowns for the inspired-by artists (read 2026). Nothing measured from audio.
