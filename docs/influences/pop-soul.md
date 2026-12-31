<!-- reaper-mcp plugin contribution. Each record below becomes a built-in LoreKit record once the maintainer publishes it. -->

<!-- lorekit-record
key: influences::pop-soul/composition
tags: ["influence","influence::pop-soul/composition"]
-->
# Pop soul composition

Inspired by bands like Phlake.

Two vibes of one style: **hazy** (slow) and **bounce** (up-tempo). Pick by the mood asked for; both are wanted.

**Lead part:** the voice, or a soft hook in its place; write drums and bass first, then keys and pad, then guitar, then the lead · **Tempo:** 70..80 (hazy), 100..112 (bounce) · **Meters:** 4/4 · **Tuning:** standard

Nothing here was measured from audio. **user** was chosen or approved by ear (a loop as a whole; its numbers are estimates), **researched** comes from reviews and interviews, **guessed** is inferred.

## Signature moves

1. R&B and soul at the core, with hip-hop-built beats under a soft, smooth voice - always - whole song - researched
2. A late backbeat over steady time - always - every groove - user; 20..30 ms guessed
3. A round synth bass that ducks under the kick - always - every section - user
4. Extended chords (maj9, m9, 11, 13) on soft electric piano over a wide pad, four chords going round - always - whole song - user (number guessed)
5. A short two-bar hook, answered or following the chords, in place of a voice - often - from the second half of a section - user (number guessed)

## The two vibes

| | Hazy | Bounce | Evidence |
|---|---|---|---|
| Tempo | 70..80 | 100..112 | user (ranges guessed) |
| Drums | broken kick, snare with clap and snap, swung 16th hats | four on the floor, clap, open hat on the off-beats | user; disco lean researched |
| Bass | long, syncopated, glides | short 16ths with octave jumps | user, guessed |
| Keys | two held chords a bar | five short stabs a bar | user, guessed |
| Guitar | none | muted 16th chops, one take each side | user; plucks researched |

## How the parts lock together

| Id | Target | Evidence | Do this | Heard in |
|----|--------|----------|---------|----------|
| `kick.on_chugs` | - | unknown | | |
| `bass.follows` | - | guessed | bass has its own line with the kick | |
| `stops.per_8_bars` | - | guessed | bounce: one bar, once, where the kick drops out for half the bar and the open hat rests; the closed hat keeps going | bounce |
| `technique.changes` | - | unknown | | |
| `lead.part` | - | researched | the voice; instruments leave it room | all |
| `accents.shared` | - | guessed | bass and kick on the downbeat | all |
| `space.role` | - | guessed | the hook rests while the chords move; the pad holds under | all |

## How they write songs

| Habit | Target | How often | Where | Evidence |
|-------|--------|-----------|-------|----------|
| Form: keys or groove alone first, hook from the second half | 4..8 bars before the hook | usual | opening | guessed |
| Tempo and meter: two usual ranges, no odd meters or half-time switches | 70..80 or 100..112 | usual | whole song | user (ranges guessed) |
| Riffs and motifs: a two-bar call, answered, or a one-bar figure that moves with the chords | 1..2 bars | often | hook | guessed |
| Dynamics: layers enter after four bars; bounce thins to half a bar of kick once | - | often | second section | guessed |
| Melody: short phrases with space between them, repeated | - | often | hook | guessed |
| Harmony: hazy, for example `Dmaj9 C#m7 F#m9 E11` | - | often | verse | user |
| Harmony: bounce, for example `Fm9 Bb13 Ebmaj9 Abmaj7` (ii V I IV) | - | often | verse, chorus | user |
| Texture: room on keys, hook and snare; the bass dry and centred | - | always | | guessed |

## What they avoid

- Unknown

## Sources

Reviews and interviews about the inspired-by band, and listening notes.

<!-- lorekit-record
key: influences::pop-soul/drums
tags: ["influence","influence::pop-soul/drums"]
-->
# Pop soul drums

Inspired by bands like Phlake.

**Typical tempo:** 70..80 hazy, 100..112 bounce · **Meters:** 4/4

**Records:** `grooves` (5) · `fills` (2); no polyrhythms, no cymbal record

## Identifies them most

1. `snare.timing_ms` - the backbeat sits a little late
2. `groove.backbeat` - snare or clap on 2 and 4, layered
3. `kick.per_bar` - hazy: a broken kick; bounce: every beat
4. `cymbal.open_hats` - bounce: open hat on every off-beat from the second section

## Characteristics

