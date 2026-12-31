<!-- reaper-mcp plugin contribution. Each record below becomes a built-in LoreKit record once the maintainer publishes it. -->

<!-- lorekit-record
key: influences::jazz/composition
tags: ["influence","influence::jazz/composition"]
-->
# Jazz composition

Inspired by bands like the Miles Davis sextet of 1958-59 and the Bill Evans Trio.

**Lead part:** horn melody, alto saxophone by default (trumpet also leads); write it first, then walking bass, then the ride pattern, then piano comping in its gaps · **Tempo:** 125..140 BPM (medium swing) · **Meters:** 4/4 · **Tuning:** standard

This is one kind of jazz: late-1950s small-group swing. Not covered: bebop, big band, gypsy jazz, fusion, Latin and bossa, free jazz, vocal standards, ballads and jazz waltz.

## Signature moves

1. The ride cymbal and a walking bass carry the time; kick and snare only colour it - always - the whole tune - researched
2. Swung 8ths, and a horn that plays downbeats about 30 ms late while its offbeats land with the ride - always - melody and solos - researched
3. Piano answers in the gaps with short, pushed chords and leaves the root to the bass - always - behind the horn - researched
4. Few notes and long rests in the lead: a phrase, then room - usual - melody and solos - researched
5. Head, solos over the same form, head again - usual - whole tune - researched

## How the parts lock together

| Id | Target | Evidence | Do this | Heard in |
|----|--------|----------|---------|----------|
| `kick.on_chugs` | - | unknown | No muted guitar here | |
| `bass.follows` | - | unknown | No guitar: the bass walks its own line | |
| `stops.per_8_bars` | 0..1 | guessed | Full-band stops are rare | |
| `technique.changes` | - | unknown | | |
| `lead.part` | - | researched | Horn leads; the piano takes it over for its solo | |
| `accents.shared` | - | guessed | Drums and piano may catch a horn push together, then go back to time | |
| `space.role` | - | researched | Piano and snare play where the horn rests | |

## How they write songs

| Habit | Target | How often | Where | Evidence |
|-------|--------|-----------|-------|----------|
| Form: tune | 32-bar AABA or 12-bar blues (one tune uses 10 bars) | usual | whole song | researched |
| Form: order | short intro, head, horn solos, piano solo, head, ending or fade | usual | whole song | researched |
| Form: intro | piano and bass alone before the band | some tunes | intro | researched |
| Harmony: changes | ii-V-I chains, a new chord every one or two bars at most | usual | whole form | researched |
| Harmony: piano voicings | rootless 3-5-7-9 or 7-9-3-5 | usual | comping | researched |
| Harmony: blues colour | blue notes over the chord in solos | usual | solos | researched |
| Tempo and meter: range | about 127..140 BPM for the medium tunes; ballads near 55 | by tune | | researched |
| Tempo and meter: odd bars | none | | | guessed |
| Riffs: development | a solo takes a small motif and develops it | usual | solos | researched |
| Dynamics | quiet overall; rises across the horn solos, falls for the piano solo | usual | solos | researched |
| Dynamics: instruments | brushes on the quiet opening, sticks when the energy rises | some tunes | intro, head | researched |
| Texture | alto saxophone leads; trumpet, open or with a Harmon mute, also leads; saxophones riff behind a soloist | by tune | | researched |
| Melody: range | middle register, held notes, mostly stepwise | usual | head | guessed |
| Melody: expression | the lead horn never plays two notes the same, without overdoing it: each phrase swells and eases, offbeats and peaks are accented and passing notes ghosted, long notes bloom with late vibrato, phrases scoop in and some fall off | always | melody and solos | user |

## What they avoid

- One chord held for many bars

<!-- lorekit-record
key: influences::jazz/drums
tags: ["influence","influence::jazz/drums"]
-->
# Jazz drums

Inspired by bands like the Miles Davis sextet of 1958-59 and the Bill Evans Trio.

**Typical tempo:** 125..140 BPM (researched) · **Meters:** 4/4

**Records:** `grooves` (6) · `fills` (8) · `cymbals` (4)

Write grids in `step: 1/8t`: the third triplet of a beat is the swung offbeat.

## Identifies them most

