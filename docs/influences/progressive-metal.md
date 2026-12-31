<!-- reaper-mcp plugin contribution. Each record below becomes a built-in LoreKit record once the maintainer publishes it. -->

<!-- lorekit-record
key: influences::progressive-metal/composition
tags: ["influence","influence::progressive-metal/composition"]
-->
# Progressive metal composition

Inspired by bands like TesseracT, Monuments, Sleep Token, Animals as Leaders, Periphery and Vola.

A style: a shared core plus named directions, described by sound. A part commits to one direction or a deliberate mix; don't average them. It grows through refine-by-ear rounds.

**Directions:** `elastic half-time` (leading, the default) · `bouncing riff, open chorus` · `synth-wide sing-along` · `scream-to-soar whiplash` · `thumped instrumental fusion` · `hushed pop to crushing drop`

**Lead part:** guitar riff, then drums, bass, layers, voice (`hushed pop to crushing drop` starts from the voice) · **Tempo:** by direction · **Meters:** 4/4 pulse, with other groupings over it · **Tuning:** low, from a dropped 6-string to 8-string or baritone

## Shared core

| Trait | Evidence |
|-------|----------|
| Mixes soft ambient parts with hard ones and keeps going back and forth between them | user, by ear |
| A low, percussive, rhythm-first riff (palm mutes, staccato or thumb slaps against open notes) | researched |
| Rhythm is a hook: syncopation or odd groupings over a pulse the listener can still find (usually 4/4) | researched; thinnest for `scream-to-soar whiplash` |
| Heavy against open inside one song | researched; weakest in `thumped instrumental fusion`, where density and texture change more than weight |
| A long, singable or lyrical line (voice or lead) over the busy rhythm, at least in parts | researched |
| Kick and low end locked to the riff | researched for some directions, guessed for others |

Not core (differs by direction): a singer, a bass player, independent bass lines, screams, verse-chorus form, song length, tempo, string count.

## Directions

Unless a direction says otherwise, its frequencies are guessed. A `-` or "unknown" is no limit.

### elastic half-time (leading)

A low syncopated riff restarts on every downbeat over a wide half-time pulse; ghost-laced drums, percussive bass, clean high space against the weight. **Tempo:** 105..130 · **Meters:** 4/4 pulse, odd-length riffs over it, some odd bars · **Tuning:** low 7-string

**Signature moves**

1. A low syncopated riff restarts on every downbeat over a steady half-time pulse, with a turn at the phrase end - usual (a slight preference) - heavy verses, riff sections - user, by ear. Now and then: a riff of odd length that loops over the barline and snaps back at the phrase end - researched
2. Heavy against spacious, back and forth through the song: clean or ambient layers that drop out so a riff hits, then return - section changes, breakdowns, outros - user; researched
3. Clean, soaring vocal lines over the groove; chorus opens up, screams sparing - choruses - researched
4. Funk inside the metal: dead notes, pops and slap reinforcing the riff - some grooves and verses - researched

**How the parts lock together**

| Id | Target | Evidence | Do this |
|----|--------|----------|---------|
| `kick.on_chugs` | 0.7..0.9 | guessed | Kick follows the palm-muted riff; snare and cymbal hold the pulse |
| `bass.follows` | 0.7..0.9 | researched (number guessed) | Bass reinforces the riff, fills gaps with dead notes and pops |
| `stops.per_8_bars` | - | unknown | Stop-start figures occur; no count |
| `technique.changes` | - | unknown | Open and palm-muted staccato mixed |
| `lead.part` | - | researched (chorus guessed) | Riff drives; voice leads choruses |
| `accents.shared` | - | guessed | Kick, bass, guitar hit riff accents together; mark the loop point |
| `space.role` | - | guessed | In soft parts bass or clean guitar carries, others thin |

**How they write songs**

| Habit | Target | How often | Where | Evidence |
|-------|--------|-----------|-------|----------|
| Form: length and order | 4..7 min; not tied to verse-chorus | usual | song | researched |
| Form: growth | loop a short idea until the next section suggests itself; long ambient outros or segues | sometimes | long songs, endings | researched |
| Harmony | low pedal riff on the open strings; near-dissonance against uplifting melodic sections | usual / some | heavy / choruses | guessed / researched |
| Harmony: key, chord movement | unknown | - | - | unknown |
| Tempo and meter | find a pulse you can nod to; write by feel | usual | everywhere | researched |
| Riffs and motifs | ideas reused and reshaped; early melody amplified later; sometimes a loop whose landing point shifts against the drums | often | riff sections, climax | researched |
| Riffs and motifs: restart | lean to the riff that restarts on every downbeat (a slight preference, not a rule); a carried-over loop is still fine | - | riff sections | user |
| Dynamics and contrast | soft ambient parts and hard ones, going back and forth; waves of tension into soaring refrains | usual | section changes | user; researched |
| Texture | glassy clean guitar, synth pads, electronics; textural leads, long solos avoided | usual | soft parts, under riffs | researched |
| Melody | high clean voice, long lines over busy rhythm; harmonies (contour guessed) | usual | choruses | researched |

**Avoid:** long virtuoso solos, counting-first writing as the goal, burying the lead voice (researched).

### bouncing riff, open chorus

