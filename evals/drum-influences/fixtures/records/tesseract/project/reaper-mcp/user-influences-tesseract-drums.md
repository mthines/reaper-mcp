---
scope: "project::reaper-mcp"
key: "user::influences::tesseract/drums"
tags: ["influence","influence::tesseract/drums","layer::user"]
source_agent: "add-influence"
trigger: "manual"
created: "2026-12-30T10:11:45.396Z"
updated: "2026-12-30T10:11:45.396Z"
archived_at: null
origin_repo: null
origin_branch: null
origin_commit: null
origin_pr: null
expires_at: null
seen_count: 1
kind: "signal"
host: "mixing"
id: "6bb2c8d8-3eba-4c46-9644-08383115114a"
attributes: {}
content_type: null
supersedes: null
version: 1
---
# TesseracT drums

**Player:** Jay Postones · **Typical tempo:** 95-156 (Toontrack MIDI pack range) · **Meters:** 4/4, 6/8, odd cycles such as 7/8 6/8 4/8 6/8

**Records:** `grooves` (6) · `fills` (9) · `polyrhythms` (4) · `cymbals` (3)

Caveat: parts are often programmed first by guitarist Acle Kahney, then adapted by Postones; Altered State drums were programming plus a digital pad.

## Identifies them most

1. `snare.ghosts` - ghost-riddled grooves: soft left-hand 16ths filling the gaps around the backbeat, often over a quarter-note foot hat
2. `rhythm.cross_grouping` - 3:4 (dotted 8ths) against a quarter pulse, on kick or a right-hand cymbal; five-note kick cells (5:4)
3. `groove.halftime` - wide half-time, backbeat on 3, syncopated kick under it
4. `dynamics.velocity_sd` - very wide dynamics: hard backbeat against near-silent ghosts
5. `cymbal.stacks` - splash, china and stack punctuation

## Characteristics