1. `cymbal.timekeeper` - ride: quarter, swung pair, quarter, swung pair, all the way through
2. `cymbal.ride` - time lives on the ride; the hi-hat only closes with the foot on 2 and 4
3. `kick.per_bar` - kick feathered on all four beats, felt more than heard
4. `signature.moves` - cross-stick on beat 4
5. `snare.ghosts` - a few soft snare remarks on offbeats, where the horn leaves room

## Characteristics

| Id | Target | Evidence | Do this | Examples |
|----|--------|----------|---------|----------|
| `rhythm.offbeat` | 0.1..0.35 | guessed | Offbeats come from the ride skip and snare comping | grooves |
| `rhythm.triplets` | 0.1..0.3 | researched (number guessed) | Swung 8ths, written as the third triplet | grooves |
| `rhythm.variation` | 0.3..1 | guessed | Ride and feet repeat; snare changes | grooves |
| `rhythm.cross_bars` | - | unknown | | |
| `rhythm.cross_grouping` | - | unknown | | |
| `rhythm.cross_beats` | - | unknown | | |
| `rhythm.feel` | - | researched | Swung; the ratio narrows as the tempo rises | |
| `density.per_bar` | - | unknown | | |
| `space.rests` | - | unknown | | |
| `dynamics.velocity_sd` | - | guessed | Quiet: ride well above kick and snare | |
| `timing.ms` | - | researched | Foot hi-hat slightly ahead of the beat (2..26 ms measured in a modern trio study) | |
| `sections.lift` | - | unknown | | |
| `sections.description` | - | researched (partly guessed) | Head: time and cross-stick; horn solos: more snare; piano solo: softer; bass solo: hi-hat and little else | grooves |
| `role.parts` | - | researched | Accompanies; few interjections | |
| `signature.moves` | - | researched | Cross-stick on 4; brushes for quiet openings | grooves: cross-stick time |
| `signature.avoid` | - | guessed | - | |
| `groove.halftime` | - | unknown | | |
| `groove.backbeat` | - | unknown | A rim click on 4 is not a backbeat | |
| `kick.per_bar` | 3..5 | researched (number guessed) | All four beats, velocity about 22..34 | grooves |
| `kick.offbeat` | 0..0.1 | guessed | An occasional soft bomb on an offbeat | fills: bomb |
| `kick.bursts` | 0..0 | guessed | - | |
| `kick.riff` | - | researched | Follows the pulse, not a riff | |
| `snare.ghosts` | 0.25..2 | researched (number guessed) | Soft, on offbeats, not the same place every bar | grooves: horn solo |
| `snare.ghost_velocity` | - | guessed | 26..45 | |
| `snare.flams_rolls` | - | unknown | | |
| `snare.timing_ms` | - | unknown | | |
| `cymbal.ride` | 0.7..1 | researched | Ride for all timekeeping | cymbals |
| `cymbal.ride_lift` | - | unknown | | |
| `cymbal.open_hats` | 0..0 | guessed | - | |
| `cymbal.hat_accents` | - | unknown | | |
| `cymbal.accents` | - | guessed | A soft crash or a ride accent at the top of a section | cymbals: top of section |
| `cymbal.stacks` | 0..0 | guessed | - | |
| `cymbal.timekeeper` | - | researched | Ride, with foot hi-hat on 2 and 4; brushes on the snare when quiet | cymbals |
| `fills.per_8_bars` | 0..1.5 | guessed | Only into a new section or solo | fills |
| `fills.length` | 0.5..2 | guessed | One or two beats | fills |
| `fills.speed` | 2..3 | guessed | Swung 8ths or triplets | fills |
| `fills.phrase_end` | 0.8..1 | guessed | At the end of 8 bars | |
| `fills.linear` | - | unknown | | |
| `fills.kick_hands` | - | unknown | | |
| `fills.toms` | - | guessed | | fills |
| `fills.snare` | - | guessed | | fills |
| `fills.cymbals` | - | unknown | | |
| `fills.drums` | 1..3 | guessed | Snare, one or two toms | fills |
| `fills.landing` | - | guessed | Land on the ride and keep time | |
| `rhythm.cross_limb` | - | unknown | | |
| `meter.odd` | - | unknown | | |

## Sound (no note measure checks this)

Small acoustic kit, sticks or brushes, a ride that rings, hi-hat by foot.