A springy, funk-leaning staccato riff with low chugs and higher melodic notes, a stripped verse, then a wide open-chord chorus with a big sung line.

- **Moves:** verse keeps only the riff's low notes, with rests where the rest was (researched, lesson) · chorus opens to strummed open chords and big clean voice (researched, review) · bridge loaded with breakdowns (researched, review) · a hook of 3..4 notes placed in the right rhythm (researched, interview)
- **Form:** deliberately pop-shaped around complex riffs: riff, verse, chorus, breakdown bridge (researched). Lengths unknown
- **Tempo and meter:** about 105 on one older song (single source); odd cycles made to resolve inside 4/4 phrases by altering the last pass (researched, lesson)
- **Tuning and harmony:** low string dropped well down, avoiding extended-range lows (researched, one review; another source disagrees); Phrygian dominant melody on one song
- **Riffs:** complex riff as source, thinned for verses (researched)
- **Dynamics:** space in verses, weight and width in choruses (researched)
- **Texture:** guitar-and-voice forward; orchestration occasional (researched, one song)
- **Melody:** large soaring choruses; some harsh vocals (researched)
- **Parts:** drums hold 4/4 under the cycle (researched, lesson); kick on the riff (guessed); bass slaps often (researched, listener review) and carries the thinned pulse (researched, lesson)

### synth-wide sing-along

Grooving down-tuned riffs under a soft, clean, melancholy-to-grand voice and thick synths; odd on the inside, a plain pop song on the outside.

- **Moves:** guitar and bass in another grouping while the drums keep a near-straight 4/4 (researched, interview) · big "majestic" chorus, synth-laden (researched) · simple melody in a complex setting that would work on acoustic guitar (researched, interview) · heavy riffs used sparingly in the poppier songs (researched, reviews)
- **Form:** intro, verse, chorus (researched). Lengths about 4 min (guessed)
- **Tempo and meter:** tempo unknown; e.g. a 7/8 figure four times with the last pass cut to fit 8 bars of 4/4 (researched, lesson on one song; a reviewer hears that song as 3/4)
- **Tuning and harmony:** 7-string, lower (researched); a chorus key lift on one song
- **Riffs:** built from odd-grouping method; a chorus may carry the main riff (researched, one song)
- **Dynamics:** airy synth passages against djent weight (researched)
- **Texture:** keyboards fill space and sometimes lead quiet parts; electronic percussion and vocal layers (researched)
- **Melody:** clean soaring lead voice, hooks throughout; screams rare (researched)
- **Parts:** one guitar plus keys; drums often programmed at demo stage (researched); bass can lead a groove (researched, one song)

### scream-to-soar whiplash

Dense syncopated low riffing that flips between screams and huge clean choruses, with orchestral and synth colour and long songs that keep turning.

- **Moves:** screamed riff section into a big sung chorus (researched; not fixed, some songs flip it) · orchestral or synth outro (researched, frequent on one album) · a sharp detour, e.g. jazz break with sax, then back over blast beats (researched, one song) · a motif from an earlier song brought back (researched)
- **Form:** about 5..12 min on one album; length checked only after arranging (researched)
- **Tempo and meter:** tempo unknown (one listing 125); polyrhythm and odd time (researched, reviews, no specific figures)
- **Tuning:** often a dropped 6-string; also dropped 7-string, 8-string, and very low baritone doubled by 5-string bass (researched)
- **Harmony:** unknown
- **Riffs:** palm-muted, down-tuned, polyrhythmic (researched)
- **Dynamics:** wide and abrupt, from synth-pop softness to blasting (researched)
- **Texture:** orchestration and synths over a full band (researched)
- **Melody:** voice arranged as an equal part, with room left for it; a section may be chosen as the chorus and rebuilt to be sung on (researched, interviews)
- **Parts:** kick on the riff (guessed); busy drums up to blasts (researched in part); bass doubles (researched only for the baritone album)

### thumped instrumental fusion

No voice: two extended-range guitars thump, slap and pick clean-edged patterns over virtuoso, grooving drums, with jazz-fusion colour and electronics.

- **Moves:** bass-style thumb thumping as riff and percussion (researched) · groupings of five, including quintuplets (researched, drummer interview) · lead lines answered by dense chord melodies (researched) · low gain so every low note reads (researched, one album)
- **Form:** riffs collected, then joined with transitions, cut or extended; about 4..5.5 min (researched)
- **Tempo and meter:** moderate, polyrhythms against the quarter note (researched); about 115..150 on listing sites (unverified); a short bar inserted among 4/4 bars (researched)
- **Tuning and harmony:** 8-string; jazz-fusion harmony (researched); keys unknown
- **Riffs:** the pattern's own accents set the rhythm (researched); drums written around the guitar, now and then the other way round (researched)
- **Dynamics:** mellow interludes and slow atmospheric openings against frantic passages (researched, reviews)
- **Texture:** synths, electronic drums, loops and ambient delays; Latin and dance-pop colours on one album (researched)
- **Melody:** lyrical lead lines in place of a singer; less shred on the later album (researched)
- **Parts:** no bass player, the guitars cover the low end (researched); studio bass exists on some recordings; drums loose and felt, not rigidly quantized (researched, one album)

### hushed pop to crushing drop

