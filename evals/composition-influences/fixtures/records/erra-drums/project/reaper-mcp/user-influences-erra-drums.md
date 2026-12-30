---
scope: "project::reaper-mcp"
key: "user::influences::erra/drums"
tags: ["influence","influence::erra/drums","layer::user"]
source_agent: "add-influence"
trigger: "manual"
created: "2026-12-30T10:14:36.306Z"
updated: "2026-12-30T10:14:36.306Z"
archived_at: null
origin_repo: null
origin_branch: null
origin_commit: null
origin_pr: null
expires_at: null
seen_count: 1
kind: "signal"
host: "mixing"
id: "a88a9c29-9a3b-430d-a1fb-cddaa95eb960"
attributes: {}
content_type: null
supersedes: null
version: 1
---
# ERRA drums

**Player:** Alex Ballew · **Typical tempo:** 110-135 (measured) · **Meters:** mostly 4/4; 7/8 riffs under 4/4 drums; brief 6/8

**Records:** `grooves` (7) · `fills` (10) · `polyrhythms` (4) · `cymbals` (4)

## Identifies them most

1. `kick.riff` - lock the kick to the guitar chugs, note for note, dense double kick in heavy parts
2. `rhythm.cross_bars` - steady 4/4 hands (backbeat or half-time) while the kick follows a figure that crosses the bar (dotted 8ths, 7/8 riff)
3. `snare.ghosts` - quiet/atmospheric parts: ghost notes, shifting into pseudo-blast
4. `kick.per_bar` - heavy sections dense and syncopated (7-10 kicks a bar), open sections sparse (3.5-5) (measured)
5. `fills.per_8_bars` - plain snare and toms: rare fills of about a beat (measured); the weight is in the kick

## Characteristics

