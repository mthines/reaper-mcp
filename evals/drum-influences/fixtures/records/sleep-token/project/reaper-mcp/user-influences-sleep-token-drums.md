---
scope: "project::reaper-mcp"
key: "user::influences::sleep-token/drums"
tags: ["influence","influence::sleep-token/drums","layer::user"]
source_agent: "add-influence"
trigger: "manual"
created: "2026-12-30T10:08:31.686Z"
updated: "2026-12-30T10:08:31.686Z"
archived_at: null
origin_repo: null
origin_branch: null
origin_commit: null
origin_pr: null
expires_at: null
seen_count: 1
kind: "signal"
host: "mixing"
id: "452ea89b-01aa-498a-818a-27a1ff71e6d8"
attributes: {}
content_type: null
supersedes: null
version: 1
---
# Sleep Token drums

**Player:** II (masked; identity not recorded) · **Typical tempo:** 70..150 bpm (guessed) · **Meters:** mostly 4/4 (guessed)

**Records:** `grooves` (5) · `fills` (12) · `polyrhythms` (4) · `cymbals` (4)

**User's description (their words):** "he uses polyrhythms way more than you might expect, and plays a lot of fills, which are small and fast. It feels like a maximizing playstyle: he adds lots of small crashes, hats and similar accents."

## Identifies them most

1. `rhythm.cross_bars` - polyrhythms way more than you might expect: cross-figures in verses and soft parts too, not only breakdowns (user)
2. `fills.per_8_bars` + `fills.length` + `fills.speed` - a lot of fills, small and fast: half to one beat (now and then two), 16th triplets or 32nds (user)
3. `cymbal.accents` - maximizing: lots of small crashes, splashes, stacks, hat accents and openings on top of the groove (user)
4. `snare.ghosts` - soft ghost chatter under R&B-leaning grooves (researched)
5. `fills.linear` - gospel-style linear hand and kick phrases (researched)

## Characteristics