<!-- lorekit-record
key: influences::jazz/drums/grooves
tags: ["influence","influence::jazz/drums","origin::original"]
-->
## cross-stick time · head, swing
The ride leads; cross-stick on 4.
```drum-grid
meter: 4/4
step: 1/8t
velocity: X=84-94 x=68-80 g=22-34
velocity.hat_pedal: x=66-78
velocity.side_stick: x=60-74
timing.hat_pedal: -10..-4
ride       | x.. X.x x.. X.x | x.. X.x x.. X.x |
hat_pedal  | ... x.. ... x.. | ... x.. ... x.. |
side_stick | ... ... ... x.. | ... ... ... x.. |
kick       | g.. g.. g.. g.. | g.. g.. g.. g.. |
```

## horn solo · solo, swing
Soft snare remarks on offbeats.
```drum-grid
meter: 4/4
step: 1/8t
velocity: X=86-96 x=70-82 g=24-42
velocity.kick: g=22-34
timing.hat_pedal: -10..-4
ride      | x.. X.x x.. X.x | x.. X.x x.. X.x | x.. X.x x.. X.x | x.. X.x x.. X.x |
hat_pedal | ... x.. ... x.. | ... x.. ... x.. | ... x.. ... x.. | ... x.. ... x.. |
snare     | ... ... ..g ... | ... ..g ... ... | ..g ... ..g ... | ... ... ... ..g |
kick      | g.. g.. g.. g.. | g.. g.. g.. g.. | g.. g.. g.. g.. | g.. g.. g.. g.. |
```

## piano solo · solo, soft
Everything a notch down.
```drum-grid
meter: 4/4
step: 1/8t
velocity: X=70-80 x=56-68 g=20-30
velocity.side_stick: x=44-56
ride       | x.. X.x x.. X.x | x.. X.x x.. X.x |
hat_pedal  | ... x.. ... x.. | ... x.. ... x.. |
side_stick | ... ... ... x.. | ... ... ... x.. |
kick       | g.. g.. g.. g.. | g.. g.. g.. g.. |
```

## bass solo · solo, very soft
Foot hi-hat and a whisper of ride.
```drum-grid
meter: 4/4
step: 1/8t
velocity: x=40-52
hat_pedal | ... x.. ... x.. | ... x.. ... x.. |
ride      | x.. x.. x.. x.. | x.. x.. x.. x.. |
```

## two-feel head · intro or head, swing
While the bass plays half notes.
```drum-grid
meter: 4/4
step: 1/8t
velocity: X=80-90 x=64-76 g=20-30
ride      | x.. x.x x.. x.x | x.. x.. x.. x.x |
hat_pedal | ... x.. ... x.. | ... x.. ... x.. |
kick      | g.. ... g.. ... | g.. ... g.. ... |
```

## last chorus · head out, swing
A little stronger, snare answering.
```drum-grid
meter: 4/4
step: 1/8t
velocity: X=94-104 x=78-90 g=30-48
velocity.kick: g=22-34
crash     | x.. ... ... ... | ... ... ... ... |
ride      | ... X.x x.. X.x | x.. X.x x.. X.x |
hat_pedal | ... x.. ... x.. | ... x.. ... x.. |
snare     | ... ... ..g ... | ... ..g ... ..g |
kick      | g.. g.. g.. g.. | g.. g.. g.. g.. |
```

<!-- lorekit-record
key: influences::jazz/drums/fills
tags: ["influence","influence::jazz/drums","origin::original"]
-->
## snare pickup · snare, 1 beat, swung, into a new section
```drum-grid
meter: 4/4
step: 1/8t
velocity: x=62-76 g=34-48
velocity.kick: g=22-34
ride      | x.. x.x x.. ... |
hat_pedal | ... x.. ... x.. |
snare     | ... ... ... g.x |
kick      | g.. g.. g.. g.. |
```

## triplet turn · snare, 2 beats, triplets, end of 8
```drum-grid
meter: 4/4
step: 1/8t
velocity: X=84-94 x=64-78 g=34-48
velocity.kick: g=22-34
ride      | x.. x.x ... ... |
hat_pedal | ... x.. ... x.. |
snare     | ... ... xgx x.X |
kick      | g.. g.. g.. g.. |
```

## down the toms · tom run, 2 beats, triplets, into a solo
```drum-grid
meter: 4/4
step: 1/8t
velocity: X=82-92 x=64-78 g=30-42
velocity.kick: g=22-34
ride      | x.. x.x ... ... |
hat_pedal | ... x.. ... x.. |
snare     | ... ... x.x ... |
tom_high  | ... ... ... x.. |
tom_floor | ... ... ... ..X |
kick      | g.. g.. g.. g.. |
```