| Id | Target | Evidence | Do this | Examples |
|----|--------|----------|---------|----------|
| `rhythm.offbeat` | 0.25..0.45 | guessed | syncopate kick and ghosts on e and a | grooves: verse |
| `rhythm.triplets` | 0..0.15 | researched (number guessed) | straight base; triplets in fills | fills: singles into L-K-R |
| `rhythm.variation` | 0.7..1 | guessed | change ghosts and kick bar to bar | grooves |
| `rhythm.cross_bars` | 0.25..0.75 | researched (number guessed) | polyrhythm in verses or riff sections, not everywhere | polyrhythms |
| `rhythm.cross_grouping` | 3..5 | researched | dotted 8ths (3); five-note cell (5) | polyrhythms |
| `rhythm.cross_beats` | 3..20 | guessed | let it run 1-5 bars, or cut it and restart at the phrase | polyrhythms: restart |
| `rhythm.feel` | - | researched | straight, half-time choruses | grooves: chorus |
| `density.per_bar` | 14..22 | guessed | busy from detail, not volume | grooves |
| `space.rests` | 0.15..0.35 | guessed | leave gaps in clean sections | grooves: clean |
| `dynamics.velocity_sd` | 25..35 | researched (number guessed) | ghosts 22-40, accents 114-127 | all |
| `timing.ms` | - | unknown | | |
| `sections.lift` | 0.9..1.2 | guessed | chorus gets bigger through cymbals and space, not note count | grooves |
| `sections.description` | - | researched (details guessed) | ghosted syncopated verse; big half-time chorus; lighter clean parts | grooves |
| `role.parts` | - | researched (details guessed) | parts grow from the riff; keep the pulse readable under it | grooves: heavy |
| `signature.moves` | - | researched | ghost-laced grooves, paradiddle passages, 3:4 splash groove, five-stroke kick | all |
| `signature.avoid` | - | guessed | no constant double-kick carpet, no blast beats, no plain unghosted rock beat | |
| `groove.halftime` | 0.5..0.9 | researched (number guessed) | backbeat on 3 | grooves |
| `groove.backbeat` | 0..0.3 | guessed | 2 and 4 rarely | |
| `kick.per_bar` | 4..7 | guessed | syncopated singles and pairs | grooves |
| `kick.offbeat` | 0.3..0.55 | guessed | off the 8th grid | grooves: heavy |
| `kick.bursts` | 0..2 | guessed | rare, except in five-stroke figures | polyrhythms: five-note |
| `kick.riff` | - | guessed | lock accents to the guitar riff | grooves: heavy |
| `snare.ghosts` | 3..6 | researched (number guessed) | any 16th position can take a ghost; use doubles | grooves |
| `snare.ghost_velocity` | 24..36 | guessed | very soft | |
| `snare.flams_rolls` | 0..3 | guessed | occasional flam or 32nd pair | fills: swell |
| `snare.timing_ms` | - | unknown | | |
| `cymbal.ride` | 0.2..0.6 | guessed | hats in verses, ride or bell in choruses and clean parts | cymbals |
| `cymbal.ride_lift` | 0..0.8 | guessed | move to ride or bell in the second section | grooves: chorus |
| `cymbal.open_hats` | 0..0.5 | guessed | short openings, sparingly | cymbals: verse hats |
| `cymbal.hat_accents` | 0.1..0.45 | guessed | accent quarters, soft in-between taps | cymbals: verse hats |
| `cymbal.accents` | 0.5..3 | researched (number guessed) | splash and bell punctuation | cymbals |
| `cymbal.stacks` | 0.5..2 | researched (number guessed) | china, stack, 10" splash | cymbals |
| `cymbal.timekeeper` | - | researched (section mapping guessed) | foot hat on quarters (8ths in hard parts) under ride or splash | polyrhythms |
| `fills.per_8_bars` | 1..2.5 | guessed | at transitions, some inside phrases | fills |
| `fills.length` | 1..4 | guessed | 1-2 beats usual, a full bar at big turns | fills |
| `fills.speed` | 4..7 | researched (number guessed) | 16ths, triplets, short 32nds | fills |
| `fills.phrase_end` | 0.5..0.8 | guessed | mostly at the end of four or eight bars | |
| `fills.linear` | 0.35..0.7 | researched (number guessed) | Nocturne course has a "linear fill" lesson | fills: linear |
| `fills.kick_hands` | 0.5..0.8 | researched (number guessed) | L-K-R figures, singles with kicks | fills |
| `fills.toms` | 0.3..0.7 | guessed | runs across 3-4 drums | fills: tom run |
| `fills.snare` | 0.1..0.4 | guessed | short bursts | fills: burst |
| `fills.cymbals` | 0.1..0.4 | guessed | splash or china inside the fill | fills: cymbal accents |
| `fills.drums` | 2..4 | guessed | | |
| `fills.landing` | 0.3..0.7 | guessed | land on crash, sometimes just resume the groove | fills: tom run |
| `rhythm.cross_limb` | - | researched | kick or right hand carries it, against quarters in the other | polyrhythms |
| `meter.odd` | - | researched | odd cycles of mixed x/8 bars | grooves: 7/8 and 6/8 |

## Sound (no note measure checks this)

Snappy, weighty, wide dynamic range. Slack snare tuning for a rock sound (older interview). Meinl cymbals since 2022: 21" ride, 15" hats, 20" china, 10" splash, trash stacks. DW kit listed.

## Sources

Some pages were read only as search excerpts (scribd, jaypostones-drumlessons.com, which now redirects).

- https://www.scribd.com/doc/218944485/Interview-with-Jay-Postones-TesseracT-by-Sina-Najaflou
- https://www.moderndrummer.com/2015/10/drum-cam-video-jay-postones-of-tesseract-demonstrates-dystopia-from-the-brand-new-polaris-album/
- https://www.toontrack.com/product/progressive-metal-midi/
- https://www.toontrack.com/product/infinity-grid-ezx/
- https://jaypostones-drumlessons.com/groove-lesson-slower-tempo-grooves-tesseract-cages/
- https://jaypostones-drumlessons.com/2024/04/04/drumming-with-polyrhythms/
- https://jaypostones-drumlessons.com/2024/12/02/35-34-polyrhythm-splash-groove/
- https://jaypostones-drumlessons.com/double-kick-five-stroke-groove/
- https://jaypostones-drumlessons.com/dystopia-lesson-1/
- https://jaypostones-drumlessons.com/courses/tesseract-nocturne-course/
- https://www.surrealresolution.com/index.php/2018/04/20/review-tesseract-sonder/
- https://en.wikipedia.org/wiki/Altered_State_(Tesseract_album)
- https://equipboard.com/pros/jay-postones

