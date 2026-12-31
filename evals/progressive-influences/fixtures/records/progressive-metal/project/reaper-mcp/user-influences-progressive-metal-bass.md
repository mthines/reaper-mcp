---
scope: "project::reaper-mcp"
key: "user::influences::progressive-metal/bass"
tags: ["influence","influence::progressive-metal/bass","layer::user"]
source_agent: "add-influence"
trigger: "manual"
created: "2026-12-31T08:37:45.749Z"
updated: "2026-12-31T08:37:45.749Z"
archived_at: null
origin_repo: null
origin_branch: null
origin_commit: null
origin_pr: null
expires_at: null
seen_count: 1
kind: "signal"
host: "mixing"
id: "d13d6733-558c-4055-ad7b-14e5f9e67caa"
attributes: {}
content_type: null
supersedes: null
version: 1
---
# Progressive metal bass

Inspired by bands like TesseracT.

**Direction:** *Elastic half-time* (the only one so far) · **Tempo:** 105..130 · **Meters:** 4/4, cycles over the barline, 12/8

**Records:** `riffs` (7) · `fills` (6)

## Shared core (guessed)

Glued to the low riff, with moments of its own; thins or sustains in soft sections.

## Identifies them most

1. `technique.ghosts` - dead notes fill the gaps so the bass plays like a drum kit
2. `technique.hand` - percussive thumb, pops, double thumb, switching with fingers
3. `rhythm.cross_bars` - cycles that cross the barline, repeated with small variations
4. `role.parts` - its own funk-derived voice, not only doubling

## Characteristics (Elastic half-time)

| Id | Target | Evidence | Do this |
|----|--------|----------|---------|
| `rhythm.offbeat` | 0.3..0.5 | researched (number guessed) | syncopate |
| `rhythm.triplets` | 0..0.1 | guessed | straight; 12/8 carries triplets by meter |
| `rhythm.variation` | 0.7..1 | researched (number guessed) | vary repeats and note lengths |
| `rhythm.cross_bars` | - | researched | cycles only under a looping riff |
| `rhythm.cross_grouping` | 5..10 | guessed | groups of 5, 10 or 13 (26-step cycle) |
| `rhythm.cross_beats` | 4..13 | guessed | resolve in 1-4 bars |
| `rhythm.feel` | - | researched | push and pull by note length |
| `density.per_bar` | 8..12 | guessed | busy, broken by rests |
| `space.rests` | 0.3..0.45 | guessed | short gaps |
| `dynamics.velocity_sd` | 22..32 | guessed | loud pops, quiet dead notes |
| `timing.ms` | - | unknown | |
| `sections.lift` | 1..1.3 | guessed | heavy somewhat busier |
| `sections.description` | - | researched (partly guessed) | verse in space, heavy tight or slap, chorus lyrical |
| `role.parts` | - | researched | unison in places, else drum-like or melodic |
| `signature.moves` | - | researched | multi-string slap, drum-like dead notes |
| `signature.avoid` | - | researched | not just anchoring roots |
| `lock.kick` | 0.5..0.8 | researched (number guessed) | mesh with the kick |
| `lock.guitar` | 0.4..0.7 | researched (number guessed) | unison on intricate riffs, leave for melody |
| `synth.soft` | - | unknown | |
| `synth.heavy` | - | unknown | |
| `synth.layered` | - | unknown | |
| `register.low` | - | unknown | follow the song's tuning |
| `register.octaves` | 4..8 | guessed | octave pops |
| `length.short` | 0.65..0.8 | guessed | short and percussive; soft parts ring |
| `slides.per_8_bars` | 0..3 | guessed | occasional |
| `fills.per_8_bars` | 1..2 | guessed | brief |
| `fills.length` | 1..2 | guessed | beats |
| `notes.root` | 0.45..0.65 | guessed | 5, b7, b3, octave |
| `technique.hand` | - | researched | fingers, thumb, double thumb, pick for precise parts |
| `technique.ghosts` | 3..5 | researched (number guessed) | per bar |
| `tone.sound` | - | researched | bright thumb attack, parallel distortion, compression |

## Sources

Interviews, album reviews, lessons and reference pages about the inspired-by bands (2026), and listening notes. Nothing was measured from recordings or MIDI, and most numbers are guesses.