A sung pop or R&B line over sparse piano, pads and electronics, growing into a slow, heavy drop where the low end moves as one and the drums chatter with small detail.

- **Moves:** hard soft-to-heavy contrast, often with the heavy part late (researched) · bass follows kick and guitars (user) · synth and real bass combined, soft parts often synth bass (user) · polyrhythms more than you'd expect, many small fast fills, lots of small crashes and hats (user) · pop, R&B or trap delivery against djent-style metal (researched)
- **Form:** soft start, gradual build, late heavy section; sometimes a separate outro; 2.5..8.5 min (researched)
- **Tempo and meter:** about 75..175 as listed, some double or half counts (unverified); mostly 4/4, half-time grooves, occasional 3/4 or 6/4 (researched)
- **Tuning and harmony:** 8-string or baritone; minor and Phrygian centres, short chord loops (researched, single examples)
- **Riffs:** a small soft motif can open and seed the song (researched)
- **Dynamics:** drop to near nothing, then switch (researched)
- **Texture:** synth pads, piano, electronic beats and triggers, layers by section (researched)
- **Melody:** the voice leads; drums accent its syllables and fill between lines (researched); contour unknown
- **Parts:** kick on the chugs (researched, number guessed)

## Still open

- No audio or MIDI measured; no lock number is measured.
- Tempo, keys and meters of the five newer directions are thin or unverified.
- Drum, bass, guitar patterns exist only for `elastic half-time`.

## Sources

Interviews, album reviews, lessons and reference pages about the inspired-by bands (2026), and listening notes. Nothing was measured from recordings or MIDI, and most numbers are guesses.

<!-- lorekit-record
key: influences::progressive-metal/drums
tags: ["influence","influence::progressive-metal/drums"]
-->
# Progressive metal drums

Inspired by bands like TesseracT.

**Direction:** *Elastic half-time* (the only one so far) · **Tempo:** 95..156 · **Meters:** 4/4, 6/8, odd cycles

**Records:** `grooves` (6) · `fills` (8) · `polyrhythms` (2) · `cymbals` (2)

## Shared core (guessed)

Kick tied to the riff; a pulse the listener can find under odd figures; hard contrast between heavy and soft sections.

## Identifies them most

1. `snare.ghosts` - ghost-laced grooves: soft 16ths around the backbeat
2. `rhythm.cross_grouping` - dotted 8ths (3) or five-note cells against a quarter pulse
3. `groove.halftime` - wide half-time, backbeat on 3, syncopated kick
4. `dynamics.velocity_sd` - hard backbeat against near-silent ghosts
5. `cymbal.stacks` - splash, china and stack punctuation

## Characteristics (Elastic half-time)

| Id | Target | Evidence | Do this |
|----|--------|----------|---------|
| `rhythm.offbeat` | 0.25..0.45 | guessed | kick and ghosts on e and a |
| `rhythm.triplets` | 0..0.15 | researched (number guessed) | straight base; triplets in fills |
| `rhythm.variation` | 0.7..1 | guessed | change ghosts and kick bar to bar |
| `rhythm.cross_bars` | - | researched | only under a looping riff; a restarting riff stays inside the bar |
| `rhythm.cross_grouping` | 3..5 | researched | 3 or 5 |
| `rhythm.cross_beats` | 3..20 | guessed | run 1-5 bars or cut at the phrase |
| `rhythm.feel` | - | researched | straight, half-time |
| `density.per_bar` | 14..22 | guessed | busy from detail |
| `space.rests` | 0.15..0.35 | guessed | gaps in clean sections |
| `dynamics.velocity_sd` | 25..35 | researched (number guessed) | ghosts 22-40, accents 114-127 |
| `timing.ms` | - | unknown | |
| `sections.lift` | 0.9..1.2 | guessed | bigger through cymbals and space |
| `sections.description` | - | researched (details guessed) | ghosted verse, big half-time chorus, light clean parts |
| `role.parts` | - | researched (details guessed) | grows from the riff, pulse stays readable |
| `signature.moves` | - | researched | ghost grooves, paradiddle passages, 3:4 splash groove, five-stroke kick |
| `signature.avoid` | - | guessed | constant double kick, blast beats, unghosted plain rock beat |
| `groove.halftime` | 0.5..0.9 | researched (number guessed) | backbeat on 3 |
| `groove.backbeat` | 0..0.3 | guessed | 2 and 4 rarely |
| `kick.per_bar` | 4..7 | guessed | syncopated singles and pairs |
| `kick.offbeat` | 0.3..0.55 | guessed | off the 8th grid |
| `kick.bursts` | 0..2 | guessed | rare |
| `kick.riff` | - | guessed | follow the riff accents |
| `snare.ghosts` | 3..6 | researched (number guessed) | any 16th, doubles too |
| `snare.ghost_velocity` | 24..36 | guessed | very soft |
| `snare.flams_rolls` | 0..3 | guessed | occasional |
| `snare.timing_ms` | - | unknown | |
| `cymbal.ride` | 0.2..0.6 | guessed | hats in verses, ride/bell in choruses |
| `cymbal.ride_lift` | 0..0.8 | guessed | ride in the second section |
| `cymbal.open_hats` | 0..0.5 | guessed | short openings |
| `cymbal.hat_accents` | 0.1..0.45 | guessed | accented quarters, soft taps |
| `cymbal.accents` | 0.5..3 | researched (number guessed) | splash and bell |
| `cymbal.stacks` | 0.5..2 | researched (number guessed) | china, stack, splash |
| `cymbal.timekeeper` | - | researched (mapping guessed) | foot hat quarters under ride or splash |
| `fills.per_8_bars` | 1..2.5 | guessed | transitions, some inside phrases |
| `fills.length` | 1..4 | guessed | 1-2 beats usual |
| `fills.speed` | 4..7 | researched (number guessed) | 16ths, triplets, short 32nds |
| `fills.phrase_end` | 0.5..0.8 | guessed | end of 4 or 8 bars |
| `fills.linear` | 0.35..0.7 | researched (number guessed) | linear figures |
| `fills.kick_hands` | 0.5..0.8 | researched (number guessed) | L-K-R figures |
| `fills.toms` | 0.3..0.7 | guessed | 3-4 drums |
| `fills.snare` | 0.1..0.4 | guessed | short bursts |
| `fills.cymbals` | 0.1..0.4 | guessed | splash or china inside |
| `fills.drums` | 2..4 | guessed | |
| `fills.landing` | 0.3..0.7 | guessed | crash, or just resume |
| `rhythm.cross_limb` | - | researched | kick or right hand against quarters |
| `meter.odd` | - | researched | mixed x/8 cycles |

