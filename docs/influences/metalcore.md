<!-- reaper-mcp plugin contribution. Each record below becomes a built-in LoreKit record once the maintainer publishes it. -->

<!-- lorekit-record
key: influences::metalcore/composition
tags: ["influence","influence::metalcore/composition"]
-->
# Metalcore composition

Inspired by bands like ERRA.

**Lead part:** guitar riff; write it first, then kick and bass onto it, then the second guitar over it, then the rest of the kit, voice, synth (order inferred) · **Tempo:** 110..135 BPM · **Meters:** 4/4 · **Tuning:** 7-string, drop D# to drop F by song

"measured" below means five recordings by the inspired-by bands. Section edges good to about 2 bars.

## Signature moves

1. The guitar is layered: a second guitar, high and tapped or ambient, low in the mix, running in 8ths, 8th triplets or 16ths, on its own track under or over the riff - nearly always - every section - user, by ear: palm-muted chugs combined with higher dissonant chords, and slow ringing guitars with fast tapping guitars behind them
2. Guitar, bass and drums act as one riff: drums plain and simple on their own, fitted very tightly to guitar and bass - throughout, above all riff and heavy sections - user
3. A new riff is introduced by one guitar, nearly alone, heavily high- and low-passed; then the filter comes off and the full band enters on the same riff - often - where a new riff arrives - user
4. The double-tracked heavy guitars play only left, then only right, in quick turns as an effect - where it fits - phrase ends, stutters, before a drop - user
5. The riff switches between palm-muted chugs, fast chugs, slides and quick picking - riff sections - user (technique not measured)
6. Pedal breakdown: 90..100% of bass time on one note, 7..24 bars - usually in the second half - measured
7. Blocks of contrast: full band holds a steady level (bars vary about 1 dB, high confidence), then a part leaves for 4..9 bars, 8..12 dB quieter, and comes straight back, usually with no ramp - measured

## How the parts lock together

| Id | Target | Evidence | Do this | Heard in |
|----|--------|----------|---------|----------|
| `kick.on_chugs` | 0.8..1.0 | user (number guessed) | Kick takes its rhythm from the muted notes; no independent kick figure | riffs, breakdowns |
| `bass.follows` | 0.85..1.0 | user (number guessed) | Bass on the guitar's notes and rests; in sung parts it may move under them (see Harmony) | riffs, breakdowns |
| `stops.per_8_bars` | unknown | unknown | Full-band stop rate not measured. Parts dropping out is a different thing (move 4) | |
| `technique.changes` | 1..3 | user (mix of techniques); number guessed | Change between mute, fast chug, slide and picked run inside the riff | riffs |
| `lead.part` | - | user (parts connected), guitar-led is researched (reviews) | Guitar riff leads | recent work |
| `accents.shared` | - | guessed | Kick, bass and guitar hit chug accents together; snare and cymbal hold the pulse | |
| `space.role` | - | researched | When one layer is busy, simplify the others: plain drums under a busy riff, simpler riff and leads under a busy vocal; the second guitar keeps running | |

## How they write songs

| Habit | Target | How often | Where | Evidence |
|-------|--------|-----------|-------|----------|
| Form: example A (bars) | intro 4, band 6, verses 14 and 10, long vocal block 36, link 6, quiet break 8, pedal breakdown 8+8, synth break 4, sung chorus 17, synth outro 10 | one song | whole song | measured |
| Form: example B (bars) | intro 4, band 7, screamed verses 21, 6, 20, link 4, guitar-out break 8, sung chorus 14, breakdown 10, tail 7 | one song | whole song | measured |
| Form: openings | fade in, bars without bass or guitar, quiet sung intro, or ambient bars then build | varies | intro | measured |
| Form: endings | synth fade, quiet bars, fade out, or stop from full level | varies | outro | measured |
| Form: breakdown length and place | 7..24 bars, second half | usual | breakdown | measured |
| Harmony: key | E minor or D# minor; one song centres on Bb (mode unclear) | four of five | whole song | measured |
| Harmony: tuning | 7-string, drop D# to drop F | by song | | measured (recordings; official tab book listing) |
| Harmony: tuning practice | home tuning G#, pitched down with a pedal | one player's habit | | researched |
| Harmony: pedal | one bass note 90..100% of the time | heavy breakdowns | breakdown | measured |
| Harmony: movement | 2..3 bass notes a bar around 1, 4, 5, b6, b7 | often | sung parts | measured |
| Harmony: chord qualities, dissonance | unknown (reviews mention dissonant chords, no detail) | | | unknown |
| Tempo and meter: range | 110..135 BPM, 4/4 | all five | | measured |
| Tempo and meter: feel | half-time; one song mixes it with a backbeat, its choruses put the snare on every beat | main in four of five | | measured |
| Tempo and meter: odd bars | none found | five songs | | measured. Older work differs: 7/8 guitar over 4/4 drums. Don't use unless asked |
| Riffs: technique | chugs/palm mutes, fast chugs, slides, quick picking | core | riff sections | user |
| Riffs: right hand | rhythm and picking-hand work drive the riff | recent work | riffs | researched |
| Riffs: repetition | of 118 four-bar blocks about 15% repeat an earlier one, 42% keep its harmony or kick pattern, 42% new | whole song | | measured (low confidence) |
| Riffs: identity, how motifs return | unknown | | | not measured |
| Dynamics: full-band level | bars vary about 1 dB | high confidence | full sections | measured |
| Dynamics: section changes (of 59) | 22 keep level, 15 drop >=6 dB, 12 jump >=6 dB, 10 smaller changes | | boundaries | measured |
| Dynamics: builds | ramp before only 8 of 59 changes; cut straight across by default | rare | | measured |
| Dynamics: drop-outs | guitar, bass or drums leave 4..9 bars, usually 8..12 dB quieter, then straight back | recurring | breaks | measured |
| Texture: synth/ambient | loudest in intros, breaks, outros; mostly drops back in the heaviest parts | usual | | measured |
| Texture: arpeggios | synth arpeggios over the riffs | some songs | | researched |
| Texture: second guitar | high tapped layer in 8ths, 8th triplets or 16ths, soft | nearly always | under or over the riff | user, by ear; tapping used "for atmosphere" behind a whole song, delayed leads and taps (researched) |
| Texture: layers | strings, electronics, ambient guitar lift melodic sections | | melodic parts | researched |
| Melody: voices | screamed verses, clean sung choruses  | typical | verse, chorus | researched |
| Melody: recurrence | clean lines recur 2..4 times a song | | clean parts | measured (low confidence) |
| Melody: phrase | 3..6 beats, spanning 1..5 semitones, falling or level more often than rising | | sung parts | measured (low confidence) |

## What they avoid

- Keeping time on the ride: it sounds more like hard rock (user). Time is kept on the hats and crashes; the ride is for fills and similar moments
- Busy, independent drum parts that compete with the riff (user; fits interviews on simplifying other layers)
- Ramping into most section changes (measured)
- Synth up front in the heaviest parts, as a rule (measured)
- Odd bars in these five songs (measured; see older exception above)