## bomb · kick-and-hands, 1 beat, swung, mid-solo
```drum-grid
meter: 4/4
step: 1/8t
velocity: X=86-96 x=68-82 g=24-36
velocity.kick: g=22-34
ride      | x.. x.x x.. x.x |
hat_pedal | ... x.. ... x.. |
snare     | ... ... ... x.. |
kick      | g.. g.. g.. g.X |
```

## answer · snare and floor tom, 2 beats, swung, after a horn phrase
```drum-grid
meter: 4/4
step: 1/8t
velocity: X=80-90 x=60-74 g=30-44
velocity.kick: g=22-34
ride      | x.. x.x x.. x.x |
hat_pedal | ... x.. ... x.. |
snare     | ... ... g.. x.. |
tom_floor | ... ... ..x ..x |
kick      | g.. g.. g.. g.. |
```

## cross-stick triplets · snare rim, 2 beats, quarter triplets, end of 8
```drum-grid
meter: 4/4
step: 1/8t
velocity: x=58-72 g=30-42
velocity.kick: g=22-34
ride       | x.. x.x x.. x.x |
hat_pedal  | ... x.. ... x.. |
side_stick | ... ... x.x .x. |
kick       | g.. g.. g.. g.. |
```

## soft roll up · snare burst, 1 beat, triplets, into the head
```drum-grid
meter: 4/4
step: 1/8t
velocity: X=80-90 x=62-76 g=28-40
velocity.kick: g=22-34
ride      | x.. x.x x.. ... |
hat_pedal | ... x.. ... x.. |
snare     | ... ... ... gxX |
kick      | g.. g.. g.. g.. |
```

## set up the push · cymbal accents, 2 beats, swung, before an anticipation
```drum-grid
meter: 4/4
step: 1/8t
velocity: X=92-102 x=64-78 g=26-38
velocity.kick: g=22-34
ride      | x.. x.x x.. ... |
crash     | ... ... ... ..X |
hat_pedal | ... x.. ... x.. |
snare     | ... ... ..x x.. |
kick      | g.. g.. g.. g.X |
```

<!-- lorekit-record
key: influences::jazz/drums/cymbals
tags: ["influence","influence::jazz/drums","origin::original"]
-->
## plain ride · any section
```drum-grid
meter: 4/4
step: 1/8t
velocity: X=82-92 x=68-80
ride      | x.. X.x x.. X.x |
hat_pedal | ... x.. ... x.. |
```

## broken ride · solos
The skip moves or drops out so it does not loop.
```drum-grid
meter: 4/4
step: 1/8t
velocity: X=82-92 x=66-80
ride      | x.. X.. x.x X.x | x.x X.. x.. X.x |
hat_pedal | ... x.. ... x.. | ... x.. ... x.. |
```

## four on the ride · behind a ballad-like phrase
```drum-grid
meter: 4/4
step: 1/8t
velocity: X=70-80 x=58-70
ride      | x.. X.. x.. X.. |
hat_pedal | ... x.. ... x.. |
```

## top of section · first bar of a chorus
```drum-grid
meter: 4/4
step: 1/8t
velocity: X=82-92 x=66-80 g=22-34
crash     | x.. ... ... ... |
ride      | ... X.x x.. X.x |
hat_pedal | ... x.. ... x.. |
kick      | g.. g.. g.. g.. |
```

<!-- lorekit-record
key: influences::jazz/bass
tags: ["influence","influence::jazz/bass"]
-->
# Jazz bass

Inspired by bands like the Miles Davis sextet of 1958-59 and the Bill Evans Trio.

**Typical tempo:** 125..140 BPM · **Meters:** 4/4

**Records:** `riffs` (6) · `fills` (6)

Upright bass, plucked. Write in `step: 1/8t`: a quarter note is `1 - -`.

## Identifies them most

1. `rhythm.feel` - walk: four even quarter notes a bar
2. `notes.root` - land a chord tone on beats 1 and 3, approach the next chord by step or half step on beat 4
3. `signature.moves` - long lines that keep climbing or falling for several bars
4. `technique.hand` - plucked upright, with an occasional soft triplet skip

## Characteristics