## Sound (no note measure checks this)

Snappy, weighty snare, wide dynamic range; china, 10" splash, trash stacks.

## Sources

Interviews, album reviews, lessons and reference pages about the inspired-by bands (2026), and listening notes. Nothing was measured from recordings or MIDI, and most numbers are guesses.

<!-- lorekit-record
key: influences::progressive-metal/drums/fills
tags: ["influence","influence::progressive-metal/drums","origin::original"]
-->
## Splash exit · elastic half-time, linear, 2 beats, 16ths, end of verse

```drum-grid
meter: 4/4
step: 1/16
velocity: X=114-124 x=92-108 g=24-38
hat_closed | x.x. x.x. .... .... |
snare      | ..g. X..g Xg.. .g.. |
tom_high   | .... .... .... x... |
splash     | .... .... .... ..x. |
kick       | X..x ..x. ..xx ...x |
```

## Five-note cell · elastic half-time, linear, 4 beats, 16ths, into a heavy section

```drum-grid
meter: 4/4
step: 1/16
velocity: X=114-124 x=92-108 g=24-38
snare     | Xg.. .Xg. ..Xg .... |
tom_high  | ..x. .... .... .... |
tom_mid   | .... ...x .... .... |
tom_floor | .... .... .... x... |
china     | .... .... .... ...X |
kick      | ...x x... xx.. .xx. |
```

## Singles into L-K-R · elastic half-time, kick-and-hands, 2 beats, 16th triplets, pre-chorus

```drum-grid
meter: 4/4
step: 1/16t
velocity: X=114-124 x=92-108 g=26-40
hat_closed | x..x.. x..x.. ...... ...... |
snare      | ...... X..... xgx... g..... |
tom_high   | ...... ...... ...x.. x..... |
tom_floor  | ...... ...... ...... ..x..x |
kick       | X....x ...x.. ....x. .x..x. |
```

## Rolling triplets · elastic half-time, kick-and-hands, 4 beats, 8th triplets, big turn

```drum-grid
meter: 4/4
step: 1/8t
velocity: X=114-124 x=94-110
snare     | X.. ... x.. ... |
tom_high  | ... x.. ... ... |
tom_mid   | ..x ... ... x.. |
tom_floor | ... ..x ..x ..x |
kick      | .x. .x. .x. .x. |
```

## Last-beat burst · elastic half-time, snare burst, 1 beat, 32nds, phrase end

```drum-grid
meter: 4/4
step: 1/32
velocity: X=116-124 x=92-108 o=64-80 g=26-40
hat_closed | x...x...x...x... x...x...x....... |
snare      | ........X....... ........ooxoooXx |
kick       | X.....x.....x... ....x........... |
```

## Ghost swell · elastic half-time, snare burst with flam, 2 beats, 16ths, into chorus

```drum-grid
meter: 4/4
step: 1/16
velocity: X=116-124 x=92-108 o=62-78 g=24-38
hat_closed | x.x. x.x. .... .... |
snare      | ..g. X..g gggo ogXf |
kick       | X..x ..x. x... x... |
```

## Herta drop · elastic half-time, kick-and-hands, 2 beats, 32nds, breakdown entry

```drum-grid
meter: 4/4
step: 1/32
velocity: X=114-124 x=94-110 g=30-40
hat_closed | x...x...x...x... ................ |
snare      | ........X....... Xx......gg...... |
tom_high   | ................ ....x.......x... |
tom_floor  | ................ .....x.......x.. |
china      | ................ ..............X. |
kick       | X.....x.....x... ..xx..xx..xx...x |
```

## Stack stabs · elastic half-time, cymbal accents, 2 beats, 16ths, riff transition