## Sources

Interviews, reviews, community tabs and measurements of recordings by the inspired-by bands (2026), and listening notes.

## Section styles

Two ways to play a verse that is not heavy. Use one when the user asks for a quiet, soft or ambient verse.
They share chords and figures, so the second can follow the first. Read the patterns of the same name in the
guitar `/chords`, `/leads`, `/riffs`, bass `/riffs` and drums `/grooves` records.

### soft ambient verse

- Clean guitar (clean amp, long reverb and delay): slow ringing add9 chords, about one a bar.
- High guitar (clean, delayed, low in the mix): tapped figures, running in 16ths or triplets.
- Synth pad (its own track): the same chords, slow and wide, held a bar or two, soft, under everything. It is a large part of the sound: a soft verse without it is too dry.
- Heavy guitar: silent.
- Bass: held notes, 2..3 a bar, following the roots.
- Drums: soft and sparse, kick on 1 and 2, snare on 3, quiet hats on the beats only. No crashes, no china.
- Space: very long reverb and delay on the guitars and pad; let notes hang.
- Evidence: soft verses of one song (measured): kick on 1 and 2, snare on 3, drums about 7 dB under the loud parts, bass 2.5..3 notes a bar. Clean tones there (review). Tapping used "for atmosphere" (researched). Slow ringing guitars with fast tapping behind (user, in a sung chorus). No guitar note is measured. A first take without enough ambience was not enough (user). Synth and ambient layers are loudest in intros, breaks and outros (measured); "strings, electronics, and ambient guitar sounds" elevate sections (researched).

### ambient verse with heavy chugs

- Clean guitar, high guitar and synth pad: play on as in the soft verse, same chords and figures.
- Heavy guitar (high gain): low palm-muted chugs on each chord's root, syncopated, with a few picked notes and slides between them, and gaps so the clean layers are heard.
- Bass: with the chugs.
- Drums: kick on the chugs, snare on 3, open hats with a crash on the downbeat. Louder than the soft verse.
- Evidence: user: a quiet ambient verse with heavy guitar chugs over it, to complement the soft one. No measured section was found to have it.

### filtered riff intro

How a new riff often arrives. Use it when a passage brings in a new heavy riff.

- About 4 bars (guessed length): one guitar plays the coming riff, on its own or nearly so (at most a soft ambient tail). No bass, no drums beyond a lead-in on the last beat.
- That guitar is filtered hard, so it sounds small and contained: ReaEQ on its track with a high-pass around 400 Hz and a low-pass around 3 kHz (guessed numbers).
- On the next downbeat the filter is off and drums, bass and both guitars hit together on the same riff. Keep the filtered guitar on its own track, or automate the EQ's bypass, so the full riff is unfiltered.
- No ramp or fade before it: the jump is the point.
- Evidence: user, by ear. Not measured.

### left-right heavy guitars

A quick effect on the rhythm pair. Use it where it fits, not all the time.

- The heavy guitars are double-tracked: one track hard left, one hard right, normally with the same notes.
- For a short burst only the left plays, then only the right, swapping quickly (each beat, 8th or 16th), then both together again. Write it in the notes: during the burst each note goes to one track only, taking turns.
- Where: a phrase end, a stutter or fill of chugs, the last beat before a drop, inside a breakdown. About once in 4..8 bars (guessed).
- Kick and bass carry on as one, so only the guitars move.
- Evidence: user, by ear Not measured.

<!-- lorekit-record
key: influences::metalcore/drums
tags: ["influence","influence::metalcore/drums"]
-->
# Metalcore drums

Inspired by bands like ERRA.

**Typical tempo:** 110-135 (measured) · **Meters:** mostly 4/4; 7/8 riffs under 4/4 drums; brief 6/8

**Records:** `grooves` (7) · `fills` (10) · `polyrhythms` (4) · `cymbals` (4)

## Identifies them most

1. `kick.riff` - lock the kick to the guitar chugs, note for note, dense double kick in heavy parts
2. `rhythm.cross_bars` - steady 4/4 hands (backbeat or half-time) while the kick follows a figure that crosses the bar (dotted 8ths, 7/8 riff)
3. `snare.ghosts` - quiet/atmospheric parts: ghost notes, shifting into pseudo-blast
4. `kick.per_bar` - busy double-kick sections dense and syncopated (7-10 kicks a bar), open sections sparse (3.5-5) (measured)
5. `fills.per_8_bars` - plain snare and toms: rare fills of about a beat (measured); the weight is in the kick

## Characteristics