| Id | Target | Evidence | Do this | Examples |
|----|--------|----------|---------|----------|
| `rhythm.offbeat` | 0.3..0.45 | researched (number guessed) | match guitar, electronic and vocal syncopation | grooves: verse lifting |
| `rhythm.triplets` | 0.05..0.3 | researched (number guessed) | straight grid with triplet bursts and fills | fills: f1-f4 |
| `rhythm.variation` | 0.8..1 | researched (number guessed) | avoid repeating a phrase or voicing exactly | all |
| `rhythm.cross_bars` | 0.25..0.5 | user (number guessed) | polyrhythms way more than expected | polyrhythms |
| `rhythm.cross_grouping` | 3..7 | user + researched (number guessed) | dotted 8ths (3) most; 5 and 7 for longer ones | polyrhythms: p1, p2, p4 |
| `rhythm.cross_beats` | 3..12 | guessed | resolve inside one to three bars; rarely longer | polyrhythms |
| `rhythm.feel` | - | researched | half-time heavy and soft parts, backbeat parts, drum and bass / R&B colour | grooves |
| `density.per_bar` | 15..24 | user (number guessed) | maximizing: fill the gaps with small things | grooves |
| `space.rests` | 0.15..0.35 | guessed | busy, but soft parts breathe | grooves: soft |
| `dynamics.velocity_sd` | 24..34 | researched (number guessed) | wide: quiet ghosts to hard accents, clean at every level | grooves |
| `timing.ms` | - | unknown | | |
| `sections.lift` | - | unknown | | |
| `sections.description` | - | researched (details guessed) | soft R&B verses (ghosts, side stick, rolled hats), washier choruses, half-time china heavy parts | grooves |
| `role.parts` | - | researched | accent vocal syllables, fill between vocal phrases, lock syncopation with guitar or electronics | |
| `signature.moves` | - | researched | linear R-L-R-L-K-R-L-K (8ths); 3-1-3-2 (R-L-R-K-R-L-R-K-K, nine triplet notes); six-stroke roll; paradiddle to announce a busy bit | fills: f2, f3, f9 |
| `signature.avoid` | - | user (inferred) | no long plain tom runs, no bare repetitive timekeeping | |
| `groove.halftime` | 0.4..0.7 | guessed | heavy and soft sections | grooves: heavy, soft |
| `groove.backbeat` | 0.3..0.6 | guessed | verse lift and chorus | grooves |
| `kick.per_bar` | 3.5..6 | guessed | syncopated, follows the riff | grooves |
| `kick.offbeat` | 0.25..0.45 | guessed | 16th pickups | grooves |
| `kick.bursts` | 0..2 | guessed | sparing, heavy parts | grooves: heavy |
| `kick.riff` | - | researched | follows guitar syncopation | |
| `snare.ghosts` | 2..5 | researched (number guessed) | around the backbeat | grooves: verse |
| `snare.ghost_velocity` | 25..38 | guessed | very soft | grooves |
| `snare.flams_rolls` | 1..5 | researched (number guessed) | six-stroke and short rolls in grooves and fills | fills |
| `snare.timing_ms` | - | unknown | | |
| `cymbal.ride` | 0..0.3 | guessed | hats keep time; ride or bell for lift and figures | grooves: chorus |
| `cymbal.ride_lift` | - | unknown | | |
| `cymbal.open_hats` | 0.1..1 | user (number guessed) | small openings as accents | cymbals: c4 |
| `cymbal.hat_accents` | 0.12..0.25 | user (number guessed) | accented and doubled hat notes | cymbals: c1 |
| `cymbal.accents` | 2.5..5.5 | user (number guessed) | lots of small crashes, hats, accents | cymbals |
| `cymbal.stacks` | 1..3 | user + researched (number guessed) | splash and mini china stacks | cymbals: c2, c3 |
| `cymbal.timekeeper` | - | guessed | hats in verses, ride/bell in choruses, china quarters when heavy | cymbals |
| `fills.per_8_bars` | 4..7 | user (number guessed) | a lot of fills, inside phrases too | fills |
| `fills.length` | 0.5..1.5 | user (number guessed) | small | fills |
| `fills.speed` | 6..8 | user (number guessed) | fast | fills |
| `fills.phrase_end` | 0.3..0.6 | guessed | not only at the end of the phrase | fills: f8 |
| `fills.linear` | 0.25..0.5 | researched (number guessed) | gospel linear | fills: f4, f7 |
| `fills.kick_hands` | 0.4..0.6 | researched (number guessed) | kicks closing hand phrases | fills: f3 |
| `fills.toms` | 0.3..0.6 | guessed | short spills, not long runs | fills: f6 |
| `fills.snare` | 0.35..0.6 | guessed | flicks and rolls | fills: f1, f5 |
| `fills.cymbals` | 0.25..0.5 | user (number guessed) | splash or china inside the fill | fills: f4, f12 |
| `fills.drums` | 1..3 | guessed | compact moves | fills |
| `fills.landing` | 0.6..1 | guessed | land on crash, china or splash | fills |
| `rhythm.cross_limb` | - | guessed | cymbal/bell or splash+kick carries the figure; snare or pedal hat holds the pulse | polyrhythms |
| `meter.odd` | - | unknown | | |

## Sound (no note measure checks this)

Dark, dry Istanbul Agop cymbals; stacks (10" mini china + 10" splash; 18" crash + 16" china), 8" and 10" splashes, 18" china, 22" ride; DW drums; Roland SPD-SX Pro and bar triggers. (researched)

## Notes

One source (DrumFaster) says II leaves space in heavy passages and uses fills to serve structure. The user's "maximizing" description wins.
The dotted-8th groove and five-note fill in "Hypnosis" come second-hand from a search snippet of a video clip, not from watching it.
No audio or MIDI measured.

## Sources

- https://www.drumeo.com/beat/sleep-token-drummer-interview/
- https://www.musicradar.com/news/sleep-token-drummer-II-first-ever-interview-drumeo
- https://drumfaster.com/drummers/ii-sleep-token/
- https://www.drummingpassion.com/ii_sleeptoken
- https://drumscore.com/sheet-music/browse-by-artist/category/9882-sleep-token
- https://www.tiktok.com/@brandon.toews/video/7455964753689644293
- https://mixwave.com/products/sleep-token-ii