| Id | Target | Evidence | Do this | Examples |
|----|--------|----------|---------|----------|
| `rhythm.offbeat` | 0..0.1 | researched (number guessed) | Only the skips | fills |
| `rhythm.triplets` | 0..0.1 | researched (number guessed) | A skip every few bars | fills: skip |
| `rhythm.variation` | 0.8..1 | researched (number guessed) | Do not loop a bar | riffs |
| `rhythm.cross_bars` | - | unknown | | |
| `rhythm.cross_grouping` | - | unknown | | |
| `rhythm.cross_beats` | - | unknown | | |
| `rhythm.feel` | - | researched | Walking quarters; half notes in a two-feel head | riffs |
| `density.per_bar` | 4..4.5 | researched (number guessed) | Four a bar | riffs |
| `space.rests` | - | unknown | | |
| `dynamics.velocity_sd` | - | guessed | Even, beats 2 and 4 a little stronger | |
| `timing.ms` | - | guessed | On the beat or a hair ahead | |
| `sections.lift` | - | unknown | | |
| `sections.description` | - | researched (partly guessed) | Two-feel or a melodic figure in the head, walking under solos | riffs |
| `role.parts` | - | researched | Holds time and harmony; states the melody on one known tune | riffs: call |
| `lock.kick` | - | guessed | Feathered kick shares the beats | |
| `lock.guitar` | - | unknown | No guitar | |
| `synth.soft` | - | unknown | Acoustic only | |
| `synth.heavy` | - | unknown | | |
| `synth.layered` | - | unknown | | |
| `register.low` | - | guessed | | |
| `register.octaves` | - | unknown | | |
| `length.short` | 0..0.15 | guessed | Long, connected notes | riffs |
| `slides.per_8_bars` | - | unknown | | |
| `fills.per_8_bars` | 1..3 | guessed | Skips and drops at phrase ends | fills |
| `fills.length` | - | guessed | Under a beat | |
| `notes.root` | 0.25..0.45 | researched (number guessed) | Do not sit on roots; use 3rds, 5ths, scale steps and half steps | riffs |
| `technique.hand` | - | researched | Fingers; bowed solos happen but are not covered | |
| `technique.ghosts` | - | guessed | | fills |
| `tone.sound` | - | guessed | Round, woody, little sustain pedal or effect | |
| `signature.moves` | - | researched | Long same-direction runs (mean run 3.9 notes on one studied tune) | riffs: long climb |
| `signature.avoid` | - | guessed | - | |

## Sound (no note measure checks this)

Upright bass, mostly pizzicato, miked in the room.

<!-- lorekit-record
key: influences::jazz/bass/riffs
tags: ["influence","influence::jazz/bass","origin::original"]
-->
# Jazz bass lines (original, in style)

Upright range: `low: 28`.

## long climb · solo, a chord a bar
Keeps rising for three bars, then turns.
```note-grid
meter: 4/4
step: 1/8t
chords: Gm7 C7 Fmaj7 D7
velocity: x=80-94
bass | 1 - - 2 - - 3 - - 4 - - | 1 - - 2 - - 3 - - 5 - - | 1' - - 2' - - 3' - - 5' - - | 1' - - 7 - - 5 - - b5, - - |
```

## changes walk · solo, a chord a bar
```note-grid
meter: 4/4
step: 1/8t
chords: Gm7 C7 Fmaj7 D7
velocity: x=80-92
bass | 1 - - 2 - - 3 - - b4 - - | 1 - - 2 - - 3 - - 5 - - | 1 - - 2 - - 3 - - 6 - - | 1 - - 7, - - 5, - - b5, - - |
```

## blues walk · solo, 12-bar blues, first four bars
```note-grid
meter: 4/4
step: 1/8t
chords: F7 Bb7 F7 F7
velocity: x=80-92
bass | 1 - - 3 - - 5 - - 6 - - | 1 - - 3 - - 5 - - b5 - - | 1' - - 7 - - 6 - - 5 - - | 3 - - 2 - - 1 - - b2 - - |
```

## two-feel · head
```note-grid
meter: 4/4
step: 1/8t
chords: Gm7 C7 Fmaj7 Fmaj7
velocity: x=76-88
bass | 1 - - - - - 5 - - - - - | 1 - - - - - 5, - - - - - | 1 - - - - - 5 - - - - - | 1 - - - - - 3 - - 6 - - |
```

## call · head, bass states the line
```note-grid
meter: 4/4
step: 1/8t
chords: Gm7
velocity: x=80-94
bass | 1 - . 5 - . 7 - - 1' - . | b7 - - - - - . . . . . . |
```

