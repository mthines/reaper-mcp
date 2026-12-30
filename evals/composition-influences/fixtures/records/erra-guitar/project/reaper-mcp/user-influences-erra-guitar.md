---
scope: "project::reaper-mcp"
key: "user::influences::erra/guitar"
tags: ["influence","influence::erra/guitar","layer::user"]
source_agent: "add-influence"
trigger: "manual"
created: "2026-12-30T12:22:32.728Z"
updated: "2026-12-30T12:22:32.728Z"
archived_at: null
origin_repo: null
origin_branch: null
origin_commit: null
origin_pr: null
expires_at: null
seen_count: 1
kind: "signal"
host: "mixing"
id: "fe24f3fd-7010-4ed7-99e7-5f3baaeef5e0"
attributes: {}
content_type: null
supersedes: null
version: 1
---
# ERRA guitar

**Player:** Jesse Cash with a second guitarist (Sean Price in earlier years; Clint Tustin on recent material; who tracked which part is not confirmed) · **Typical tempo:** ~134 (Gore of Being, per Shazam); wider range unknown · **Meters:** mostly 4/4, some riffs in 5 or 7 over 4/4 drums

**Records:** `riffs` (6) · `leads` (3) · `chords` (2) · `fills` (4) · band record: `erra/composition`
**Tuning:** seven-string drop D# (D#1 A#1 D#2 G#2 C#3 F3 A#3), `strings: [27,34,39,44,49,53,58]`; per song drop D# (Crawl Backwards, Slow Sour Bleed), drop E (Idle Wild, Gore of Being by a community tab), drop F (Blue Reverie). Researched: the official Cure tab book listing.

## Identifies them most

1. `riff.shapes` - mix within one riff: palm-muted chugs, fast chug bursts, slides and quick picking, as in Gore of Being (user)
2. `role.parts` - the riff is the composition; bass and drums lock tightly to it (user)
3. `riff.palm_mutes` - low muted root is the backbone; slide and picked notes cut out of it (user)
4. `articulation.slides` - slide stabs off the chug, often to b2, 5 or the octave (user; degrees guessed)

## Characteristics

| Id | Target | Evidence | Do this | Examples |
|----|--------|----------|---------|----------|
| `riff.shapes` | - | user | Chugs/palm mutes, fast chugs, slides and quick picking in the same riff; change technique inside the bar | riffs |
| `riff.palm_mutes` | 0.55..0.75 | user (number guessed) | Mute the low chugs; leave slides and picked answers open | riffs |
| `riff.open_chugs` | 0.45..0.70 | guessed | Root on the lowest string | riffs |
| `chords.voicing` | 1..3 | guessed | Single notes in riffs; 1+5+1' in choruses; add9 spread in soft parts | chords |
| `register.low` | 0.5..0.75 | researched (number guessed) | Drop D# to drop F by song. Parts also go high, past the 12th fret | riffs, leads |
| `picking.style` | - | guessed | Tight alternate picking for bursts and runs; string skipping in 16th leads (string skipping researched) | leads: string-skipping |
| `articulation.slides` | 4..10 | user (number guessed) | Slide stabs in riffs; slides that sound like bends (researched: End to Excess) | riffs, fills |
| `articulation.bends` | - | researched | Cantrell-like bends where the bend amount matters; no number. Note grids can't write bends | |
| `articulation.legato` | 0..0.15 | researched (number guessed) | Mostly in tapped parts (Snowblood verse, Drift) | leads: tapping |
| `articulation.harmonics` | 0..2 | guessed | Occasional squeal before a downbeat | fills: harmonic |
| `lead.share` | 0.2..0.5 | guessed | High melody over choruses; techy lines in harsh verses (researched: Gore of Being) | leads |
| `fills.per_8_bars` | 1..3 | guessed | Slide-up, burst or run at the end of a phrase | fills |
| `tone.sound` | - | researched | Seven-strings, DiMarzio D Activator (Cash), Quad Cortex, tight high gain | |
| `rhythm.offbeat` | 0.3..0.5 | guessed | Push slides and accents onto e and a | riffs |
| `rhythm.triplets` | 0..0.1 | guessed | Straight 16ths and 32nds | |
| `rhythm.variation` | 0.6..1.0 | guessed | Second bar answers the first with a different ending | riffs |
| `rhythm.cross_bars` | 0..0.3 | researched (number guessed) | A dotted figure locked with the kick (Cure title track); a riff returning in 5/4 then 7/4 over 4/4 drums | riffs: three-16th, five |
| `rhythm.cross_grouping` | 3..5 | researched (number guessed) | 3 = dotted 8th | riffs: three-16th |
| `rhythm.cross_beats` | 4..8 | guessed | Resolve at a 1-2 bar boundary | |
| `rhythm.feel` | - | guessed | Straight, on the grid; half-time in breakdowns | riffs: breakdown |
| `density.per_bar` | 8..18 | guessed | Verses busy, bursts busier, breakdowns about 5-6 | riffs |
| `space.rests` | 0.1..0.35 | guessed | Short gaps around slide stabs; more in breakdowns | riffs |
| `dynamics.velocity_sd` | - | unknown | | |
| `timing.ms` | -3..3 | user (number guessed) | Very tight | |
| `sections.lift` | - | unknown | | |
| `sections.description` | - | researched (partly guessed) | Harsh verse: chugs and techy leads; counter-rhythm before the breakdown; chorus: open chords and melody; calm floating outro (Gore of Being) | |
| `signature.moves` | - | researched | Guitar and vocal counterpoint into the chorus (Gore of Being); same riff tried in different neck positions | |
| `signature.avoid` | - | guessed (layering researched) | No one-technique chug loops; don't stack busy layers that clash | |

## Sound (no note measure checks this)

Tight, modern high gain on seven-strings. Palm mute vs open contrast carries the riff. When one layer is busy, simplify the others.

## Sources

No tab was read and no guitar note or technique is measured. Measured from recordings: guitar cuts of 0.45-4 beats come 0.6-1.4 times per 8 bars, typically 0.6-0.9 of a beat. Items from Gore of Being come from the user and a review.
- User's own description (2026-12-30)
- https://www.premierguitar.com/videos/rig-rundown/erra (tuning, gear)
- https://www.guitarworld.com/features/jesse-cash-erra-cure (bends, slides, string skipping, layering)
- https://www.metalepidemic.com/erra-silence-outlives-the-earth/ (Gore of Being: techy leads, counter-rhythm, outro)
- https://www.heavyblogisheavy.com/2016/03/08/jesse-cash-of-erra-trent-hafdahlanthony-notarmaso-of-after-the-burial-and-lukas-magyar-of-veil-of-maya-the-heavy-blog-is-heavy-interview/ (tapping on Drift)
- Search excerpts only (page not opened): Cure dotted figure https://www.everblack.com.au/2024/04/04/erra-j-t-cavey-and-jesse-cash-unpack-their-new-album-cure/ ; 5/4 and 7/4 https://v13.net/2021/03/in-conversation-with-erra-jesse-cash-on-progress-over-pride-personal-process-and-what-already-makes-erra-a-success-w-audio/ ; Snowblood tapping https://www.guitarworld.com/news/sick-riffs-jesse-cash-walks-you-through-the-immensely-technical-multi-string-tapping-verse-riff-of-erras-snowblood ; drop F# https://en.wikipedia.org/wiki/Dropped_A_tuning ; tempo https://www.shazam.com/en-us/song/1821937848/gore-of-being