```drum-grid
meter: 4/4
step: 1/16
velocity: X=114-124 x=92-108 g=28-40
hat_closed | x.x. x.x. .... .... |
snare      | ..g. X..g .gg. g..X |
splash     | .... .... X... .x.. |
china      | .... .... ...X ..x. |
kick       | X..x ..x. X..x .xx. |
```

<!-- lorekit-record
key: influences::progressive-metal/drums/cymbals
tags: ["influence","influence::progressive-metal/drums","origin::original"]
-->
## Accented hats · elastic half-time, verse

```drum-grid
meter: 4/4
step: 1/16
velocity: X=106-116 x=72-88 o=50-66 g=24-38
hat_closed | X.oo X.o. X.oo X... | X.o. X.oo X.o. X.o. |
hat_open   | .... .... .... ..x. | .... .... .... .... |
snare      | ..g. .g.g X..g .g.. | .g.. ..g. X.g. .g.g |
kick       | X..x .... ..x. ..x. | X.x. ..x. .... .x.. |
```

## Splash and stack punctuation · elastic half-time, verse or bridge over ride

```drum-grid
meter: 4/4
step: 1/16
velocity: X=114-124 x=88-102 g=24-38
ride   | x.x. x... x.x. x.x. | x.x. x.x. x... ..x. |
splash | .... ..x. .... .... | .... .... ..x. .... |
china  | .... .... .... .... | .... .... .... X... |
snare  | ..g. .g.. X..g .g.g | .g.. ..g. X..g .g.g |
kick   | X... ..x. .... .x.. | X..x .... ..x. X... |
```

<!-- lorekit-record
key: influences::progressive-metal/drums/grooves
tags: ["influence","influence::progressive-metal/drums","origin::original"]
-->
## Ghosted half-time · elastic half-time, verse, half-time
Default verse.

```drum-grid
meter: 4/4
step: 1/16
velocity: x=88-104 g=24-38
velocity.hat_closed: X=108-116 x=78-92 o=48-64
hat_closed | X.o. x.oo X.o. x.o. | X.o. x.o. X.oo x.o. |
snare      | ..g. .g.g X..g .g.g | .g.. g.g. X.g. .gg. |
kick       | X..x ..x. .... .x.. | X.x. .... ...x ..x. |
```

## Wide chorus · elastic half-time, chorus, half-time
Ride over foot quarters.

```drum-grid
meter: 4/4
step: 1/16
velocity: X=114-124 x=88-104 g=24-38
velocity.hat_pedal: x=60-74
crash     | X... .... .... .... | .... .... .... .... |
ride      | .... x.x. x.x. x.x. | x.x. x.x. x.x. .... |
ride_bell | .... .... .... .... | .... .... .... x.x. |
hat_pedal | x... x... x... x... | x... x... x... x... |
snare     | ..g. ...g X..g .g.. | .g.. ..g. X..g g.g. |
kick      | X... ..x. ...x ..x. | X..x ...x .... .x.. |
```

## Riff lock · elastic half-time, heavy, half-time
China quarters; rewrite the kick to the actual riff.

```drum-grid
meter: 4/4
step: 1/16
velocity: X=114-124 x=96-108 g=26-40
china | X... x... X... x... | X... x... X... x... |
snare | .... ..g. X... .g.g | ..g. .... X..g ..g. |
kick  | X.xx ...x ..x. x... | X.xx .x.. x..x .xxx |
```

## Clean section · elastic half-time, soft, half-time
Side stick and bell.

```drum-grid
meter: 4/4
step: 1/16
velocity: x=72-88 o=56-70 g=22-32
ride       | o.o. ..o. o.o. ..o. | o.o. ..o. o.o. ..o. |
ride_bell  | .... x... .... x... | .... x... .... x... |
hat_pedal  | x... x... x... x... | x... x... x... x... |
side_stick | .... .... x... .... | .... .... x... .... |
snare      | ...g .g.. ...g ...g | ..g. .g.. ..g. .g.g |
kick       | o... ...o ..o. .... | o... ..o. .... .o.. |
```

## Seven then six · elastic half-time, verse, odd cycle (7/8 bar)
First half of the cycle.

```drum-grid
meter: 7/8
step: 1/16
velocity: X=110-120 x=88-102 g=24-38
hat_closed | x.x. x.x. x.x. x. |
snare      | ..g. .g.. X..g .g |
kick       | X..x ..x. ...x .. |
```

## Seven then six · elastic half-time, verse, odd cycle (6/8 bar)
Follows the 7/8 bar.

```drum-grid
meter: 6/8
step: 1/16
velocity: X=110-120 x=88-102 g=24-38
hat_closed | x.x. x.x. x... |
hat_open   | .... .... ..o. |
snare      | ..g. .gX. .g.g |
kick       | X..x .... x... |
```

## Downbeat restart lock · elastic half-time, verse or riff section, half-time
Kick restarts with the riff each bar (slightly preferred by ear).

```drum-grid
meter: 4/4
step: 1/16
velocity: X=114-122 x=97-107 g=28-38
velocity.hat_closed: X=104-112 x=56-66
crash      | X... .... .... .... | .... .... .... .... |
hat_closed | ..x. X.x. X.x. X.x. | X.x. X.xx X.x. X.x. |
snare      | ..g. .g.. X..g .g.g | .g.. ..g. X.g. .gg. |
kick       | X..x ..x. x.x. .x.. | X..x ..x. x.x. .x.. |
```

