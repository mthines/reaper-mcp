---
scope: "project::reaper-mcp"
key: "user::influences::erra/bass"
tags: ["influence","influence::erra/bass","layer::user"]
source_agent: "add-influence"
trigger: "manual"
created: "2026-12-30T12:07:11.580Z"
updated: "2026-12-30T12:07:11.580Z"
archived_at: null
origin_repo: null
origin_branch: null
origin_commit: null
origin_pr: null
expires_at: null
seen_count: 1
kind: "signal"
host: "mixing"
id: "b03aed02-3225-49a8-b340-3d84244c0b44"
attributes: {}
content_type: null
supersedes: null
version: 1
---
# ERRA bass

**Player:** Conor Hesse (bassist since about 2015; album debut *Neon*). Studio bass on *Cure* (2024) is credited to Jesse Cash, not Hesse. · **Typical tempo:** 110-135 BPM in the tabs read (112, 131, 135) · **Meters:** mostly 4/4, with single 2/4, 3/4 or 5/4 bars

**Records:** `riffs` (8) · `fills` (8)

**Range for conversion:** `low: 20` (G#0): the recordings reach G#0 in Crawl Backwards and Blue Reverie and A0 in Gore of Being (measured). Older tabs show lower drop F# / E tunings. Check the plugin reaches that low.

## Identifies them most

1. `lock.guitar` - double the guitar riff note for note, including its fast and tapped lines.
2. `register.low` - hammer the lowest open string as a pedal, far below a standard bass.
3. `signature.moves` - two-hand tapping and hammer-on 16th runs in verses, with 16th-triplet bursts.
4. `space.rests` - breakdowns are stop-start: big gaps, then 32nd or triplet stabs.
5. `rhythm.offbeat` - ties and dotted 8ths that push across the beat.

## Characteristics

| Id | Target | Evidence | Do this | Examples |
|----|--------|----------|---------|----------|
| `lock.guitar` | 0.75..1 | researched (number guessed) | Follow the guitar riff and tapped parts | riffs: verses |
| `lock.kick` | 0.6..0.9 | guessed | Low stabs land with the kick, above all in breakdowns | riffs: breakdowns |
| `register.low` | 0.39..0.57 | measured (Gore of Being, Crawl Backwards Out Of Heaven, Blue Reverie), share of time | live below E1; the lowest common note is G#0 to A0 | riffs: verse tapped run |
| `register.octaves` | 4..10 | researched (number guessed) | Jump from the open pedal to 1-2 octaves up and back | riffs: verse tapped run |
| `rhythm.offbeat` | 0.25..0.45 | researched (number guessed) | Ties over beats, dotted 8th + 16th | riffs: threes, tied pushes |
| `rhythm.triplets` | 0.05..0.2 | researched (number guessed) | 16th-triplet bursts; 8th triplets in bridges | riffs: sextuplet bursts |
| `rhythm.variation` | 0.6..1 | guessed | Verses keep changing; choruses repeat | riffs: chorus anchored |
| `rhythm.cross_bars` | 0.1..0.3 | researched (number guessed) | Occasional repeating 3-groups over 4/4 | riffs: threes |
| `rhythm.cross_grouping` | 3..3 | researched | Dotted-8th groups; fives are only a guess | riffs: threes |
| `rhythm.cross_beats` | 2..4 | guessed | Resolve within a bar | |
| `rhythm.feel` | - | researched | Straight 16ths | |
| `density.per_bar` | 6..10 | researched (number guessed) | Busy 16th verses, 8th choruses, sparse breakdowns | |
| `space.rests` | 0.35..0.65 | researched (number guessed) | Whole-beat and longer gaps in breakdowns | riffs: breakdowns |
| `dynamics.velocity_sd` | 8..15 | guessed | Hard and even; taps a little lighter | |
| `timing.ms` | - | unknown | | |
| `sections.lift` | 0.5..0.8 | researched (number guessed) | Chorus thins out from the verse | riffs: chorus |
| `sections.description` | - | researched | Verse: 16ths, hammer-ons, taps, slides. Chorus: repeated 8th motif, little technique. Breakdown: open string, rests, short fast stabs. Bridge: triplets | riffs |
| `role.parts` | - | researched | Glued to guitars and drums; groove carries under cleaner leads | |
| `synth.soft` | - | unknown | Tabs show separate synth tracks (intros); not attributed to Hesse | |
| `synth.heavy` | - | unknown | | |
| `synth.layered` | - | unknown | | |
| `length.short` | 0.45..0.75 | guessed | Tight stabs; ring in choruses and soft parts | |
| `slides.per_8_bars` | 0..2 | researched (number guessed) | Into position changes and drops; some songs have none | riffs: soft |
| `fills.per_8_bars` | 1..2 | guessed | At phrase ends | fills |
| `fills.length` | 1..2 | guessed | Short bursts or hammered runs | fills |
| `notes.root` | 0.4..0.7 | guessed (one note fills only 19-46% of the time, measured) | root pedal, with colour notes | |
| `technique.hand` | - | researched | Tabs disagree (finger vs pick); tapping and hammer-ons recur. No slap marked despite a "Slap Bass" patch name | |
| `technique.ghosts` | 0..0.3 | researched (number guessed) | Dead notes are rare | |
| `tone.sound` | - | researched | Audible in the mix; distorted in places ("Eidolon") | |
| `signature.moves` | - | researched | Tapped lines doubling guitar ("Gore of Being"); hammer-on runs over the open pedal | riffs: verse tapped run |
| `signature.avoid` | - | guessed | No slap-funk, walking lines or busy solo fills over the riff | |

## Sound (no note measure checks this)

Extended-range 5-string, modern clear-and-driven tone (guessed beyond "audible" and "distorted in places"). No gear source found.

## Sources

Community tabs, summarised by a fetch model, so technique counts are approximate:
- "Gore of Being" playthrough tab: https://www.songsterr.com/a/wsa/erra-gore-of-being-bass-playthrough-conor-hesse-bass-tab-s4366134
- "snow_blood" (first ~85%): https://www.songsterr.com/a/wsa/erra-snow_blood-bass-tab-s1237453
- "Scorpion Hymn": https://www.songsterr.com/a/wsa/erra-scorpion-hymn-bass-tab-s993590
- "cicada siren": https://www.songsterr.com/a/wsa/erra-cicada-siren-bass-tab-s4274603

Reviews and credits:
- https://www.rockdnamag.com/post/erra-drift-outlives-the-earth-tour-review-columbus-ohio
- https://www.bringthenoiseuk.com/202103/reviews/music-reviews/album-review-erra-erra
- https://en.wikipedia.org/wiki/Cure_(album)

