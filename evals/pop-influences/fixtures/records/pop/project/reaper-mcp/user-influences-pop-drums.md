---
scope: "project::reaper-mcp"
key: "user::influences::pop/drums"
tags: ["influence","influence::pop/drums","layer::user"]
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
id: "15c3146d-ca73-5fc5-b013-a5c557129719"
attributes: {}
content_type: null
---

# Pop drums

Inspired by bands like Dua Lipa, The Weeknd.

This style is retro disco and synth dance-pop. Ballads, acoustic and trap-leaning pop work differently; write those from your own knowledge.

**Typical tempo:** 100-124, or 145-172 (researched) · **Meters:** 4/4

**Records:** `grooves` (5) · `fills` (8) · `cymbals` (4)

## Identifies them most

1. `groove.backbeat` - clap and snare together on 2 and 4, every bar, loud and the same each time
2. `kick.per_bar` - four on the floor in the disco songs; a simple repeating kick under the snare in the synth-pop songs
3. `cymbal.open_hats` - an open hat on each "and" in the disco chorus; steady 8th or 16th closed hats elsewhere
4. `signature.moves` - drums drop out, or thin to claps, just before the chorus instead of filling
5. `rhythm.variation` - the same bar repeats; a change is a change of layer, not of pattern

## Characteristics

| Id | Target | Evidence | Do this | Examples |
|----|--------|----------|---------|----------|
| `rhythm.offbeat` | - | - | | |
| `rhythm.triplets` | 0..0.05 | guessed | straight | |
| `rhythm.variation` | 0.1..0.4 | researched (number guessed) | repeat the bar; vary only the last bar of 4 or 8 | grooves |
| `rhythm.cross_bars` | - | - | | |
| `rhythm.cross_grouping` | - | - | | |
| `rhythm.cross_beats` | - | - | | |
| `rhythm.feel` | - | researched | straight, on the grid, machine-tight | grooves |
| `density.per_bar` | - | - | | |
| `space.rests` | - | - | | |
| `dynamics.velocity_sd` | - | - | kick and backbeat even; hats shaped softer between beats | grooves |
| `timing.ms` | - | unknown | | |
| `sections.lift` | - | researched | chorus adds open hats, claps, a crash on its first beat | grooves: chorus |
| `sections.description` | - | researched (partly guessed) | verse: kick, snare or clap, closed hats; pre-chorus: claps and percussion, kick out; chorus: full with open hats | grooves |
| `role.parts` | - | researched | a steady floor for bass and voice; the kick ducks the bass | |
| `signature.moves` | - | researched | drop to nothing or to claps before the chorus; extra percussion that appears halfway through a section | grooves: pre-chorus |
| `signature.avoid` | - | guessed | | |
| `groove.halftime` | 0..0.1 | researched (number guessed) | no half-time sections | |
| `groove.backbeat` | 0.8..1 | researched (number guessed) | snare and clap on 2 and 4 | grooves |
| `kick.per_bar` | 2..5 | researched (number guessed) | 4 on the floor, or 2..3 with a push in the synth-pop beat | grooves |
| `kick.offbeat` | 0..0.2 | guessed | | |
| `kick.bursts` | 0..0.5 | guessed | | |
| `kick.riff` | - | researched | does not follow the bass note for note; keeps time under it | |
| `snare.ghosts` | 0..0.5 | guessed | | |
| `snare.ghost_velocity` | - | unknown | | |
| `snare.flams_rolls` | - | unknown | | |
| `snare.timing_ms` | - | unknown | | |
| `cymbal.ride` | - | guessed | hats keep time | |
| `cymbal.ride_lift` | - | unknown | | |
| `cymbal.open_hats` | - | researched (partly guessed) | 4 a bar in a disco chorus, none in the synth-pop beat | cymbals |
| `cymbal.hat_accents` | - | researched | the hat line has a repeating loud-soft shape | cymbals |
| `cymbal.accents` | - | guessed | a crash on the first beat of a chorus | |
| `cymbal.stacks` | - | unknown | | |
| `cymbal.timekeeper` | - | researched (partly guessed) | closed hats in verses, open offbeats in disco choruses | cymbals |
| `fills.per_8_bars` | 0..1 | guessed | fills are rare; a gap often replaces one | fills |
| `fills.length` | 0.5..1.5 | guessed | about one beat | fills |
| `fills.speed` | - | guessed | 16ths | |
| `fills.phrase_end` | 0.75..1 | guessed | only at the end of 4 or 8 bars | |
| `fills.linear` | - | unknown | | |
| `fills.kick_hands` | - | unknown | | |
| `fills.toms` | - | unknown | | |
| `fills.snare` | - | guessed | snare or clap rather than toms | |
| `fills.cymbals` | - | unknown | | |
| `fills.drums` | - | unknown | | |
| `fills.landing` | - | unknown | | |
| `rhythm.cross_limb` | - | - | | |
| `meter.odd` | - | researched | none | |

## Sound (no note measure checks this)

Drum-machine and sampled hits, punchy and dry, compressed hard; claps layered on the snare; shaker or wood block in some verses; in the synth-pop songs a 1980s machine kit (researched).

## Sources

Producer interviews and published breakdowns for the inspired-by artists (read 2026). Nothing measured from audio.