<!-- lorekit-record
key: influences::progressive-metal/drums/polyrhythms
tags: ["influence","influence::progressive-metal/drums","origin::original"]
-->
## Dotted kick · elastic half-time, grouping 3, kick, 3 bars

```drum-grid
meter: 4/4
step: 1/16
velocity: X=114-124 x=92-106 g=24-38
china | x... x... x... x... | x... x... x... x... | x... x... x... x... |
snare | .g.. ..g. X..g .g.. | ...g ..g. X... .g.g | ..g. .g.. X..g ...g |
kick  | x..x ..x. .x.. x..x | ..x. .x.. x..x ..x. | .x.. x..x ..x. .x.. |
```

## Dotted splash · elastic half-time, grouping 3, right hand over foot hat, 3 bars

```drum-grid
meter: 4/4
step: 1/16
velocity: X=114-124 x=88-102 g=24-38
splash    | x..x ..x. .x.. x..x | ..x. .x.. x..x ..x. | .x.. x..x ..x. .x.. |
hat_pedal | x... x... x... x... | x... x... x... x... | x... x... x... x... |
snare     | ..g. .g.. X..g ..g. | .g.. g... X.g. .g.g | ..g. ..g. X..g .g.. |
kick      | X... .... ..x. .... | X... ..x. .... .x.. | X..x .... ...x ..x. |
```

<!-- lorekit-record
key: influences::progressive-metal/guitar
tags: ["influence","influence::progressive-metal/guitar"]
-->
# Progressive metal guitar

Inspired by bands like TesseracT.

Rows come from the composition record or are guessed.

**Direction:** *Elastic half-time* (the only one so far) · **Tempo:** 105..130 · **Meters:** 4/4 pulse, odd-length riffs

**Records:** `riffs` (5) · `leads` (2)

## Shared core (guessed)

Low extended-range riffs, palm mutes against open accents; a clean or high layer for contrast.

## Identifies them most

1. `riff.shapes` - a low syncopated pedal riff that restarts on each downbeat (now and then an odd-length loop over the pulse)
2. `layer.second_guitar` - high, spacious clean or ambient line over or between riffs
3. `riff.palm_mutes` - tight mutes punctured by ringing accents

## Characteristics (Elastic half-time)

| Id | Target | Evidence | Do this |
|----|--------|----------|---------|
| `rhythm.offbeat` | - | guessed | syncopate |
| `rhythm.triplets` | - | guessed | straight |
| `rhythm.variation` | - | guessed | the loop lands differently each bar |
| `rhythm.cross_bars` | - | researched | restart on the downbeat by default; an odd-length loop now and then |
| `rhythm.cross_grouping` | - | guessed | 10 and 13 tried in the examples |
| `rhythm.cross_beats` | - | guessed | cut at the 4-bar phrase |
| `rhythm.feel` | - | researched | straight over half-time |
| `density.per_bar` | - | guessed | |
| `space.rests` | - | guessed | gaps inside the riff |
| `dynamics.velocity_sd` | - | unknown | |
| `timing.ms` | - | unknown | |
| `sections.lift` | - | unknown | |
| `sections.description` | - | researched (partly guessed) | riff verse, open wide chorus, clean soft parts |
| `role.parts` | - | researched | the riff leads |
| `signature.moves` | - | user, by ear | riff restarting on the downbeat, turn at the phrase end |
| `signature.avoid` | - | researched | long virtuoso solos |
| `riff.shapes` | - | researched (details guessed) | low pedal, b3/b5/b7 accents |
| `riff.palm_mutes` | - | guessed | most low notes muted |
| `riff.open_chugs` | - | guessed | open low string is home |
| `chords.voicing` | - | guessed | root-fifth-octave wide chords in choruses |
| `register.low` | - | researched | low 7-string tunings |
| `picking.style` | - | unknown | |
| `articulation.slides` | - | guessed | mark the loop point |
| `articulation.bends` | - | unknown | |
| `articulation.legato` | - | unknown | |
| `articulation.harmonics` | - | unknown | |
| `lead.share` | - | guessed | |
| `fills.per_8_bars` | - | unknown | |
| `layer.second_guitar` | - | researched | textural, not soloing |
| `layer.speed` | - | guessed | slow lines or dotted-8th arpeggios |
| `tone.sound` | - | researched | glassy cleans against tight gain |

## Sources

Interviews, album reviews, lessons and reference pages about the inspired-by bands (2026), and listening notes. Nothing was measured from recordings or MIDI, and most numbers are guesses.

<!-- lorekit-record
key: influences::progressive-metal/guitar/leads
tags: ["influence","influence::progressive-metal/guitar","origin::original"]
-->
## Slow high line · elastic half-time, over a verse riff
```note-grid
meter: 4/4
step: 1/16
velocity: x=74-86
guitar | 5''' - - - - - b3''' - - - - - 2''' - - - | 1''' - - - - - - - . . . . . . . . |
```

## Dotted-8th clean arpeggio · elastic half-time, soft section
```note-grid
meter: 4/4
step: 1/16
velocity: x=64-80
guitar | 1''' - - 5''' - - 2'''' - - 5''' - - b3'''' - 5''' - | 1''' - - 5''' - - 2'''' - - 5''' - - b7''' - 5''' - |
```

