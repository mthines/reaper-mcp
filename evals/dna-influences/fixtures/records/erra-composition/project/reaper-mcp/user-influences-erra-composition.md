---
scope: "project::reaper-mcp"
key: "user::influences::erra/composition"
tags: ["influence","influence::erra/composition","layer::user"]
source_agent: "add-influence"
trigger: "manual"
created: "2026-12-30T14:25:58.213Z"
updated: "2026-12-30T14:25:58.213Z"
archived_at: null
origin_repo: null
origin_branch: null
origin_commit: null
origin_pr: null
expires_at: null
seen_count: 1
kind: "signal"
host: "mixing"
id: "3991214b-c2af-4f3d-9523-a638f8384ad9"
attributes: {}
content_type: null
supersedes: null
version: 1
---
# ERRA composition

**Lead part:** guitar riff; write it first, then kick and bass onto it, then the second guitar over it, then the rest of the kit, voice, synth (order inferred) · **Tempo:** 110..135 BPM · **Meters:** 4/4 · **Tuning:** 7-string, drop D# to drop F by song

Measured songs (user's recordings): Gore of Being (*silence outlives the earth*, 2026); Crawl Backwards Out Of Heaven, Blue Reverie, Slow Sour Bleed, Idle Wild (*CURE*, 2024). Section edges good to about 2 bars. "measured" below means these five songs.

## Signature moves

1. The guitar is layered: a second guitar, high and tapped or ambient, low in the mix, running in 8ths, 8th triplets or 16ths, on its own track under or over the riff - nearly always - every section - user, from listening; his words: "the ambient/high tapping guitars. They're low in the mix but always there it feels like". Gore of Being by ear: 0:18-0:25 palm-muted chugs combined with higher dissonant chords; 3:05-3:19 slow, ringing guitars with fast background tapping guitars
2. Guitar, bass and drums act as one riff: drums plain and simple on their own, fitted very tightly to guitar and bass - throughout, above all riff and heavy sections - user
3. The riff switches between palm-muted chugs, fast chugs, slides and quick picking (the user's example: Gore of Being) - riff sections - user (technique not measured)
4. Pedal breakdown: 90..100% of bass time on one note, 7..24 bars - usually in the second half - measured
5. Blocks of contrast: full band holds a steady level (bars vary about 1 dB, high confidence), then a part leaves for 4..9 bars, 8..12 dB quieter, and comes straight back, usually with no ramp - measured

## How the parts lock together

| Id | Target | Evidence | Do this | Heard in |
|----|--------|----------|---------|----------|
| `kick.on_chugs` | 0.8..1.0 | user (number guessed) | Kick takes its rhythm from the muted notes; no independent kick figure | riffs, breakdowns |
| `bass.follows` | 0.85..1.0 | user (number guessed) | Bass on the guitar's notes and rests; in sung parts it may move under them (see Harmony) | riffs, breakdowns |
| `stops.per_8_bars` | unknown | unknown | Full-band stop rate not measured. Parts dropping out is a different thing (move 4) | |
| `technique.changes` | 1..3 | user (mix of techniques); number guessed | Change between mute, fast chug, slide and picked run inside the riff | Gore of Being |
| `lead.part` | - | user (parts connected), guitar-led is researched (Metalverse, on the 2026 album) | Guitar riff leads | 2026 album |
| `accents.shared` | - | guessed | Kick, bass and guitar hit chug accents together; snare and cymbal hold the pulse | |
| `space.role` | - | researched (Cash, Guitar World, *CURE*) | When one layer is busy, simplify the others: plain drums under a busy riff, simpler riff and leads under a busy vocal; the second guitar keeps running | |

## How they write songs

| Habit | Target | How often | Where | Evidence |
|-------|--------|-----------|-------|----------|
| Form: example A (bars) | intro 4, band 6, verses 14 and 10, long vocal block 36, link 6, quiet break 8, pedal breakdown 8+8, synth break 4, sung chorus 17, synth outro 10 | one song | whole song | measured |
| Form: example B (bars) | intro 4, band 7, screamed verses 21, 6, 20, link 4, guitar-out break 8, sung chorus 14, breakdown 10, tail 7 | one song | whole song | measured |
| Form: openings | fade in, bars without bass or guitar, quiet sung intro, or ambient bars then build | varies | intro | measured |
| Form: endings | synth fade, quiet bars, fade out, or stop from full level | varies | outro | measured |
| Form: breakdown length and place | 7..24 bars, second half | usual | breakdown | measured |
| Harmony: key | E minor or D# minor; Blue Reverie centres on Bb (mode unclear) | four of five | whole song | measured |
| Harmony: tuning | 7-string, drop D# to drop F | by song | | measured (recordings; official tab book listing) |
| Harmony: tuning practice | home tuning G#, pitched down with a pedal | as of 2021 | | researched (Guitar World, Cash) |
| Harmony: pedal | one bass note 90..100% of the time | heavy breakdowns | breakdown | measured |
| Harmony: movement | 2..3 bass notes a bar around 1, 4, 5, b6, b7 | often | sung parts | measured |
| Harmony: chord qualities, dissonance | unknown (reviews mention dissonant chords, no detail) | | | unknown |
| Tempo and meter: range | 110..135 BPM, 4/4 | all five | | measured |
| Tempo and meter: feel | half-time; Idle Wild mixes it with a backbeat, its choruses put the snare on every beat | main in four of five | | measured |
| Tempo and meter: odd bars | none found | five songs | | measured. Older work differs: 7/8 guitar over 4/4 drums on Disarray (Ballew, Modern Drummer 2018). Don't use unless asked |
| Riffs: technique | chugs/palm mutes, fast chugs, slides, quick picking | core | riff sections | user |
| Riffs: right hand | rhythm and picking-hand work drive the riff | *CURE* | riffs | researched (Cash, Rock Sound) |
| Riffs: repetition | of 118 four-bar blocks about 15% repeat an earlier one, 42% keep its harmony or kick pattern, 42% new | whole song | | measured (low confidence) |
| Riffs: identity, how motifs return | unknown | | | not measured |
| Dynamics: full-band level | bars vary about 1 dB | high confidence | full sections | measured |
| Dynamics: section changes (of 59) | 22 keep level, 15 drop >=6 dB, 12 jump >=6 dB, 10 smaller changes | | boundaries | measured |
| Dynamics: builds | ramp before only 8 of 59 changes; cut straight across by default | rare | | measured |
| Dynamics: drop-outs | guitar, bass or drums leave 4..9 bars, usually 8..12 dB quieter, then straight back | recurring | breaks | measured |
| Texture: synth/ambient | loudest in intros, breaks, outros; mostly drops back in the heaviest parts | usual | | measured |
| Texture: Gore of Being | synth arpeggios over the riffs | that song | | researched (Metalverse) |
| Texture: second guitar | high tapped layer in 8ths, 8th triplets or 16ths, soft (user: "way faster, it often plays like 8th/16th or 8 triplet's below it") | nearly always | under or over the riff | user (his words; Gore of Being by ear); tapping used "for atmosphere" behind a whole song on Drift (Cash, Heavy Blog Is Heavy 2016), delayed leads and taps on CURE (Wall of Sound review) |
| Texture: layers | strings, electronics, ambient guitar lift melodic sections | | melodic parts | researched (Cash, Guitar World 2021) |
| Melody: voices | screamed verses, clean sung choruses (J.T. Cavey screams, Jesse Cash cleans) | typical | verse, chorus | researched (Metalverse; Wikipedia credits) |
| Melody: recurrence | clean lines recur 2..4 times a song | | clean parts | measured (low confidence) |
| Melody: phrase | 3..6 beats, spanning 1..5 semitones, falling or level more often than rising | | sung parts | measured (low confidence) |

## What they avoid

- Busy, independent drum parts that compete with the riff (user; fits Cash on simplifying other layers)
- Ramping into most section changes (measured)
- Synth up front in the heaviest parts, as a rule (measured)
- Odd bars in these five songs (measured; see older exception above)

## Sources

- https://www.heavyblogisheavy.com/2016/03/08/jesse-cash-of-erra-trent-hafdahlanthony-notarmaso-of-after-the-burial-and-lukas-magyar-of-veil-of-maya-the-heavy-blog-is-heavy-interview/
- https://www.wallofsoundau.com/reviews/erra-cure-album-review

- User's description and measurements of the five songs
- https://www.guitarworld.com/features/jesse-cash-erra-cure
- https://www.guitarworld.com/features/jesse-cash-on-erras-brutal-new-self-titled-album-we-kept-things-technical-while-making-it-easy-to-follow
- https://rocksound.tv/features/erra-cure-the-album-story
- https://www.moderndrummer.com/2018/08/on-the-beat-with-alex-ballew-of-erra-and-ghost-atlas-talks-new-album-and-gear/
- https://www.themetalverse.net/erra-silence-outlives-the-earth-review/
- https://geargods.net/playthrough/erra-streams-new-gore-of-being-playthrough/
- https://en.wikipedia.org/wiki/Cure_(album) (Cash played the studio bass on CURE)
- https://en.wikipedia.org/wiki/Silence_Outlives_the_Earth (Ballew drums, Hesse bass)