| Id | Target | Evidence | Do this | Examples |
|----|--------|----------|---------|----------|
| `rhythm.feel` | - | guessed | straight 8ths, swung 16ths in the hats | grooves |
| `rhythm.offbeat` | - | unknown | | |
| `rhythm.triplets` | - | unknown | | |
| `groove.halftime` | - | guessed | - | |
| `groove.backbeat` | 0.9..1 | user, researched (number guessed) | 2 and 4 | grooves |
| `kick.per_bar` | 3..4 | user (number guessed) | hazy 3..4 broken, bounce 4 | grooves |
| `kick.offbeat` | - | guessed | hazy: the `a` of 1 and the `e` of 1 | grooves |
| `kick.bursts` | - | unknown | | |
| `kick.riff` | - | guessed | kick under the bass downbeats | |
| `snare.ghosts` | - | unknown | | |
| `snare.ghost_velocity` | - | unknown | | |
| `snare.flams_rolls` | - | unknown | | |
| `snare.timing_ms` | 20..30 | user (number guessed) | snare and clap late, kick on time | grooves |
| `cymbal.ride` | - | guessed | - | |
| `cymbal.ride_lift` | - | unknown | | |
| `cymbal.open_hats` | - | user, guessed | hazy: now and then; bounce: every off-beat | grooves, fills |
| `cymbal.hat_accents` | - | guessed | loud on the beat, very soft between | grooves |
| `cymbal.accents` | - | unknown | | |
| `cymbal.stacks` | - | unknown | | |
| `cymbal.timekeeper` | - | guessed | closed hat in 16ths | grooves |
| `fills.per_8_bars` | - | guessed | few, at the end of four or eight bars | fills |
| `fills.length` | - | guessed | half a beat to a beat | fills |
| `fills.speed` | - | guessed | hat rolls in 32nds, claps in 16ths | fills |
| `fills.phrase_end` | - | guessed | | fills |
| `fills.linear` | - | unknown | | |
| `fills.kick_hands` | - | unknown | | |
| `fills.toms` | - | unknown | | |
| `fills.snare` | - | unknown | | |
| `fills.cymbals` | - | unknown | | |
| `fills.drums` | - | unknown | | |
| `fills.landing` | - | unknown | | |
| `rhythm.cross_limb` | - | unknown | | |
| `meter.odd` | - | unknown | | |
| `rhythm.variation` | - | unknown |  | |
| `rhythm.cross_bars` | - | unknown |  | |
| `rhythm.cross_grouping` | - | unknown |  | |
| `rhythm.cross_beats` | - | unknown |  | |
| `density.per_bar` | - | unknown |  | |
| `space.rests` | - | unknown |  | |
| `dynamics.velocity_sd` | - | unknown |  | |
| `timing.ms` | - | unknown |  | |
| `sections.lift` | - | unknown |  | |
| `sections.description` | - | guessed | hazy adds a shaker halfway; bounce adds open hats and shaker after four bars | |
| `role.parts` | - | guessed | a steady bed under the voice; the backbeat carries the groove | |
| `signature.moves` | - | guessed | layered late backbeat: snare with clap | |
| `signature.avoid` | - | unknown |  | |

## Sound (no note measure checks this)

Dry modern R&B kit for hazy; a house-style 909 kick, snare and clap for bounce. A finger snap with the
backbeat (hazy) and a shaker in 8ths or 16ths from the second section belong to the sound; a drum grid has no
lane for either.

<!-- lorekit-record
key: influences::pop-soul/drums/grooves
tags: ["influence","influence::pop-soul/drums","origin::original"]
-->
## Hazy, first half · 76, slow, broken kick (swung 16ths: move the hat's `e` and `a` about 30 ms late)
```drum-grid
meter: 4/4
step: 1/16
velocity: x=100-110 o=68-80
velocity.kick: X=108-116 x=88-96
velocity.hat_closed: x=88-104 o=54-68 g=26-40
velocity.side_stick: o=44-50
timing.snare: +27..+33
timing.clap: +24..+30
hat_closed | xgog xgog xgog xgog | xgog xgog xgog xgog |
snare      | .... x... .... x... | .... x... .... x... |
clap       | .... o... .... o... | .... o... .... o... |
side_stick | .... .... .... ...o | .... .... .... ...o |
kick       | X... ...x ..x. .... | X..x .... ..x. ...x |
```

## Hazy, fourth bar · turnaround with an open hat
```drum-grid
meter: 4/4
step: 1/16
velocity: x=100-110 o=68-80
velocity.kick: X=108-116 x=88-96
velocity.hat_closed: x=88-104 o=54-68 g=26-40
timing.snare: +27..+33
timing.clap: +24..+30
hat_closed | xgog xgog xg.g xgrr |
hat_open   | .... .... ..o. .... |
snare      | .... x... .... x... |
clap       | .... o... .... o... |
kick       | X..x .... ..x. ...x |
```