## pedal intro · intro, one note held under piano
```note-grid
meter: 4/4
step: 1/8t
chords: Gm7
velocity: x=66-78
bass | 1 - - - - - - - - - - - | 5 - - - - - 1 - - - - - |
```

<!-- lorekit-record
key: influences::jazz/bass/fills
tags: ["influence","influence::jazz/bass","origin::original"]
-->
# Jazz bass fills (original, in style)

## skip · fill, under a beat, before a downbeat
```note-grid
meter: 4/4
step: 1/8t
chords: Gm7
bass | 1 - - 3 - - 4 - - 5 . 5g |
```

## drag into the bridge · fill, 2 beats, end of 8
```note-grid
meter: 4/4
step: 1/8t
chords: Gm7
bass | 5 - - 4 - - 3 - x 2 - x |
```

## octave drop · fill, 2 beats, top of a phrase
```note-grid
meter: 4/4
step: 1/8t
chords: Gm7
bass | 1' - - - - - 1 - - 2 - - |
```

## triplet climb · fill, 1 beat, end of 4
```note-grid
meter: 4/4
step: 1/8t
chords: Gm7
bass | 1 - - 3 - - 5 - - 5 7 1' |
```

## chromatic fall · fill, 1 bar, into a new chord
```note-grid
meter: 4/4
step: 1/8t
chords: C7
bass | 3 - - b3 - - 2 - - b2 - - |
```

## ending · fill, 1 bar, last bar of the tune
```note-grid
meter: 4/4
step: 1/8t
chords: Gm7
bass | 5 - - b5 - - 5 - - 1 - - |
```

<!-- lorekit-record
key: influences::jazz/piano
tags: ["influence","influence::jazz/piano"]
-->
# Jazz piano

Inspired by bands like the Miles Davis sextet of 1958-59 and the Bill Evans Trio.

**Typical tempo:** 125..140 BPM · **Meters:** 4/4

**Records:** none (piano has no grid converter yet)

## Identifies them most

1. `voicing.inversions` - leave the root to the bass: rootless 3-5-7-9 or 7-9-3-5, moving each voice as little as possible
2. `hands.left` - short chords between the horn's phrases, often pushed onto the offbeat before the bar
3. `space.rests` - leave whole bars thin

## Characteristics

| Id | Target | Evidence | Do this | Examples |
|----|--------|----------|---------|----------|
| `rhythm.offbeat` | 0.4..0.7 | researched (number guessed) | Charleston (beat 1, then the offbeat of 2) and pushes on the offbeat of 4 | |
| `rhythm.triplets` | - | researched | Swung offbeats | |
| `rhythm.variation` | 0.7..1 | guessed | Change the comping rhythm bar to bar | |
| `rhythm.cross_bars` | - | unknown | | |
| `rhythm.cross_grouping` | - | unknown | | |
| `rhythm.cross_beats` | - | unknown | | |
| `rhythm.feel` | - | researched | Swung | |
| `density.per_bar` | 1..2 | guessed | Chords a bar while comping | |
| `space.rests` | - | researched | Room for the soloist | |
| `dynamics.velocity_sd` | - | unknown | Soft, under the horn | |
| `timing.ms` | - | unknown | | |
| `sections.lift` | - | unknown | | |
| `sections.description` | - | researched (partly guessed) | Comping under horns, single-note right hand with left-hand chords in the solo | |
| `role.parts` | - | researched | Colour and answers, never the pulse | |
| `voicing.notes` | 3..5 | researched | Four-note rootless | |
| `voicing.inversions` | 0.8..1.0 | researched (number guessed) | Root rarely lowest (13 of 16 chords in one studied theme) | |
| `hands.left` | - | researched | Rootless chords in the middle of the keyboard | |
| `hands.split` | - | unknown | | |
| `arpeggios.share` | 0..0.2 | guessed | Block chords while comping | |
| `runs.per_8_bars` | - | unknown | | |
| `pedal.changes` | - | unknown | | |
| `register.range` | - | unknown | | |
| `tone.sound` | - | guessed | Acoustic grand, dry, close | |
| `signature.moves` | - | guessed | Voice leading: the inner voices move by step from chord to chord | |
| `signature.avoid` | - | guessed | - | |

## Sound (no note measure checks this)

Acoustic piano.