| Id | Target | Evidence | Do this | Examples |
|----|--------|----------|---------|----------|
| `rhythm.triplets` | 0..0.1 | measured (kick only) | about 8-12% of kicks in two songs: 16th-triplet runs of three before a snare | fills: sextuplet roll |
| `rhythm.variation` | 0.6..1 | researched (number guessed) | change kick with each riff change | grooves |
| `rhythm.cross_bars` | 0.15..0.5 | researched (number guessed) | a few crossing phrases per section, not all the time | polyrhythms |
| `rhythm.cross_grouping` | 3..6 | researched (number guessed) | dotted-8th (3) figure; 6 and 14 also | polyrhythms |
| `rhythm.feel` | - | researched | straight; double-time and two-step switches, half-time breakdowns (half-time guessed) | grooves |
| `timing.ms` | - | unknown | | |
| `sections.description` | - | researched (partly guessed) | atmosphere: ghosts, near-blast; verse: riff-locked; chorus: open; breakdown: china, half-time; fast build before chorus | grooves |
| `role.parts` | - | researched | anchors technical guitars; plays 4/4 to make odd riffs readable; blends in under clean vocals, stands out at transitions | polyrhythms: 7/8 |
| `signature.moves` | - | researched | 4/4 over a 7/8 riff; offset guitar/kit polyrhythm; a very tight, syncopated low kick (a reviewer's comparison) | polyrhythms, grooves: herta |
| `groove.halftime` | 0.33..0.77 | measured | snare on 3 is the norm | grooves: breakdown |
| `groove.backbeat` | 0.06..0.33 | measured | snare on 2 and 4 in a few bars only | grooves: chorus |
| `kick.per_bar` | 4.5..8.5 | measured | per section, not per song: busy double-kick sections 7-10 a bar, open, chorus and clean sections 3.5-5; a heavy half-time breakdown can be sparse too (4.6 in one of them) | grooves |
| `kick.offbeat` | 0.27..0.5 | measured | heavy sections 35-65% off the 8th grid, open sections 0-30% | polyrhythms |
| `kick.bursts` | 1.5..7 | measured | runs of 3+ 16ths, mostly in heavy sections; longest 6-14 16ths | grooves: herta, breakdown |
| `kick.riff` | - | researched | unison with chugs; drop to sparse under cleans | grooves: riff-locked |
| `snare.ghosts` | 1..4 | researched (number guessed) | heavy in atmospheric parts (3-4), few elsewhere, none in breakdowns | grooves: atmospheric |
| `snare.timing_ms` | - | unknown | | |
| `fills.per_8_bars` | 0.25..1 | measured, low to medium confidence; kick-led fills not counted | snare or tom fills are rare | fills |
| `fills.length` | 0.75..1.5 | measured, low to medium confidence | about one beat | fills |
| `fills.speed` | 4..4.6 | measured | 16ths | fills |
| `fills.phrase_end` | 0.75..1 | researched (number guessed) | time them to the riff and section change | |
| `fills.toms` | 0.5..0.8 | researched (number guessed) | big tom fills (a course description) | fills: tom run |
| `rhythm.cross_limb` | - | researched (partly guessed) | kick carries the figure; hands hold quarter/8th pulse and backbeat | polyrhythms |
| `signature.avoid` | - | user | Don't keep time on the ride: it sounds more like hard rock. Keep time on the hats and crashes; the ride is for fills and similar moments | grooves |
| `meter.odd` | - | researched | 7/8 riffs played over in 4/4; alternating meters; brief 6/8 | polyrhythms |

## Sound (no note measure checks this)

No live triggers. 22" kick, one rack tom and two floor toms (14", 16"), brass or maple snare, 14" hats, 18"/20" crashes, 22" ride, a trash china and a 19" china.

## Sources

Interviews, reviews, community tabs and measurements of recordings by the inspired-by bands (2026), and listening notes.

<!-- lorekit-record
key: influences::metalcore/drums/fills
tags: ["influence","influence::metalcore/drums","origin::original"]
-->
## Tom run · tom run, 2 beats, 16ths, verse to chorus
```drum-grid
meter: 4/4
step: 1/16
velocity: X=114-126 x=98-112 g=26-40
hat_closed | x.x. x.x. .... .... | .... .... .... .... |
crash      | .... .... .... .... | X... .... .... .... |
snare      | .... X... XX.. .... | .... .... .... .... |
tom_high   | .... .... ..xx .... | .... .... .... .... |
tom_mid    | .... .... .... xx.. | .... .... .... .... |
tom_floor  | .... .... .... ..XX | .... .... .... .... |
kick       | x... ..x. .... .... | x... .... .... .... |
```

## Linear turn · linear, 2 beats, 16ths, into breakdown
```drum-grid
meter: 4/4
step: 1/16
velocity: X=114-126 x=98-112 g=26-40
hat_closed | x.x. x.x. .... .... | .... .... .... .... |
china      | .... .... .... .... | X... .... .... .... |
snare      | .... X... Xg.. g.X. | .... .... .... .... |
tom_high   | .... .... .... .x.. | .... .... .... .... |
tom_floor  | .... .... ...x .... | .... .... .... .... |
kick       | x... ..x. ..x. x..x | x... .... .... .... |
```

## Sextuplet roll · tom run, 1 beat, 16th triplets, end of 4 bars
```drum-grid
meter: 4/4
step: 1/16t
velocity: X=114-126 x=98-112 g=26-40
hat_closed | x..x.. x..x.. x..x.. ...... | ...... ...... ...... ...... |
crash      | ...... ...... ...... ...... | X..... ...... ...... ...... |
snare      | ...... X..... ...... XX.... | ...... ...... ...... ...... |
tom_high   | ...... ...... ...... ..xx.. | ...... ...... ...... ...... |
tom_floor  | ...... ...... ...... ....XX | ...... ...... ...... ...... |
kick       | x..... ...x.. x..... ...... | x..... ...... ...... ...... |
```

## 32nd snare burst · snare burst, 1 beat, 32nds, into chorus
```drum-grid
meter: 4/4
step: 1/32
velocity: X=114-126 x=96-110 g=28-44
hat_closed | x...x... x...x... x...x... ........ | ........ ........ ........ ........ |
crash      | ........ ........ ........ ........ | X....... ........ ........ ........ |
snare      | ........ X....... ........ ggxxxxXX | ........ ........ ........ ........ |
kick       | x....... ....x... x.x..... ........ | x....... ........ ........ ........ |
```

## Kick and hands · kick-and-hands, 2 beats, 16th triplets, into breakdown
```drum-grid
meter: 4/4
step: 1/16t
velocity: X=114-126 x=98-112 g=26-40
hat_closed | x..x.. x..x.. ...... ...... | ...... ...... ...... ...... |
china      | ...... ...... ...... ...... | X..... ...... ...... ...... |
snare      | ...... X..... Xx.... ...... | ...... ...... ...... ...... |
tom_mid    | ...... ...... ...... xx.... | ...... ...... ...... ...... |
tom_floor  | ...... ...... ...... ...XX. | ...... ...... ...... ...... |
kick       | x..... ...x.. ..xx.. ..xx.x | x..... ...... ...... ...... |
```

## Cymbal stabs · cymbal accents, 2 beats, 16ths, on a riff hit
```drum-grid
meter: 4/4
step: 1/16
velocity: X=116-127 x=100-114 g=26-40
hat_closed | x.x. x.x. .... .... | .... .... .... .... |
crash      | .... .... .... .... | X... .... .... .... |
china      | .... .... X... ..X. | .... .... .... .... |
splash     | .... .... ...X .... | .... .... .... .... |
snare      | .... X... .xx. XX.. | .... .... .... .... |
kick       | x... ..x. X..X ..X. | x... .... .... .... |
```

## Full-bar build · snare to toms, 4 beats, 16ths, into final chorus
```drum-grid
meter: 4/4
step: 1/16
velocity: X=116-126 x=92-112 g=30-44
crash     | .... .... .... .... | X... .... .... .... |
snare     | g.gx x.xx XX.. .... | .... .... .... .... |
tom_high  | .... .... ..xx .... | .... .... .... .... |
tom_mid   | .... .... .... xx.. | .... .... .... .... |
tom_floor | .... .... .... ..XX | .... .... .... .... |
kick      | x... x... x... x... | x... .... .... .... |
```

## Turnaround · snare and floor tom, 1 beat, 16ths, mid-phrase in verse
```drum-grid
meter: 4/4
step: 1/16
velocity: X=114-124 x=98-110 g=26-40
hat_closed | x.x. x.x. x.x. .... | x.x. x.x. x.x. x.x. |
snare      | .... X... .... Xx.. | .... X... .... X... |
tom_floor  | .... .... .... ..XX | .... .... .... .... |
kick       | x... ..x. x.x. .... | x... ..x. x.x. .... |
```

## Flam toms · flams, 2 beats, spaced, into breakdown
```drum-grid
meter: 4/4
step: 1/16
velocity: X=118-127 x=108-120
china     | .... .... .... .... | X... .... .... .... |
snare     | .... X... f..f .... | .... .... .... .... |
tom_floor | .... .... .... f.ff | .... .... .... .... |
kick      | x..x .... .xx. .x.. | x... .... .... .... |
```

## Herta linear · kick-and-hands, 2 beats, 32nds, end of 8 bars
```drum-grid
meter: 4/4
step: 1/32
velocity: X=114-126 x=98-112 g=28-44
hat_closed | x...x... x...x... ........ ........ | ........ ........ ........ ........ |
crash      | ........ ........ ........ ........ | X....... ........ ........ ........ |
snare      | ........ X....... xx...... ........ | ........ ........ ........ ........ |
tom_mid    | ........ ........ ........ xx...... | ........ ........ ........ ........ |
tom_floor  | ........ ........ ........ ........ | ........ ........ ........ ........ |
kick       | x....... ....x... ..x.x... ..x.x.x. | x....... ........ ........ ........ |
```

<!-- lorekit-record
key: influences::metalcore/drums/cymbals
tags: ["influence","influence::metalcore/drums","origin::original"]
-->
## Crash pushes · chorus
```drum-grid
meter: 4/4
step: 1/16
velocity: X=116-126 x=98-112
crash    | X... .... .... ..X. | .... .... .... .... |
crash_2  | .... .... .... .... | .... .... X... .... |
hat_open | .... x... x... x... | x... x... .... x... |
snare    | .... X... .... X... | .... X... .... X... |
kick     | x... ..x. x... ..x. | ..x. ..x. x... ..x. |
```

## China and trash china · breakdown (splash lane = 12" trash china)
```drum-grid
meter: 4/4
step: 1/16
velocity: X=118-127 x=104-116
china  | X... X... X... X... | X... X... X... .... |
splash | .... ..x. .... .... | .... ..x. .... ..X. |
snare  | .... .... X... .... | .... .... X... .... |
kick   | x..x ..x. .... .x.x | x..x ..x. .... x.x. |
```

## Hat accents and bark · verse
```drum-grid
meter: 4/4
step: 1/16
velocity: X=100-114 x=90-106 g=26-40
velocity.hat_closed: X=92-104 x=54-68
hat_closed | X.xx X.x. X.xx X... | X.xx X.x. X.xx X.x. |
hat_open   | .... .... .... ..x. | .... .... .... .... |
snare      | .... X..g .g.. X... | .... X..g .g.. X..g |
kick       | x.x. .... ..xx ..x. | x.x. ..x. ..x. .... |
```

## Hat to crash lift · verse into pre-chorus
```drum-grid
meter: 4/4
step: 1/16
velocity: X=108-120 x=88-102 g=24-38
hat_closed | x.x. x.x. x.x. x.x. | .... .... .... .... |
hat_open   | .... .... .... .... | ..x. X.x. ..x. X.x. |
crash      | .... .... .... .... | X... .... X... .... |
snare     | .g.. X..g .g.. X... | .... X..g .... X... |
kick      | x... ..x. x... .... | x.x. ..x. x.x. ..x. |
```

<!-- lorekit-record
key: influences::metalcore/drums/grooves
tags: ["influence","influence::metalcore/drums","origin::original"]
-->
## Riff-locked · verse, straight
Kick shadows the chugs.
```drum-grid
meter: 4/4
step: 1/16
velocity: X=114-124 x=96-110 g=24-38
velocity.hat_closed: X=92-104 x=58-72
hat_closed | X.x. X.x. X.x. X.x. | X.x. X.x. X.x. X.x. |
snare      | .... X..g .g.. X... | .... X..g .g.. X..g |
kick       | x.xx ..x. ..x. ..x. | x.xx ..x. ..xx .x.. |
```

## Atmospheric ghosted · soft section, straight
```drum-grid
meter: 4/4
step: 1/16
velocity: X=108-118 x=86-100 g=22-36
hat_closed | x.x. x.x. x.x. x.x. | x.x. x.x. x.x. x.x. |
snare | .g.g X.g. .g.g X..g | .g.g X.g. gg.g X.gg |
kick  | x... ..x. ..x. .... | x... ..x. .x.. .... |
```

## Open chorus · chorus, backbeat
```drum-grid
meter: 4/4
step: 1/16
velocity: X=116-126 x=98-112 g=26-40
crash    | X... .... .... .... | .... .... .... .... |
hat_open | .... x... x... x... | x... x... x... x... |
snare    | .... X... .... X... | .... X... .... X..g |
kick     | x... ..x. x.x. ...x | x.x. ..x. x... ..xx |
```

## Crash half-time · chorus, half-time
```drum-grid
meter: 4/4
step: 1/16
velocity: X=116-126 x=96-110 g=26-40
crash     | X... x... X... x... | X... x... X... x... |
snare     | .... .... X... .... | .... .... X... ..g. |
kick      | x.x. ..x. ...x ..x. | x.x. ..x. ...x xx.. |
```

## China breakdown · heavy section, half-time
```drum-grid
meter: 4/4
step: 1/16
velocity: X=118-127 x=106-118
china | X... X... X... X... | X... X... X... X... |
snare | .... .... X... .... | .... .... X... .... |
kick  | x..x ..xx .... x.x. | x..x ..xx .xx. xxxx |
```

## Pseudo blast · heavy section out of an atmospheric one
```drum-grid
meter: 4/4
step: 1/16
velocity: X=108-120 x=96-110 g=28-40
hat_open | x.x. x.x. x.x. x.x. | x.x. x.x. x.x. x.x. |
snare | ..X. ..X. ..X. ..X. | ..X. ..X. ..X. .gXg |
kick  | x... x... x... x... | x... x... x... x... |
```

## Herta kick · heavy section, half-time
```drum-grid
meter: 4/4
step: 1/16
velocity: X=116-126 x=100-112
china | X... x... X... x... | X... x... X... x... |
snare | .... .... X... .... | .... .... X... .... |
kick  | rxx. rxx. rxx. rxx. | rxx. rxx. rxxr xxxx |
```

## soft ambient verse · sparse half-time
Quiet and simple: no crashes, no china.
```drum-grid
meter: 4/4
step: 1/16
velocity: X=76-88 x=50-66 g=18-28
hat_closed | x...x...x...x... | x...x...x...x... | x...x...x...x... | x...x...x...x... |
snare      | ........X....... | ........X......g | ........X....... | ........X......g |
kick       | x...x........... | x...x........... | x...x........... | x...x........... |
```

## ambient verse with heavy chugs · kick on the chugs
Louder than the soft verse; snare stays on 3.
```drum-grid
meter: 4/4
step: 1/16
velocity: X=112-124 x=88-104 g=26-38
crash      | X............... | X............... | X............... | X............... |
hat_open   | ..x.x.x.x.x.x.x. | ..x.x.x.x.x.x.x. | ..x.x.x.x.x.x.x. | ..x.x.x.x.x.x.x. |
snare      | ........X....... | ........X....... | ........X....... | ........X....... |
kick       | x..xx...x.x...xx | x..xx.....xx..x. | x..xx...x.x...xx | x..xx.....xxxxxx |
```

<!-- lorekit-record
key: influences::metalcore/drums/polyrhythms
tags: ["influence","influence::metalcore/drums","origin::original"]
-->
## Dotted-8th kick · grouping 3, kick, 3 bars + release
Over a half-time verse or breakdown.
```drum-grid
meter: 4/4
step: 1/16
velocity: X=116-127 x=102-116
china | X... X... X... X... | X... X... X... X... | X... X... X... X... | X... X... X... X... |
snare | .... .... X... .... | .... .... X... .... | .... .... X... .... | .... .... X... .... |
kick  | x..x ..x. .x.. x..x | ..x. .x.. x..x ..x. | .x.. x..x ..x. .x.. | x.x. ..x. xxxx xxxx |
```

## 7/8 riff under 4/4 hands · grouping 14, kick, 7 bars
Kick plays the riff; hands stay readable. Resolves on bar 8.
```drum-grid
meter: 4/4
step: 1/16
velocity: X=112-124 x=92-108
velocity.hat_closed: x=62-78
hat_closed | x.x. x.x. x.x. x.x. | x.x. x.x. x.x. x.x. | x.x. x.x. x.x. x.x. | x.x. x.x. x.x. x.x. | x.x. x.x. x.x. x.x. | x.x. x.x. x.x. x.x. | x.x. x.x. x.x. x.x. |
snare      | .... X... .... X... | .... X... .... X... | .... X... .... X... | .... X... .... X... | .... X... .... X... | .... X... .... X... | .... X... .... X... |
kick       | x..x ..x. x..x ..x. | .x.. x.x. .x.. x..x | ..x. x..x ..x. .x.. | x.x. .x.. x..x ..x. | x..x ..x. .x.. x.x. | .x.. x..x ..x. x..x | ..x. .x.. x.x. .x.. |
```

## Six-16th figure · grouping 6, kick with china on each group, 3 bars
```drum-grid
meter: 4/4
step: 1/16
velocity: X=116-127 x=102-116
china | X... ..X. .... X... | ..X. .... X... ..X. | .... X... ..X. .... |
snare | .... .... X... .... | .... .... X... .... | .... .... X... .... |
kick  | xx.x ..xx .x.. xx.x | ..xx .x.. xx.x ..xx | .x.. xx.x ..xx .x.. |
```

## 6/8 turn and return · meter change, 2 bars of 6/8 then 4/4
Final breakdown.
```drum-grid
meter: 6/8
step: 1/16
velocity: X=116-127 x=102-116
china | X... ..X. .... | X... ..X. .... |
snare | .... ..X. .... | .... ..X. .... |
kick  | x..x .... x.x. | x..x .... xxxx |
```
```drum-grid
meter: 4/4
step: 1/16
velocity: X=116-127 x=102-116
china | X... X... X... X... |
snare | .... .... X... .... |
kick  | x..x ..x. .x.. xx.. |
```

<!-- lorekit-record
key: influences::metalcore/guitar
tags: ["influence","influence::metalcore/guitar"]
-->
# Metalcore guitar

Inspired by bands like ERRA.

**Typical tempo:** ~134 in one song; wider range unknown · **Meters:** mostly 4/4, some riffs in 5 or 7 over 4/4 drums

**Records:** `riffs` (6) · `leads` (3) · `chords` (2) · `fills` (4) · band record: `metalcore/composition`
**Tuning:** seven-string drop D# (D#1 A#1 D#2 G#2 C#3 F3 A#3), `strings: [27,34,39,44,49,53,58]`; drop D# to drop F by song. Researched: an official tab book listing.

## Identifies them most

1. `layer.second_guitar` - the guitar is layered: a second guitar, high and tapped or ambient, low in the mix, moving in 8ths, 8th triplets or 16ths, nearly always there under or over the riff, as its own part on its own track (user)
2. `riff.shapes` - mix within one riff: palm-muted chugs, fast chug bursts, slides and quick picking (user)
3. `role.parts` - the riff is the composition; bass and drums lock tightly to it (user)
4. `riff.palm_mutes` - low muted root is the backbone; slide and picked notes cut out of it (user)
5. `articulation.slides` - slide stabs off the chug, often to b2, 5 or the octave (user; degrees guessed)

## Characteristics

| Id | Target | Evidence | Do this | Examples |
|----|--------|----------|---------|----------|
| `layer.second_guitar` | 0.8..1.0 | user (number guessed) | High up the neck (past the 12th fret), tapped figures and arpeggios, soft. It runs under riffs, choruses and slow parts alike; the ambience is its tone and low level, not long notes. By ear: palm-muted chugs combined with higher dissonant chords, and slow ringing guitars with fast tapping behind (user). Tapping "for atmosphere", delayed leads and taps (researched) | leads: second guitar |
| `layer.speed` | 2..4 | user | Notes per beat: 8ths (2), 8th triplets (3) or 16ths (4). Held notes only to end a phrase | leads: second guitar |
| `riff.shapes` | - | user | Chugs/palm mutes, fast chugs, slides and quick picking in the same riff; change technique inside the bar. By ear (user): a main riff combines picking, palm mutes, tapping and slides and is very rhythmical; a heavy breakdown is mostly picking with a few palm mutes and slides. Never write a riff as one technique or a breakdown as pure chugs | riffs |
| `riff.palm_mutes` | - | user | Mute the low chugs; leave slides and picked answers open | riffs |
| `register.low` | - | researched | Drop D# to drop F by song for the low riffs. Riffs and leads also go high, past the 12th fret | riffs, leads |
| `articulation.slides` | - | user | Slide stabs in riffs; slides that sound like bends (researched) | riffs, fills |
| `articulation.bends` | - | researched | Cantrell-like bends where the bend amount matters; no number. Note grids can't write bends | |
| `articulation.legato` | - | researched | Mostly in tapped parts | leads: tapping |
| `tone.sound` | - | researched | Seven-strings, DiMarzio D Activator, Quad Cortex, tight high gain | |
| `rhythm.cross_bars` | 0..0.3 | researched (number guessed) | A dotted figure locked with the kick; a riff returning in 5/4 then 7/4 over 4/4 drums | riffs: three-16th, five |
| `rhythm.cross_grouping` | 3..5 | researched (number guessed) | 3 = dotted 8th | riffs: three-16th |
| `dynamics.velocity_sd` | - | unknown | | |
| `timing.ms` | -3..3 | user (number guessed) | Very tight | |
| `sections.lift` | - | unknown | | |
| `sections.description` | - | researched (partly guessed) | Harsh verse: chugs and techy leads; counter-rhythm before the breakdown; chorus: open chords and melody; calm floating outro | |
| `signature.moves` | - | researched | Guitar and vocal counterpoint into the chorus; same riff tried in different neck positions | |

## Sound (no note measure checks this)

Tight, modern high gain on seven-strings. Palm mute vs open contrast carries the riff. When one layer is busy, simplify the others.

## Sources

Interviews, reviews, community tabs and measurements of recordings by the inspired-by bands (2026), and listening notes.

<!-- lorekit-record
key: influences::metalcore/guitar/fills
tags: ["influence","influence::metalcore/guitar","origin::original"]
-->
Original embellishments, one bar each. instrument guitar, strings [27,34,39,44,49,53,58], low 27.

## slide-up · into the next riff
End of a verse phrase.
```note-grid
meter: 4/4
step: 1/16
chords: D#m
guitar | 1X:mute 1:mute . 1:mute 1:mute . 1:mute 1:mute 4 - 5:slide - b7:slide - 1':slide - |
```

## chug burst · turnaround
Before a heavy section.
```note-grid
meter: 4/4
step: 1/32
chords: D#m
guitar | 1X:mute . . . . . 1:mute . . . . . 5X:slide - - - 1X:mute 1:mute 1:mute 1:mute 1:mute 1:mute 1:mute 1:mute 1X:mute 1:mute 1:mute 1:mute 1:mute 1:mute 1:mute 1:mute |
```

## picked run · down to the root
```note-grid
meter: 4/4
step: 1/16
chords: D#m
guitar | 1X:mute 1:mute . 1:mute 1:mute . 1:mute . 1' b7 5 b6 5 4 b3 b2 |
```

## harmonic · squeal before the downbeat
```note-grid
meter: 4/4
step: 1/16
chords: D#m
guitar | 1X:mute . . 1:mute 1:mute . . 1:mute 1X:mute . . . b5X:harmonic - - - |
```

<!-- lorekit-record
key: influences::metalcore/guitar/leads
tags: ["influence","influence::metalcore/guitar","origin::original"]
-->
Original leads. instrument guitar, strings [27,34,39,44,49,53,58], low 27, high 88.

## second guitar · tapped atmosphere
The layer under a riff or verse: a small tapped figure that keeps going, soft.
```note-grid
meter: 4/4
step: 1/16
chords: D#m B
velocity: x=58-74
guitar | 1'':tap 5'':hammer 2''':tap 1'':hammer 5'':tap b3''':hammer 1'':tap 5'':hammer 2''':tap 1'':hammer 5'':tap b3''':hammer 1'':tap 5'':hammer 2''':tap 5'':hammer | 1'':tap 5'':hammer 2''':tap 1'':hammer 5'':tap 3''':hammer 1'':tap 5'':hammer 2''':tap 1'':hammer 5'':tap 3''':hammer 1'':tap 5'':hammer 2''':tap 5'':hammer |
```

## second guitar · triplet taps
Under a half-time or slow ringing section: it keeps running.
```note-grid
meter: 4/4
step: 1/8t
chords: D#m B
velocity: x=54-70
guitar | 5'':tap 1''':hammer 2''':tap 5'':hammer 1''':tap b3''':hammer 5'':tap 1''':hammer 2''':tap 5'':hammer 1''':tap b3''':hammer | 5'':tap 1''':hammer 3''':tap 5'':hammer 1''':tap 2''':hammer 5'':tap 1''':hammer 3''':tap 5'':hammer 1''':tap 2''':hammer |
```

## second guitar · running eighths
Under a breakdown or a break.
```note-grid
meter: 4/4
step: 1/8
chords: D#m
velocity: x=54-70
guitar | 5'' 2''' 1''' 2''' 5'' 2''' b3''' 2''' | 4'' 1''' b7'' 1''' 4'' 1''' 2''' 1''' |
```

## chorus · running line
Over open chorus chords.
```note-grid
meter: 4/4
step: 1/16
chords: D#m B
velocity: x=64-80
guitar | 1'' 5'' 2''' 5'' b3''' 5'' 2''' 5'' 1'' 5'' 2''' 5'' 4''' 5'' b3''' 2''' | 1'' 5'' 2''' 5'' 3''' 5'' 2''' 5'' 1'' 5'' 2''' 5'' 5''' 3''' 2''' 1''' |
```

## verse · tapping figure
Clean or textured verse.
```note-grid
meter: 4/4
step: 1/16
chords: D#m
guitar | 1'' 5'':hammer b3''':tap 5'' 2''' 5'':hammer 4''':tap 5'' 1'' b6'':hammer b3''':tap b6'' 2''' b7'':hammer 5''':tap b7'' |
```

## harsh verse · string-skipping
Second guitar over chugs.
```note-grid
meter: 4/4
step: 1/16
chords: D#m
guitar | 1'' b3''' 5'' 2''' 4'' b6''' 5'' b3''' 1'' 4''' 5'' b3''' b7'' 2''' 1''':slide - |
```

## soft ambient verse · high tapping
The second guitar over the clean chords, clean, delayed, very soft. Keeps running.
```note-grid
meter: 4/4
step: 1/16
chords: D#m B F# C#
velocity: x=46-60
guitar | 1'':tap 5'':hammer 2''':tap 5'':hammer 3''':tap 5'':hammer 2''':tap 5'':hammer 1'':tap 5'':hammer 2''':tap 5'':hammer 3''':tap 5'':hammer 2''':tap 5'':hammer | 1'':tap 5'':hammer 2''':tap 5'':hammer 4''':tap 5'':hammer 3''':tap 5'':hammer 1'':tap 5'':hammer 2''':tap 5'':hammer 4''':tap 5'':hammer 3''':tap 5'':hammer | 1'':tap 5'':hammer 2''':tap 5'':hammer 3''':tap 5'':hammer 2''':tap 5'':hammer 1'':tap 5'':hammer 2''':tap 5'':hammer 3''':tap 5'':hammer 2''':tap 5'':hammer | 1'':tap 5'':hammer 2''':tap 5'':hammer 3''':tap 5'':hammer 5''':tap 5'':hammer 3''':tap 5'':hammer 2''':tap 5'':hammer 1''':tap - - - |
```

<!-- lorekit-record
key: influences::metalcore/guitar/riffs
tags: ["influence","influence::metalcore/guitar","origin::original"]
-->
Original riffs. Convert with instrument guitar, strings [27,34,39,44,49,53,58], low 27.

## verse · chugs, slide stabs
Main verse riff.
```note-grid
meter: 4/4
step: 1/16
chords: D#m
guitar | 1X:mute 1:mute . 1:mute 1:mute . 5X:slide - 1:mute . 1X:mute 1:mute . b2'X:slide - . | 1X:mute 1:mute . 1:mute 1:mute . 1'X:slide - 1:mute 1:mute 5 b6 5 b3 4:slide - |
```

## heavy verse · fast chug bursts
When the energy goes up.
```note-grid
meter: 4/4
step: 1/32
chords: D#m
guitar | 1X:mute . 1:mute . 1:mute 1:mute 1:mute 1:mute . . 5X:slide - - - 1:mute . 1X:mute 1:mute 1:mute 1:mute 1:mute . . . b2'X:slide - - - 1:mute . 1:mute . | 1X:mute . 1:mute . 1:mute 1:mute 1:mute 1:mute 1'X - 5 . b3 . 4 . 1X:mute 1:mute 1:mute 1:mute . . 1:mute 1:mute b6X:slide - 5 - b3 - b2 - |
```

## verse · quick picking off the pedal
Techier verse, picked notes answering the muted root.
```note-grid
meter: 4/4
step: 1/16
chords: D#m
guitar | 1X:mute 1:mute 5 1:mute 1:mute b6 1:mute 1:mute b3' 1:mute 1:mute 5 4 b3 1:mute 1:mute | 1X:mute 1:mute 5 1:mute 1:mute b6 5 4 b3 4 5 b7 1'X:slide - - 1:mute |
```

## pre-chorus · three-16th figure over 4/4
Dotted figure for the kick to lock to.
```note-grid
meter: 4/4
step: 1/16
chords: D#m
guitar | 1X:mute . 1:mute 1X:mute . 1:mute 1X:mute . 1:mute 1X:mute . 1:mute 1X:mute . 1:mute 1X:mute | . 1:mute 1X:mute . 1:mute 1X:mute . 1:mute 5X:slide - b6 5 b3 4 1:mute 1:mute |
```

## breakdown · spaced chugs and slides
Half-time section.
```note-grid
meter: 4/4
step: 1/16
chords: D#m
guitar | 1X:mute . . 1X:mute . . 1:mute 1:mute . . b2X:slide - - - . . | 1X:mute . . 1X:mute 1:mute 1:mute . . 1:mute . . b5X:slide - - . . |
```

## odd-meter · riff in five
Returning riff over 4/4 drums.
```note-grid
meter: 5/4
step: 1/16
chords: D#m
guitar | 1X:mute 1:mute . 1:mute 5X:slide - 1:mute 1:mute . 1X:mute b3' - 4':slide - 1:mute 1:mute 1:mute 1:mute b2'X:slide - |
```

## ambient verse with heavy chugs · heavy guitar
A third, high-gain guitar under the unchanged clean and high guitars. Gaps let them through.
```note-grid
meter: 4/4
step: 1/16
chords: D#m B F# C#
velocity: X=114-124 x=100-112
guitar | 1X:mute . . 1:mute 1:mute . 5 . 1X:mute . 1:mute . b6:slide - 1:mute 1:mute | 1X:mute . . 1:mute 1:mute . 1' b7 5:slide . 1X:mute 1:mute . . 1:mute . | 1X:mute . . 1:mute 1:mute . 5 . 1X:mute . 1:mute . b3':slide - 1:mute 1:mute | 1X:mute . . 1:mute 1:mute . 4 5 b6:slide - 1X:mute 1:mute 1:mute 1:mute 1:mute 1:mute |
```

<!-- lorekit-record
key: influences::metalcore/guitar/chords
tags: ["influence","influence::metalcore/guitar","origin::original"]
-->
Original chord parts. instrument guitar, strings [27,34,39,44,49,53,58], low 27.

## chorus · ringing power chords with pushes
```note-grid
meter: 4/4
step: 1/16
chords: D#m B
guitar | 1+5+1'X - - - - - 1+5+1' - - - - - - - 1:mute 1:mute | 1+5+1'X - - - - - - - - - 1+5+1'X:slide - - - - - |
```

## soft section · spread add9
```note-grid
meter: 4/4
step: 1/16
chords: D#m B
guitar | 1+5+2' - - - - - - - - - - - - - - - | 1+5+2' - - - - - - - - - - - - - - - |
```

## second guitar · dissonant chords over chugs
Higher clashing dyads held over a palm-muted riff (user).
```note-grid
meter: 4/4
step: 1/16
chords: D#m
velocity: x=72-88
guitar | 5''+b6'' - - - - - - - 1''+b2'' - - - - - - - | b3''+2'' - - - - - - - 5''+b5'' - - - - - - - |
```

## soft ambient verse · clean ringing
Clean guitar with long reverb and delay: chords left to ring.
```note-grid
meter: 4/4
step: 1/8
chords: D#m B F# C#
velocity: x=52-66
guitar | 1+5+2' - - - - - - - | 1+5+2' - - - - - 5'' - | 1+5+2' - - - - - - - | 1+5+2' - - - 3'' - 2'' - |
```

## soft ambient verse · synth pad
A soft synth pad on its own track: wide chords, one a bar, left to swell.
```note-grid
meter: 4/4
step: 1/4
chords: D#m B F# C#
velocity: x=44-56
guitar | 1+5+2' - - - | 1+5+2' - - - | 1+5+2' - - - | 1+5+2' - - - |
```

<!-- lorekit-record
key: influences::metalcore/bass
tags: ["influence","influence::metalcore/bass"]
-->
# Metalcore bass

Inspired by bands like ERRA.

**Typical tempo:** 110-135 BPM in the tabs read (112, 131, 135) · **Meters:** mostly 4/4, with single 2/4, 3/4 or 5/4 bars

**Records:** `riffs` (8) · `fills` (8)

**Range for conversion:** `low: 20` (G#0): the recordings reach G#0 to A0 (measured). Older tabs show lower drop F# / E tunings. Check the plugin reaches that low.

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
| `register.low` | 0.39..0.57 | measured, share of time | live below E1; the lowest common note is G#0 to A0 | riffs: verse tapped run |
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
| `synth.soft` | - | unknown | Tabs show separate synth tracks (intros); not attributed to the bassist | |
| `synth.heavy` | - | unknown | | |
| `synth.layered` | - | unknown | | |
| `length.short` | 0.45..0.75 | guessed | Tight stabs; ring in choruses and soft parts | |
| `slides.per_8_bars` | 0..2 | researched (number guessed) | Into position changes and drops; some songs have none | riffs: soft |
| `fills.per_8_bars` | 1..2 | guessed | At phrase ends | fills |
| `fills.length` | 1..2 | guessed | Short bursts or hammered runs | fills |
| `notes.root` | 0.4..0.7 | guessed (one note fills only 19-46% of the time, measured) | root pedal, with colour notes | |
| `technique.hand` | - | researched | Tabs disagree (finger vs pick); tapping and hammer-ons recur. No slap marked despite a "Slap Bass" patch name | |
| `technique.ghosts` | 0..0.3 | researched (number guessed) | Dead notes are rare | |
| `tone.sound` | - | researched | Audible in the mix; distorted in places | |
| `signature.moves` | - | researched | Tapped lines doubling guitar; hammer-on runs over the open pedal | riffs: verse tapped run |
| `signature.avoid` | - | guessed | No slap-funk, walking lines or busy solo fills over the riff | |

## Sound (no note measure checks this)

Extended-range 5-string, modern clear-and-driven tone (guessed beyond "audible" and "distorted in places"). No gear source found.

## Sources

Interviews, reviews, community tabs and measurements of recordings by the inspired-by bands (2026), and listening notes.

<!-- lorekit-record
key: influences::metalcore/bass/fills
tags: ["influence","influence::metalcore/bass","origin::original"]
-->
# Metalcore bass fills (original, in style)

Convert with `strings: [18,25,30,35,40]`.

## Tapped climb · tapping run, 1 bar, verse into chorus
```note-grid
meter: 4/4
step: 1/16
chords: E
velocity: X=114-122 o=98-110 g=30-42
bass | 1X . 1 . 1':tap 3':hammer 5':tap 1'':tap 2'':hammer 1'':hammer 5':tap 7':tap 2'':hammer 3'':tap 2'':hammer 1'' |
```

## Sextuplet pickup · 16th-triplet burst, 1 beat, into a downbeat
```note-grid
meter: 4/4
step: 1/16t
chords: F#m
velocity: X=114-122 o=100-112 g=30-42
bass | 1X - - . . . 1 - - . . . 1 - - . . . 5' 7' 1'' 2'' 3'' 5'' |
```

## Open-string burst · 32nds, 1 beat, into a breakdown
```note-grid
meter: 4/4
step: 1/32
chords: F#m
velocity: X=118-126 o=106-116 g=30-42
bass | 1X - - - - - - - . . . . . . . . 1X - - - . . . . 1 1 1 1 1 1 1 1 |
```

## Slide into the drop · slide, 2 beats, end of build-up
```note-grid
meter: 4/4
step: 1/16
chords: F#m
velocity: X=116-124 o=100-110 g=30-42
bass | 1X - . . 1 - . . 1'':slide - - - 1':slide - - - |
```

## 2/4 turnaround · odd bar, 2 beats, end of a phrase
```note-grid
meter: 2/4
step: 1/16
chords: E
velocity: X=114-122 o=100-110 g=30-42
bass | 1X . 1 1 5' 4':hammer 3':hammer 1' |
```

## Hammered descent · legato run, 2 beats, into a verse
```note-grid
meter: 4/4
step: 1/16
chords: D
velocity: X=112-120 o=98-108 g=30-42
bass | 1X - - - . . 1 . 2'':tap 1'':hammer 7':hammer 5':tap 3':hammer 2':hammer 1':hammer 5 |
```

## Fives over the bar line · cross-rhythm, 2 bars, before a breakdown (guessed trait, use sparingly)
```note-grid
meter: 4/4
step: 1/16
chords: F#m
velocity: X=116-124 o=98-110 g=30-42
bass | 1X - 1 . . 1X - 1 . . 1X - 1 . . 1X | - 1 . . 1X - 1 . . 1X - 1' - 5 - . |
```

## Drop-out · one low hit and dead-note pickup, 1 bar, before a section
```note-grid
meter: 4/4
step: 1/16
chords: F#m
velocity: X=120-127 o=100-110 g=30-42
bass | 1X - - - - - . . . . . . . . x x |
```

<!-- lorekit-record
key: influences::metalcore/bass/riffs
tags: ["influence","influence::metalcore/bass","origin::original"]
-->
# Metalcore bass riffs (original, in style)

All are for bass guitar. Convert with `strings: [18,25,30,35,40]`.

## Verse, tapped run over the open pedal · verse
Use when the guitar plays a tapped or lead riff.
```note-grid
meter: 4/4
step: 1/16
chords: F#m D
velocity: X=114-122 o=96-108 g=30-42
bass | 1X . 1 5':tap 1'':tap b7':hammer 5':hammer . 1 1 . 5':tap 2'':tap 1'':hammer b7':hammer 5' | 1X . 1 3':tap 7':tap 5':hammer 3':hammer . 1 . 1 . 4':slide - 3':hammer 1' |
```

## Verse, threes across the beat · verse
Dotted-8th push under a syncopated guitar riff.
```note-grid
meter: 4/4
step: 1/16
chords: F#m E
velocity: X=114-122 o=98-108 g=30-42
bass | 1X - . 1 - . 1 - . 5 - . b7 . 5 . | 1X - . 1 - . 3' - . 4' - . 3' . 1 x |
```

## Verse, sextuplet bursts · verse
Where the guitar breaks into triplet runs.
```note-grid
meter: 4/4
step: 1/16t
chords: F#m D
velocity: X=114-122 o=96-110 g=30-42
bass | 1X - - . . . 1 1 1 1 - - . . . 1 1 1 5':hammer - - b7':hammer - - | 1X - - . . . 3':tap 5':tap 7':tap 1'' - - 1 1 1 . . . 4' - - 3':hammer - - |
```

## Chorus, anchored 8ths · chorus
Under a sung chorus.
```note-grid
meter: 4/4
step: 1/16
chords: F#m D A E
velocity: X=110-118 o=96-106 g=30-42
bass | 1X - . . 1 - 1 - . . 1 - 5 - 6 - | 1X - . . 1 - 1 - . . 1 - 5 - 6 - | 1X - . . 1 - 1 - . . 1 - 5 - 6 - | 1X - . . 1 - 1 - 5 - - - 4 - 2 - |
```

## Chorus, tied pushes · chorus
Second chorus or lift.
```note-grid
meter: 4/4
step: 1/16
chords: D E
velocity: X=110-118 o=96-106 g=30-42
bass | 1X - - 1 - - 1 - - - 1 - 1 - - - | - - 1 - 5 - - - 1X - - 1 - - 5 - |
```

## Breakdown, gaps and 32nd stabs · heavy
Lock to kick and chugs.
```note-grid
meter: 4/4
step: 1/32
chords: F#m
velocity: X=118-126 o=104-114 g=30-42
bass | 1X:mute - - - . . . . . . . . 1 1 . . 1X - . . . . . . . . . . 1 . 1 . | . . . . 1X - . . 1 1 1 1 . . . . . . . . . . . . b2X - - - 1X - - - |
```

## Breakdown, triplet cells · heavy
Triplet chug breakdown.
```note-grid
meter: 4/4
step: 1/16t
chords: F#m
velocity: X=118-126 o=104-114 g=30-42
bass | 1X - - . . . 1 1 1 . . . . . . 1X - - b2 - - 1 - - | . . . . . . 1 1 1 1X - - . . . . . . 1' - - 1 1 1 |
```

## Soft section, held roots and slides · soft
Clean or ambient passage (the least supported of these).
```note-grid
meter: 4/4
step: 1/16
chords: D F#m
velocity: X=90-98 o=70-84 g=30-42
bass | 1o - - - - - - - . . 5o - b7o:slide - - - | 1o - - - - - - - - - . . 3o:slide - 2o - |
```

## soft ambient verse · long roots
Two or three notes a bar, held.
```note-grid
meter: 4/4
step: 1/16
chords: D#m B F# C#
velocity: x=62-76
bass | 1 - - - - - - - - - 1 - 5 - - - | 1 - - - - - - - - - 1 - 5 - - - | 1 - - - - - - - - - 1 - 5 - - - | 1 - - - - - - - - - 1 - 5 - - - |
```

## ambient verse with heavy chugs · on the chugs
Exactly the heavy guitar rhythm.
```note-grid
meter: 4/4
step: 1/16
chords: D#m B F# C#
velocity: X=110-120 x=96-108
bass | 1X . . 1 1 . . . 1X . 1 . . . 1 1 | 1X . . 1 1 . . . . . 1X 1 . . 1 . | 1X . . 1 1 . . . 1X . 1 . . . 1 1 | 1X . . 1 1 . . . . . 1X 1 1 1 1 1 |
```