## Bounce, verse · 106, four on the floor, late clap
```drum-grid
meter: 4/4
step: 1/16
velocity: x=94-108 o=68-80
velocity.kick: x=108-116
velocity.hat_closed: o=50-78 g=30-46
timing.clap: +17..+23
timing.snare: +19..+25
hat_closed | og.o og.o og.o og.o |
clap       | .... x... .... x... |
snare      | .... o... .... o... |
kick       | x... x... x... x... |
```

## Bounce, chorus · open hat on the off-beats
```drum-grid
meter: 4/4
step: 1/16
velocity: x=94-108 o=68-80
velocity.kick: x=108-116
velocity.hat_closed: o=50-78 g=30-46
velocity.hat_open: o=72-80
timing.clap: +17..+23
timing.snare: +19..+25
hat_closed | og.o og.o og.o og.o |
hat_open   | ..o. ..o. ..o. ..o. |
clap       | .... x... .... x... |
snare      | .... o... .... o... |
kick       | x... x... x... x... |
```

## Bounce, breath · the kick drops out for half a bar, once
```drum-grid
meter: 4/4
step: 1/16
velocity: x=94-108 o=68-80
velocity.kick: x=108-116
velocity.hat_closed: o=50-78 g=30-46
timing.clap: +17..+23
timing.snare: +19..+25
hat_closed | og.o og.o og.o og.o |
clap       | .... x... .... x... |
snare      | .... o... .... o... |
kick       | x... x... .... .... |
```

<!-- lorekit-record
key: influences::pop-soul/drums/fills
tags: ["influence","influence::pop-soul/drums","origin::original"]
-->
## Hat roll · hats, half a beat, 32nds, end of four bars (hazy)
```drum-grid
meter: 4/4
step: 1/32
velocity: x=88-104 o=54-72 g=30-44
timing.snare: +27..+33
hat_closed | x.g.o.g. x.g.o.g. x.g.o.g. x.g.ggoo |
snare      | ........ x....... ........ x....... |
kick       | x....... ........ ....x... ........ |
```

## Clap pickup · claps, half a beat, 16ths, into the last hit (bounce)
```drum-grid
meter: 4/4
step: 1/16
velocity: x=94-108 o=68-80
velocity.kick: x=108-116
timing.clap: +17..+23
hat_closed | og.o og.o og.o og.. |
clap       | .... x... .... x.ox |
kick       | x... x... x... x... |
```

<!-- lorekit-record
key: influences::pop-soul/bass
tags: ["influence","influence::pop-soul/bass"]
-->
# Pop soul bass

Inspired by bands like Phlake.

**Records:** `riffs` (6); no fill record

## Identifies them most

1. `synth.soft` / `synth.heavy` - synth bass everywhere
2. `lock.kick` - lands with the kick on the downbeat and ducks under it
3. `register.octaves` - bounce jumps the octave; hazy sits long with a syncopated push

## Characteristics

| Id | Target | Evidence | Do this | Examples |
|----|--------|----------|---------|----------|
| `rhythm.feel` | - | guessed | 16th syncopation | riffs |
| `rhythm.offbeat` | - | unknown | | |
| `rhythm.triplets` | - | unknown | | |
| `rhythm.variation` | - | guessed | the same figure on every chord, adjusted at the chord's colour | riffs |
| `lock.kick` | - | user, guessed | downbeat with the kick, ducked about 7 dB | riffs |
| `lock.guitar` | - | guessed | independent of the guitar | |
| `synth.soft` | 1 | user | synth bass | |
| `synth.heavy` | 1 | user | synth bass | |
| `synth.layered` | - | guessed | - | |
| `register.low` | - | guessed | roots between about Ab1 and G2 | riffs |
| `register.octaves` | - | user, guessed | bounce: several a bar | riffs |
| `length.short` | - | guessed | bounce short; hazy long | riffs |
| `slides.per_8_bars` | - | guessed | hazy: glide between notes | |
| `fills.per_8_bars` | - | unknown | | |
| `fills.length` | - | unknown | | |
| `notes.root` | - | guessed | root and octave, then 5th, then 6th or b7 | riffs |
| `technique.hand` | - | guessed | synth, no hand | |
| `technique.ghosts` | - | unknown | | |
| `tone.sound` | - | user, guessed | round synth pluck with light drive so it is heard on small speakers | |
| `rhythm.cross_bars` | - | unknown |  | |
| `rhythm.cross_grouping` | - | unknown |  | |
| `rhythm.cross_beats` | - | unknown |  | |
| `density.per_bar` | - | unknown |  | |
| `space.rests` | - | unknown |  | |
| `dynamics.velocity_sd` | - | unknown |  | |
| `timing.ms` | - | unknown |  | |
| `sections.lift` | - | unknown |  | |
| `sections.description` | - | guessed | the same line all the way | |
| `role.parts` | - | guessed | the only low part besides the kick | |
| `signature.moves` | - | guessed | hazy glides into the next note; bounce ends the bar on the octave | |
| `signature.avoid` | - | unknown |  | |