<!-- lorekit-record
key: influences::progressive-metal/guitar/riffs
tags: ["influence","influence::progressive-metal/guitar","origin::original"]
-->
## 13-step loop · elastic half-time, verse
```note-grid
meter: 4/4
step: 1/16
velocity: X=114-124 x=96-108
guitar | 1X - . 1:mute 1:mute . 1:mute . b3X - 1:mute . b7 1X - . | 1:mute 1:mute . 1:mute . b3X - 1:mute . b7 1X - . 1:mute 1:mute . |
```

## Ten-step stab loop · elastic half-time, heavy
```note-grid
meter: 4/4
step: 1/16
velocity: X=114-124 x=96-108
guitar | 1X:mute . 1:mute 1:mute . b5X - . 1:mute . 1X:mute . 1:mute 1:mute . b5X | - . 1:mute . 1X:mute . 1:mute 1:mute . b5X - . 4:slide - b3 1:mute |
```

## Open and mute · elastic half-time, verse
```note-grid
meter: 4/4
step: 1/16
velocity: X=114-124 x=96-108
guitar | 1X:mute . . 1:mute . 1:mute b3X - . . 1:mute . 1:mute 1:mute . b7 | 1X:mute . . 1:mute . 1:mute 4X - . . b3 - 1:mute . 1:mute . |
```

## Wide chords · elastic half-time, chorus
```note-grid
meter: 4/4
step: 1/16
velocity: X=108-118 x=92-102
guitar | 1'+5'+1'' - - - - - - - - - - - - - - - | b7+4'+b7' - - - - - - - b7+4'+b7' - - - - - - - |
```

## Downbeat restart · elastic half-time, verse or riff section
Slightly preferred by ear. Bar 2 is the phrase-end turn.
```note-grid
meter: 4/4
step: 1/16
velocity: X=114-124 x=96-108
guitar | 1X - . 1:mute 1:mute . 1:mute . b3X - 1:mute . b7 1X - . | 1X - . 1:mute 1:mute . 1:mute . b3X - 1:mute . b5:slide - b3 1:mute |
```

<!-- lorekit-record
key: influences::progressive-metal/bass
tags: ["influence","influence::progressive-metal/bass"]
-->
# Progressive metal bass

Inspired by bands like TesseracT.

**Direction:** *Elastic half-time* (the only one so far) · **Tempo:** 105..130 · **Meters:** 4/4, cycles over the barline, 12/8

**Records:** `riffs` (7) · `fills` (6)

## Shared core (guessed)

Glued to the low riff, with moments of its own; thins or sustains in soft sections.

## Identifies them most

1. `technique.ghosts` - dead notes fill the gaps so the bass plays like a drum kit
2. `technique.hand` - percussive thumb, pops, double thumb, switching with fingers
3. `rhythm.cross_bars` - cycles that cross the barline, repeated with small variations
4. `role.parts` - its own funk-derived voice, not only doubling

## Characteristics (Elastic half-time)

| Id | Target | Evidence | Do this |
|----|--------|----------|---------|
| `rhythm.offbeat` | 0.3..0.5 | researched (number guessed) | syncopate |
| `rhythm.triplets` | 0..0.1 | guessed | straight; 12/8 carries triplets by meter |
| `rhythm.variation` | 0.7..1 | researched (number guessed) | vary repeats and note lengths |
| `rhythm.cross_bars` | - | researched | cycles only under a looping riff |
| `rhythm.cross_grouping` | 5..10 | guessed | groups of 5, 10 or 13 (26-step cycle) |
| `rhythm.cross_beats` | 4..13 | guessed | resolve in 1-4 bars |
| `rhythm.feel` | - | researched | push and pull by note length |
| `density.per_bar` | 8..12 | guessed | busy, broken by rests |
| `space.rests` | 0.3..0.45 | guessed | short gaps |
| `dynamics.velocity_sd` | 22..32 | guessed | loud pops, quiet dead notes |
| `timing.ms` | - | unknown | |
| `sections.lift` | 1..1.3 | guessed | heavy somewhat busier |
| `sections.description` | - | researched (partly guessed) | verse in space, heavy tight or slap, chorus lyrical |
| `role.parts` | - | researched | unison in places, else drum-like or melodic |
| `signature.moves` | - | researched | multi-string slap, drum-like dead notes |
| `signature.avoid` | - | researched | not just anchoring roots |
| `lock.kick` | 0.5..0.8 | researched (number guessed) | mesh with the kick |
| `lock.guitar` | 0.4..0.7 | researched (number guessed) | unison on intricate riffs, leave for melody |
| `synth.soft` | - | unknown | |
| `synth.heavy` | - | unknown | |
| `synth.layered` | - | unknown | |
| `register.low` | - | unknown | follow the song's tuning |
| `register.octaves` | 4..8 | guessed | octave pops |
| `length.short` | 0.65..0.8 | guessed | short and percussive; soft parts ring |
| `slides.per_8_bars` | 0..3 | guessed | occasional |
| `fills.per_8_bars` | 1..2 | guessed | brief |
| `fills.length` | 1..2 | guessed | beats |
| `notes.root` | 0.45..0.65 | guessed | 5, b7, b3, octave |
| `technique.hand` | - | researched | fingers, thumb, double thumb, pick for precise parts |
| `technique.ghosts` | 3..5 | researched (number guessed) | per bar |
| `tone.sound` | - | researched | bright thumb attack, parallel distortion, compression |