| Id | Target | Evidence | Do this | Examples |
|----|--------|----------|---------|----------|
| `rhythm.offbeat` | 0.2..0.4 | guessed | 16th syncopation in kick, hands steadier | grooves: riff-locked |
| `rhythm.triplets` | 0..0.1 | measured (Gore of Being, Crawl Backwards Out Of Heaven, Blue Reverie) (kick only) | about 8-12% of kicks in Gore of Being and Crawl Backwards: 16th-triplet runs of three before a snare | fills: sextuplet roll |
| `rhythm.variation` | 0.6..1 | researched (number guessed) | change kick with each riff change | grooves |
| `rhythm.cross_bars` | 0.15..0.5 | researched (number guessed) | a few crossing phrases per section, not all the time | polyrhythms |
| `rhythm.cross_grouping` | 3..6 | researched (number guessed) | dotted-8th (3) figure; 6 and 14 also | polyrhythms |
| `rhythm.cross_beats` | 4..12 | guessed | resolve at a phrase boundary | polyrhythms |
| `rhythm.feel` | - | researched | straight; double-time and two-step switches, half-time breakdowns (half-time guessed) | grooves |
| `density.per_bar` | 12..18 | guessed | busy but leave the riff room | grooves |
| `space.rests` | 0.3..0.5 | guessed | | |
| `dynamics.velocity_sd` | 18..27 | guessed | hard hits against soft ghosts | grooves: atmospheric |
| `timing.ms` | - | unknown | | |
| `sections.lift` | 1..1.4 | guessed | open up cymbals into chorus | cymbals: chorus |
| `sections.description` | - | researched (partly guessed) | atmosphere: ghosts, near-blast; verse: riff-locked; chorus: open; breakdown: china, half-time; fast build before chorus | grooves |
| `role.parts` | - | researched | anchors technical guitars; plays 4/4 to make odd riffs readable; blends in under clean vocals, stands out at transitions | polyrhythms: 7/8 |
| `signature.moves` | - | researched | 4/4 over 7/8 riff ("Disarray"); offset guitar/kit polyrhythm ("Cure"); "Bleed"-like kick ("cicada siren", a reviewer's comparison) | polyrhythms, grooves: herta |
| `signature.avoid` | - | guessed | no busy playing that competes with riff or vocal (one reviewer says parts avoid distracting) | |
| `groove.halftime` | 0.33..0.77 | measured (Gore of Being, Crawl Backwards Out Of Heaven, Blue Reverie) | snare on 3 is the norm | grooves: breakdown |
| `groove.backbeat` | 0.06..0.33 | measured (Gore of Being, Crawl Backwards Out Of Heaven, Blue Reverie) | snare on 2 and 4 in a few bars only | grooves: chorus |
| `kick.per_bar` | 4.5..8.5 | measured (Gore of Being, Crawl Backwards Out Of Heaven, Blue Reverie) | per section, not per song: heavy double-kick sections 7-10 a bar, open, chorus and clean sections 3.5-5 | grooves |
| `kick.offbeat` | 0.27..0.5 | measured (Gore of Being, Crawl Backwards Out Of Heaven, Blue Reverie) | heavy sections 35-65% off the 8th grid, open sections 0-30% | polyrhythms |
| `kick.bursts` | 1.5..7 | measured (Gore of Being, Crawl Backwards Out Of Heaven, Blue Reverie) | runs of 3+ 16ths, mostly in heavy sections; longest 6-14 16ths | grooves: herta, breakdown |
| `kick.riff` | - | researched | unison with chugs; drop to sparse under cleans | grooves: riff-locked |
| `snare.ghosts` | 1..4 | researched (number guessed) | heavy in atmospheric parts (3-4), few elsewhere, none in breakdowns | grooves: atmospheric |
| `snare.ghost_velocity` | 24..38 | guessed | | |
| `snare.flams_rolls` | 0..1.5 | guessed | flams into breakdowns | fills: flam toms |
| `snare.timing_ms` | - | unknown | | |
| `cymbal.ride` | 0.2..0.6 | guessed | hats verse, ride/bell for lift | cymbals |
| `cymbal.ride_lift` | 0..0.6 | guessed | | cymbals: bell lift |
| `cymbal.open_hats` | 0..1 | guessed | washy quarters in choruses | grooves: chorus |
| `cymbal.hat_accents` | 0.3..0.5 | guessed | accent the beat in verses | cymbals: hat accents |
| `cymbal.accents` | 1..4 | guessed | | cymbals |
| `cymbal.stacks` | 0.5..2 | researched gear, use guessed | 19" china (his favourite, 2018) for breakdowns; 12" trash china (written as `splash`) for short stabs | cymbals: breakdown |
| `cymbal.timekeeper` | - | guessed | hats verse, open hats/ride chorus, china breakdown | cymbals |
| `fills.per_8_bars` | 0.25..1 | measured (Gore of Being, Crawl Backwards Out Of Heaven, Blue Reverie), low to medium confidence; kick-led fills not counted | snare or tom fills are rare | fills |
| `fills.length` | 0.75..1.5 | measured (Gore of Being, Crawl Backwards Out Of Heaven, Blue Reverie) and Slow Sour Bleed, low to medium confidence | about one beat | fills |
| `fills.speed` | 4..4.6 | measured (Gore of Being, Crawl Backwards Out Of Heaven, Blue Reverie) | 16ths | fills |
| `fills.phrase_end` | 0.75..1 | researched (number guessed) | time them to the riff and section change | |
| `fills.linear` | 0.1..0.4 | guessed | | fills: linear |
| `fills.kick_hands` | 0.3..0.6 | guessed | | fills |
| `fills.toms` | 0.5..0.8 | researched (number guessed) | big tom fills (a course description of "Snowblood") | fills: tom run |
| `fills.snare` | 0.1..0.3 | guessed | | fills: 32nd burst |
| `fills.cymbals` | 0.1..0.3 | guessed | | fills: stabs |
| `fills.drums` | 2..4 | guessed | | |
| `fills.landing` | 0.7..1 | guessed | crash or china on the 1 | fills |
| `rhythm.cross_limb` | - | researched (partly guessed) | kick carries the figure; hands hold quarter/8th pulse and backbeat | polyrhythms |
| `meter.odd` | - | researched | 7/8 riffs played over in 4/4; alternating meters ("End to Excess"); brief 6/8 in "Cure" | polyrhythms |

## Sound (no note measure checks this)

No live triggers. 2018 gear: Tama Starclassic B/B (22" kick, 12" tom, 14"+16" floors), 14" brass or maple snare, Zildjian 14" hats, 18"/20" crashes, 19" K hybrid crash, 22" ride, 12" trash china, 19" china. Now a Mapex artist, so the kit has likely changed.

## Sources

- https://www.moderndrummer.com/2018/08/on-the-beat-with-alex-ballew-of-erra-and-ghost-atlas-talks-new-album-and-gear/ (gear, Disarray 4/4 over 7/8, programs parts in MIDI)
- https://shows.acast.com/drum-and-drummer/episodes/i-was-at-my-breaking-point-alex-ballew-erra (double kick, no triggers; description only, episode not heard)
- https://stitchedsound.com/album-review-erras-self-titled-starts-a-new-invigorated-era-of-progressive-metalcore/ (pseudo-blast to ghost notes)
- https://www.screamblastrepeat.com/erra-cure/ (Cure polyrhythm, double-time, double kick)
- https://www.everblack.com.au/2024/04/04/erra-j-t-cavey-and-jesse-cash-unpack-their-new-album-cure/ (dotted figure, 6/8; read only as a search summary, page did not load)
- https://boolintunes.com/reviews/album-review-erra-cure/ (switch-ups, timed fills, two-step)
- https://www.metalepidemic.com/erra-cure/ (fast build before chorus)
- https://www.rockdnamag.com/post/music-review-erra-s-seventh-symphony-a-deep-dive-into-the-immersive-layers-of-silence-outlives-the (kick locks to riff, Bleed comparison)
- https://theprogressivesubway.com/2026/04/06/review-erra-silence-outlives-the-earth/ (kicks sync with chugs)
- https://www.nailthemix.com/ntm/erra (ghost control, tom fills; promo copy)
- https://metal-temple.com/review/erra-silence-outlives-the-earth/ (parts don't distract)