<!-- lorekit-record
key: influences::pop-soul/bass/riffs
tags: ["influence","influence::pop-soul/bass","origin::original"]
-->
## Hazy line, major · long root, push, fifth
```note-grid
meter: 4/4
step: 1/16
chords: Dmaj7
velocity: x=86-92 X=102-106
bass | 1X:slide - - - - - . 1 . . 5 - - - 1 - |
```

## Hazy line, minor · up to the third at the end
```note-grid
meter: 4/4
step: 1/16
chords: C#m7
velocity: x=86-92 X=102-106
bass | 1X:slide - - - - - . 1 . . 5 - - - 3 - |
```

## Hazy line, walking off the chord
```note-grid
meter: 4/4
step: 1/16
chords: F#m7 E7
velocity: x=86-92 X=102-106
bass | 1'X:slide - - - - - . 1' . . 5' - - b7 5 - | 1'X:slide - - - - - . 1' . . 5' - - 1' - - |
```

## Bounce line, minor · octave jumps with a flat seventh
```note-grid
meter: 4/4
step: 1/16
chords: Fm7
velocity: x=84-104 X=110-114
bass | 1'X . . 1' . . 1'' . 1' . . 5' . b7' 1'' - |
```

## Bounce line, dominant
```note-grid
meter: 4/4
step: 1/16
chords: Bb7
velocity: x=84-104 X=110-114
bass | 1X . . 1 . . 1' . 1 . . 5 . b7 1' - |
```

## Bounce line, major · sixth in place of the seventh
```note-grid
meter: 4/4
step: 1/16
chords: Ebmaj7 Abmaj7
velocity: x=84-104 X=110-114
bass | 1X . . 1 . . 1' . 1 . . 5 . 6 1' - | 1X . . 1 . . 1' . 1 . . 5 . 6 1' - |
```

<!-- lorekit-record
key: influences::pop-soul/guitar
tags: ["influence","influence::pop-soul/guitar"]
-->
# Pop soul guitar

Inspired by bands like Phlake.

**Records:** `riffs` (4). Bounce only: hazy has no guitar.

## Identifies them most

1. short muted chops on off-beat 16ths
2. three notes, high up
3. two takes, one each side

## Characteristics

| Id | Target | Evidence | Do this | Examples |
|----|--------|----------|---------|----------|
| `rhythm.feel` | - | guessed | 16ths, lightly swung | riffs |
| `rhythm.offbeat` | - | user, guessed | almost every chop off the beat | riffs |
| `rhythm.triplets` | - | unknown | | |
| `rhythm.variation` | - | guessed | one figure, moved through the chords | riffs |
| `riff.shapes` | - | guessed | the top three notes of each chord | riffs |
| `riff.palm_mutes` | - | user, guessed | muted or staccato | |
| `riff.open_chugs` | - | guessed | - | |
| `chords.voicing` | - | guessed | 3rd, 5th, 7th or 9th up high | riffs |
| `register.low` | - | guessed | - | |
| `picking.style` | - | unknown | | |
| `articulation.slides` | - | unknown | | |
| `articulation.bends` | - | unknown | | |
| `articulation.legato` | - | unknown | | |
| `articulation.harmonics` | - | unknown | | |
| `lead.share` | - | guessed | rhythm only here | |
| `fills.per_8_bars` | - | unknown | | |
| `layer.second_guitar` | - | user, guessed | the same part again, panned opposite | |
| `layer.speed` | - | unknown | | |
| `tone.sound` | - | guessed | clean, small amp, little room | |
| `rhythm.cross_bars` | - | unknown |  | |
| `rhythm.cross_grouping` | - | unknown |  | |
| `rhythm.cross_beats` | - | unknown |  | |
| `density.per_bar` | - | unknown |  | |
| `space.rests` | - | unknown |  | |
| `dynamics.velocity_sd` | - | unknown |  | |
| `timing.ms` | - | unknown |  | |
| `sections.lift` | - | unknown |  | |
| `sections.description` | - | guessed | one figure in every section | |
| `role.parts` | - | guessed | rhythm colour above the keys | |
| `signature.moves` | - | guessed | the same chops from two takes, one each side | |
| `signature.avoid` | - | unknown |  | |

