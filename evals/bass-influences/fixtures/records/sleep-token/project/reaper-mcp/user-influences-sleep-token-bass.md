---
scope: "project::reaper-mcp"
key: "user::influences::sleep-token/bass"
tags: ["influence","influence::sleep-token/bass","layer::user"]
source_agent: "add-influence"
trigger: "manual"
created: "2026-12-30T10:40:51.544Z"
updated: "2026-12-30T10:40:51.544Z"
archived_at: null
origin_repo: null
origin_branch: null
origin_commit: null
origin_pr: null
expires_at: null
seen_count: 1
kind: "signal"
host: "mixing"
id: "7efe0e57-21a4-4d1b-bad8-456cfcaf6a80"
attributes: {}
content_type: null
supersedes: null
version: 1
---
# Sleep Token bass

**Player:** III (live bassist). Who played bass on the studio albums is not confirmed (a Wikipedia album page lists Vessel; an unverified forum post says III did not record), so this describes the band's bass role and III's live rig, not verified studio technique. · **Typical tempo:** unknown, mostly slow to mid (guessed) · **Meters:** 4/4 in the examples (guessed)

**Records:** `riffs` (8) · `fills` (8), all origin::original. No audio, MIDI or user description used.

## Identifies them most

1. `lock.kick` - in heavy parts, hit with the kick: percussive, syncopated low roots, gaps between hits
2. `sections.description` - strong contrast: held roots when soft, grooving R&B-style lines in verses, hard and locked when heavy
3. `register.low` - five-string, low register, down to about B0 and below the open E often
4. `signature.moves` - a slide into a section or phrase end, over an otherwise plain line

## Characteristics

| Id | Target | Evidence | Do this | Examples |
|----|--------|----------|---------|----------|
| `rhythm.offbeat` | 0.1..0.35 | guessed | 16th pushes in verse and heavy parts (up to 0.5 there), straight in chorus | verse sparse, kick syncopation |
| `rhythm.triplets` | 0..0.1 | guessed | straight 16ths | |
| `rhythm.variation` | 0.5..1 | guessed | vary the end of each 2 or 4 bars | |
| `rhythm.cross_bars` | - | unknown | | |
| `rhythm.cross_grouping` | - | unknown | | |
| `rhythm.cross_beats` | - | unknown | | |
| `rhythm.feel` | - | guessed | half-time weight in breakdowns | half-time breakdown |
| `density.per_bar` | 4..8 | guessed | sparse; soft parts 1-2, driving chorus about 8 | |
| `space.rests` | 0.6..0.8 | guessed | share of steps with no new note | |
| `dynamics.velocity_sd` | 10..20 | guessed | accents on kick hits, medium when soft | |
| `timing.ms` | - | unknown | | |
| `sections.lift` | 1.2..2 | guessed | second section busier | |
| `sections.description` | - | researched (marketing copy) + guessed detail | moves between rhythmic lock and melodic groove lines | riffs by section |
| `role.parts` | - | researched | lock with drums and guitar; bridge heavy and atmospheric parts. Synth bass is prominent on records, so leave room for it | |
| `signature.moves` | - | guessed | slide into phrase ends | |
| `signature.avoid` | - | guessed | no busy solo runs; no constant walking | |
| `lock.kick` | 0.6..0.9 | researched (number guessed) | notes on kick hits, above all in heavy parts | kick syncopation |
| `lock.guitar` | - | researched | follow IV's riff in heavy parts | |
| `register.low` | 0.3..0.6 | researched five-string and low tunings (number guessed) | low: 23; exact tunings per song unknown | |
| `register.octaves` | 1..3 | guessed | an occasional upper-octave answer | melodic answer |
| `length.short` | 0.15..0.5 | guessed | ringing when soft, short and cut when heavy | |
| `slides.per_8_bars` | 1..3 | guessed | into a new section or the last note of a phrase | |
| `fills.per_8_bars` | 0.5..1.5 | guessed | at section ends, in vocal gaps | fills |
| `fills.length` | 1..2 | guessed | beats | fills |
| `notes.root` | 0.6..0.8 | guessed | roots first; 5, 3, b7 for movement | |
| `technique.hand` | - | unknown | pick vs fingers vs slap not confirmed | |
| `technique.ghosts` | 0..1 | guessed | a dead note before a heavy hit | dead-note stutter |
| `tone.sound` | - | researched (third-party guides) | bright, articulate, aggressive when driving; warm clean to overdrive and fuzz; compression | |

## Sound (no note measure checks this)

Quad Cortex with Gallien-Krueger 800RB (also SVT, Mesa 400+, B3K models); pedals listed: Way Huge Pork &amp; Pickle fuzz, EarthQuaker Blumes, Plasma Coil, Cali76 compressor, CEB-3 chorus, MXR Bass Synth. Signature Charvel San Dimas V, multiscale 34.4-35.5", Fluence soapbars.

## Sources

- https://blog.andertons.co.uk/sound-like/sound-like-sleep-token-guitars-bass-synths-samplers-vocals (role, tone, rig)
- https://www.notreble.com/buzz/2026/08/27/sleep-token-bassist-iii-gets-a-multiscale-charvel-signature-bass/ (Charvel's description of the style)
- https://www.guitarworld.com/gear/bass-guitars/charvel-sleep-token-iii-signature-pro-mod-san-dimas-v-review (five-string, low tunings)
- https://medium.com/@revrec2213/even-in-arcadia-by-sleep-token-74419d87c646 (synth bass prominence)
- https://en.wikipedia.org/wiki/Take_Me_Back_to_Eden (studio bass credit)
- https://www.talkbass.com/threads/charvel-pro-mod-san-dimas-iiis-signature-sleep-token.1690608/ (unverified forum claim)
