---
scope: "project::reaper-mcp"
key: "user::influences::progressive-metal/drums"
tags: ["influence","influence::progressive-metal/drums","layer::user"]
source_agent: "add-influence"
trigger: "manual"
created: "2026-12-31T08:37:12.322Z"
updated: "2026-12-31T08:37:12.322Z"
archived_at: null
origin_repo: null
origin_branch: null
origin_commit: null
origin_pr: null
expires_at: null
seen_count: 1
kind: "signal"
host: "mixing"
id: "5ed53086-0c25-45ce-81ee-007b854b533e"
attributes: {}
content_type: null
supersedes: null
version: 1
---
# Progressive metal drums

Inspired by bands like TesseracT.

**Direction:** *Elastic half-time* (the only one so far) · **Tempo:** 95..156 · **Meters:** 4/4, 6/8, odd cycles

**Records:** `grooves` (6) · `fills` (8) · `polyrhythms` (2) · `cymbals` (2)

## Shared core (guessed)

Kick tied to the riff; a pulse the listener can find under odd figures; hard contrast between heavy and soft sections.

## Identifies them most

1. `snare.ghosts` - ghost-laced grooves: soft 16ths around the backbeat
2. `rhythm.cross_grouping` - dotted 8ths (3) or five-note cells against a quarter pulse
3. `groove.halftime` - wide half-time, backbeat on 3, syncopated kick
4. `dynamics.velocity_sd` - hard backbeat against near-silent ghosts
5. `cymbal.stacks` - splash, china and stack punctuation

## Characteristics (Elastic half-time)

| Id | Target | Evidence | Do this |
|----|--------|----------|---------|
| `rhythm.offbeat` | 0.25..0.45 | guessed | kick and ghosts on e and a |
| `rhythm.triplets` | 0..0.15 | researched (number guessed) | straight base; triplets in fills |
| `rhythm.variation` | 0.7..1 | guessed | change ghosts and kick bar to bar |
| `rhythm.cross_bars` | - | researched | only under a looping riff; a restarting riff stays inside the bar |
| `rhythm.cross_grouping` | 3..5 | researched | 3 or 5 |
| `rhythm.cross_beats` | 3..20 | guessed | run 1-5 bars or cut at the phrase |
| `rhythm.feel` | - | researched | straight, half-time |
| `density.per_bar` | 14..22 | guessed | busy from detail |
| `space.rests` | 0.15..0.35 | guessed | gaps in clean sections |
| `dynamics.velocity_sd` | 25..35 | researched (number guessed) | ghosts 22-40, accents 114-127 |
| `timing.ms` | - | unknown | |
| `sections.lift` | 0.9..1.2 | guessed | bigger through cymbals and space |
| `sections.description` | - | researched (details guessed) | ghosted verse, big half-time chorus, light clean parts |
| `role.parts` | - | researched (details guessed) | grows from the riff, pulse stays readable |
| `signature.moves` | - | researched | ghost grooves, paradiddle passages, 3:4 splash groove, five-stroke kick |
| `signature.avoid` | - | guessed | constant double kick, blast beats, unghosted plain rock beat |
| `groove.halftime` | 0.5..0.9 | researched (number guessed) | backbeat on 3 |
| `groove.backbeat` | 0..0.3 | guessed | 2 and 4 rarely |
| `kick.per_bar` | 4..7 | guessed | syncopated singles and pairs |
| `kick.offbeat` | 0.3..0.55 | guessed | off the 8th grid |
| `kick.bursts` | 0..2 | guessed | rare |
| `kick.riff` | - | guessed | follow the riff accents |
| `snare.ghosts` | 3..6 | researched (number guessed) | any 16th, doubles too |
| `snare.ghost_velocity` | 24..36 | guessed | very soft |
| `snare.flams_rolls` | 0..3 | guessed | occasional |
| `snare.timing_ms` | - | unknown | |
| `cymbal.ride` | 0.2..0.6 | guessed | hats in verses, ride/bell in choruses |
| `cymbal.ride_lift` | 0..0.8 | guessed | ride in the second section |
| `cymbal.open_hats` | 0..0.5 | guessed | short openings |
| `cymbal.hat_accents` | 0.1..0.45 | guessed | accented quarters, soft taps |
| `cymbal.accents` | 0.5..3 | researched (number guessed) | splash and bell |
| `cymbal.stacks` | 0.5..2 | researched (number guessed) | china, stack, splash |
| `cymbal.timekeeper` | - | researched (mapping guessed) | foot hat quarters under ride or splash |
| `fills.per_8_bars` | 1..2.5 | guessed | transitions, some inside phrases |
| `fills.length` | 1..4 | guessed | 1-2 beats usual |
| `fills.speed` | 4..7 | researched (number guessed) | 16ths, triplets, short 32nds |
| `fills.phrase_end` | 0.5..0.8 | guessed | end of 4 or 8 bars |
| `fills.linear` | 0.35..0.7 | researched (number guessed) | linear figures |
| `fills.kick_hands` | 0.5..0.8 | researched (number guessed) | L-K-R figures |
| `fills.toms` | 0.3..0.7 | guessed | 3-4 drums |
| `fills.snare` | 0.1..0.4 | guessed | short bursts |
| `fills.cymbals` | 0.1..0.4 | guessed | splash or china inside |
| `fills.drums` | 2..4 | guessed | |
| `fills.landing` | 0.3..0.7 | guessed | crash, or just resume |
| `rhythm.cross_limb` | - | researched | kick or right hand against quarters |
| `meter.odd` | - | researched | mixed x/8 cycles |

## Sound (no note measure checks this)

Snappy, weighty snare, wide dynamic range; china, 10" splash, trash stacks.

## Sources

Interviews, album reviews, lessons and reference pages about the inspired-by bands (2026), and listening notes. Nothing was measured from recordings or MIDI, and most numbers are guesses.