<!-- lorekit-record
key: influences::pop-soul/guitar/riffs
tags: ["influence","influence::pop-soul/guitar","origin::original"]
-->
## Off-beat chops on a minor ninth
```note-grid
meter: 4/4
step: 1/16
chords: Fm9
velocity: X=80-84 x=72-78 o=56-68 g=42-50
guitar | . b3''+5''+b7'':mute . b3''+5''+b7''g:mute . . b3''+5''+b7''X:mute . . b3''+5''+b7''o:mute . b3''+5''+b7'':mute . . . b3''+5''+b7''o:mute |
```

## The same on a thirteenth
```note-grid
meter: 4/4
step: 1/16
chords: Bb13
velocity: X=80-84 x=72-78 o=56-68 g=42-50
guitar | . b7'+3''+6'':mute . b7'+3''+6''g:mute . . b7'+3''+6''X:mute . . b7'+3''+6''o:mute . b7'+3''+6'':mute . . . b7'+3''+6''o:mute |
```

## On a major ninth
```note-grid
meter: 4/4
step: 1/16
chords: Ebmaj9
velocity: X=80-84 x=72-78 o=56-68 g=42-50
guitar | . 3'+5'+7':mute . 3'+5'+7'g:mute . . 3'+5'+7'X:mute . . 3'+5'+7'o:mute . 3'+5'+7':mute . . . 3'+5'+7'o:mute |
```

## On a major seventh
```note-grid
meter: 4/4
step: 1/16
chords: Abmaj7
velocity: X=80-84 x=72-78 o=56-68 g=42-50
guitar | . 7'+3''+5'':mute . 7'+3''+5''g:mute . . 7'+3''+5''X:mute . . 7'+3''+5''o:mute . 7'+3''+5'':mute . . . 7'+3''+5''o:mute |
```

<!-- lorekit-record
key: influences::pop-soul/piano
tags: ["influence","influence::pop-soul/piano"]
-->
# Pop soul electric piano

Inspired by bands like Phlake.

No patterns: piano has no grid converter yet.

## Identifies them most

1. extended chords in close four-note shapes without the root
2. hazy: a lightly rolled chord on 1 held about two beats, a softer one on the `and` of 3
3. bounce: short stabs on 1, the `a` of 1, the `a` of 2, the `and` of 3 and the `and` of 4

## Characteristics

| Id | Target | Evidence | Do this | Examples |
|----|--------|----------|---------|----------|
| `rhythm.feel` | - | guessed | behind the hats, never pushed | |
| `rhythm.offbeat` | - | guessed | bounce: mostly off the beat | |
| `rhythm.triplets` | - | unknown | | |
| `rhythm.variation` | - | guessed | the same rhythm on every chord | |
| `voicing.notes` | - | guessed | 3rd, 5th, 7th, 9th | |
| `voicing.inversions` | - | guessed | top note moves as little as it can | |
| `hands.left` | - | guessed | nothing: the bass has the roots | |
| `hands.split` | - | unknown | | |
| `arpeggios.share` | - | guessed | rolled, not arpeggiated | |
| `runs.per_8_bars` | - | unknown | | |
| `pedal.changes` | - | unknown | | |
| `register.range` | - | unknown | | |
| `tone.sound` | - | user, guessed | soft, dark electric piano with chorus; a wide pad an octave up | |
| `rhythm.cross_bars` | - | unknown |  | |
| `rhythm.cross_grouping` | - | unknown |  | |
| `rhythm.cross_beats` | - | unknown |  | |
| `density.per_bar` | - | unknown |  | |
| `space.rests` | - | unknown |  | |
| `dynamics.velocity_sd` | - | unknown |  | |
| `timing.ms` | - | unknown |  | |
| `sections.lift` | - | unknown |  | |
| `sections.description` | - | guessed | the same chords; the pad and hook join in the second section | |
| `role.parts` | - | guessed | holds the harmony under the voice | |
| `signature.moves` | - | guessed | soft second hit on the and of 3 (hazy) | |
| `signature.avoid` | - | unknown |  | |

## The hook

Stands in for the voice on a soft electric piano. Hazy: a two-bar call that climbs to the 9th or 11th and is
answered higher. Bounce: a one-bar figure that moves with each chord.