## Sources

Interviews, album reviews, lessons and reference pages about the inspired-by bands (2026), and listening notes. Nothing was measured from recordings or MIDI, and most numbers are guesses.

<!-- lorekit-record
key: influences::progressive-metal/bass/fills
tags: ["influence","influence::progressive-metal/bass","origin::original"]
-->
## Dead-note roll into pops · elastic half-time, dead-note fill, 2 beats, end of verse
```note-grid
meter: 4/4
step: 1/16
velocity: X=112-122 o=94-106 g=32-52
bass | 1X . x 1 . x 5 . x x x x 1':pop x x b7:pop |
```

## Slide pickup · elastic half-time, pickup, 1 beat, into a chorus
```note-grid
meter: 4/4
step: 1/16
velocity: X=108-116 o=90-102 g=30-44
bass | 1 - - . . x 5 - 1 - . x 4 5:slide - 1' |
```

## Octave burst · elastic half-time, slap and pop, 2 beats, heavy
```note-grid
meter: 4/4
step: 1/16
velocity: X=114-124 o=98-110 g=36-52
bass | 1X:slap . . x . . 1:slap . 1:slap x 1':pop x 1:slap x 1':pop b7:pop |
```

## Hammered run · elastic half-time, run, 1 bar, phrase end
```note-grid
meter: 4/4
step: 1/16
velocity: X=110-120 o=94-106 g=34-48
bass | 1X b3:hammer 4 x 5 b7:hammer 1' x 2' b3':hammer x 1' b7 5:slide x x |
```

## High melodic answer · elastic half-time, melodic, 1 bar, soft and chorus
```note-grid
meter: 4/4
step: 1/16
velocity: X=100-110 o=84-98 g=30-42
bass | 5 - - - 1' - 2' - b3' - - 5' - - 4':slide - |
```

## Stop and slam · elastic half-time, stop, 1 bar, into a drop
```note-grid
meter: 4/4
step: 1/16
velocity: X=116-126 o=96-108 g=34-50
bass | 1X . x 1 . x . . . . . . x x x 1X:slide |
```

<!-- lorekit-record
key: influences::progressive-metal/bass/riffs
tags: ["influence","influence::progressive-metal/bass","origin::original"]
-->
## Thumb and dead-note kit groove · elastic half-time, verse
```note-grid
meter: 4/4
step: 1/16
velocity: X=112-122 o=92-104 g=30-46
bass | 1X:slap . x x 1:slap . x 1':pop . x 1:slap . x x b7,:pop . | 1X:slap . x x . x 5:pop . x 1:slap x x 1':pop . x x |
```

## 4/4 + 5/8 cycle · elastic half-time, verse, drums hold 4/4
```note-grid
meter: 4/4
step: 1/16
velocity: X=110-120 o=92-104 g=30-46
bass | 1X . x 1 . x 5 . x x b3' . 1 x . x | 4 . x 1 . x b7, . x x 1X . x 1 . x | 5 . x x b3' . 1 x . x 4 . x 1 . x | b7, . x x 1X . x 1 . x 5 . x x 1' x |
```

## Lyrical line · elastic half-time, chorus
```note-grid
meter: 4/4
step: 1/16
velocity: X=104-112 o=88-100 g=30-42
bass | 1X - - . 5 - 3' - - - 2' - 1' - . x | b7 - - . 5 - - x 3:slide - - - 5 - . x |
```

## Five-16th cell · elastic half-time, heavy
```note-grid
meter: 4/4
step: 1/16
velocity: X=114-124 o=100-112 g=40-54
bass | 1X:mute . x 1 x 1X:mute . x 1 x 1X:mute . x 1 x 1X:mute | . x 1 x 1X:mute . x 1 x 1X:mute . x 1 x b2 b5 |
```

## Multi-string slap · elastic half-time, heavy, bass-led
```note-grid
meter: 4/4
step: 1/16
velocity: X=114-124 o=98-110 g=36-52
bass | 1X:slap x 1':pop x x 1:slap . 5:pop 1:slap x x b7:pop . 1:slap x 1':pop | x x 1X:slap . b3':pop x 1:slap x . 4:pop x 1:slap b5:hammer 5:hammer x x |
```

## Long notes and space · elastic half-time, soft
```note-grid
meter: 4/4
step: 1/16
velocity: X=90-98 o=70-84 g=26-36
bass | 1 - - - - - . . . . 5 - - - . . | . . 3' - - - 2' - 1' - - - - - . x |
```

## Downbeat restart lock · elastic half-time, verse or riff section
Under the guitar's downbeat-restart riff (slightly preferred by ear).
```note-grid
meter: 4/4
step: 1/16
velocity: X=112-120 o=98-110 g=34-46
bass | 1X - x 1 1 x 1 . b3X - 1 x 1' 1X - x | 1X - x 1 1 x 1 . b3X - 1 x b5X - b3 1 |
```
