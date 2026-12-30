---
scope: "project::reaper-mcp"
key: "user::influences::erra/bass"
tags: ["influence","influence::erra/bass","layer::user"]
source_agent: "add-influence"
trigger: "manual"
created: "2026-12-30T10:45:45.447Z"
updated: "2026-12-30T10:45:45.447Z"
archived_at: null
origin_repo: null
origin_branch: null
origin_commit: null
origin_pr: null
expires_at: null
seen_count: 1
kind: "signal"
host: "mixing"
id: "aa967eea-68bb-43a9-bf5f-3f9246dd77fb"
attributes: {}
content_type: null
supersedes: null
version: 1
---
# ERRA bass

**Player:** Conor Hesse (full-time since late 2015; first album Neon, 2018) · **Typical tempo:** 100-135 (automated BPM sites, few songs) · **Meters:** 4/4; odd meters such as 5/4, 7/4 (weak source)

**Records:** `riffs` (10) · `fills` (8)

## Identifies them most

1. `lock.guitar` - double the guitar riff, tapped passages included; in heavy parts hit as one staccato unit with guitar and drums
2. `sections.description` - step forward when the guitars thin out: a clear, moving line in clean verses and intros
3. `length.short` - heavy sections are clipped chugs with real gaps
4. `rhythm.cross_bars` - Meshuggah/Tool-leaning figures in groups of 5 or 7 16ths over 4/4

## Characteristics

| Id | Target | Evidence | Do this | Examples |
|----|--------|----------|---------|----------|
| `rhythm.offbeat` | 0.2..0.4 | guessed | 16th syncopation in riffs, straight 8ths in choruses | riffs: verse chug |
| `rhythm.triplets` | 0..0.1 | guessed | stay straight | |
| `rhythm.variation` | 0.6..1 | guessed | change the tail of every 2nd bar | riffs: verse chug |
| `rhythm.cross_bars` | 0.1..0.35 | researched (number guessed) | odd groupings in verse or breakdown, not choruses | riffs: groups of five, seven |
| `rhythm.cross_grouping` | 5..7 | guessed | five or seven 16ths | same |
| `rhythm.cross_beats` | 4..8 | guessed | resolve within 2 bars | same |
| `rhythm.feel` | - | guessed | straight, tight; half-time breakdowns | riffs: breakdown half-time |
| `density.per_bar` | 5..9 | guessed | busy riffs, sparse breakdowns (3-5) | |
| `space.rests` | 0.35..0.65 | guessed | real stops between chugs; clean parts ring | |
| `dynamics.velocity_sd` | 12..28 | guessed | hard accents, quiet ghosts, softer clean parts | |
| `timing.ms` | -3..3 | guessed | on the grid | |
| `sections.lift` | - | unknown | | |
| `sections.description` | - | researched | heavy: locked unison; quiet: bass prominent, links ambient and heavy; very low breakdowns | riffs: clean section |
| `role.parts` | - | researched | thickens the guitar riffs; foundation under clean vocals and airy leads | |
| `signature.moves` | - | researched | matches tapped guitar lines on bass | riffs: tapped unison |
| `signature.avoid` | - | guessed | no slap, no busy solo lines over heavy riffs, no swing | |
| `lock.kick` | 0.7..0.95 | guessed | accents land with the kick | |
| `lock.guitar` | - | researched | double the riff; leave it mainly in clean parts | |
| `register.low` | 0.1..0.5 | researched (number guessed) | drop tunings (tabs: Drop Eb, Drop C, Drop Ab); five-string, low 23 or lower | riffs: breakdown |
| `register.octaves` | 1..4 | guessed | octave pushes at phrase ends | |
| `length.short` | 0.45..0.7 | researched (number guessed) | staccato in heavy parts, held in clean parts | |
| `slides.per_8_bars` | 0.5..3 | guessed | slide into breakdowns and new sections | fills: slide up |
| `fills.per_8_bars` | 0.5..2 | guessed | at section ends only | fills |
| `fills.length` | 1..4 | guessed | one beat to one bar | fills |
| `notes.root` | 0.55..0.8 | guessed | root and b2 in heavy parts, 5 and octave elsewhere | |
| `technique.hand` | - | researched (weak) | fingers: only a Songsterr playthrough tab label says so | |
| `technique.ghosts` | 0.3..1.5 | guessed | muted x before accents | fills: muted burst |
| `tone.sound` | - | researched | see Sound | |

## Sound (no note measure checks this)

Neural DSP Parallax, Kiesel A2 bass, D'Addario strings: listed for the "further eden" playthrough only (from a search summary of its description). Not necessarily the album or live chain.

## Sources

- https://www.rockdnamag.com/post/erra-drift-outlives-the-earth-tour-review-columbus-ohio (doubles guitars, tapping)
- https://www.wallofsoundau.com/reviews/erra-silence-outlives-the-earth-album-review (unison staccato, Meshuggah/Tool)
- https://boolintunes.com/reviews/erra-silence-outlives-the-earth/ and https://pandltunes.co.uk/reviews/silence-outlives-the-earth/ (bass forward in quiet parts)
- https://boolintunes.com/reviews/album-review-erra-cure/ ("tasteful grooves" opening Blue Reverie)
- https://www.youtube.com/watch?v=HcND3A0_jYQ (rig)
- https://www.songsterr.com/a/wsa/erra-tabs-a17808?inst=bass (tunings, community tabs)
- https://www.songsterr.com/a/wsa/erra-gore-of-being-bass-playthrough-conor-hesse-bass-tab-s4366134 (finger label)
- https://grokipedia.com/page/Erra_(band) (odd meters, weak)
- https://songbpm.com/@erra/gungrave-MhxR2oHO_f , https://songbpm.com/@erra/gore-of-being-zftlm (tempo)

