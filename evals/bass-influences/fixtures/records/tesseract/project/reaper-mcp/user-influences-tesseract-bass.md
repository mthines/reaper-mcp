---
scope: "project::reaper-mcp"
key: "user::influences::tesseract/bass"
tags: ["influence","influence::tesseract/bass","layer::user"]
source_agent: "add-influence"
trigger: "manual"
created: "2026-12-30T12:03:30.973Z"
updated: "2026-12-30T12:03:30.973Z"
archived_at: null
origin_repo: null
origin_branch: null
origin_commit: null
origin_pr: null
expires_at: null
seen_count: 1
kind: "signal"
host: "mixing"
id: "37267882-de30-4aa5-92e2-e90280c1ae7b"
attributes: {}
content_type: null
supersedes: null
version: 1
---
# TesseracT bass

**Player:** Amos Williams · **Typical tempo:** unknown (Juno's 12/8 part: dotted quarter = 144) · **Meters:** 4/4, riff cycles with a 5/8 bar over 4/4 drums, 12/8

**Records:** `riffs` (9) · `fills` (9)

## Identifies them most

1. `technique.ghosts` - fill the gaps with dead notes so the bass plays like a drum kit
2. `technique.hand` - percussive thumb ("tapping" the string), pops, double thumb; switch with fingers inside a song
3. `rhythm.cross_bars` - cycles that cross the barline (e.g. 4/4 + 5/8), repeated with small variations
4. `role.parts` - its own funk-derived voice, not only doubling guitar; melodic lines against groove riffs

## Characteristics

| Id | Target | Evidence | Do this | Examples |
|----|--------|----------|---------|----------|
| `rhythm.offbeat` | 0.3..0.5 | researched (number guessed) | syncopate around the beat | riffs: verses |
| `rhythm.triplets` | 0..0.1 | guessed | mostly straight; 12/8 sections carry the triplet feel by meter | riffs: 12/8 |
| `rhythm.variation` | 0.7..1 | researched (number guessed) | vary each repeat, change note lengths | riffs: cycle |
| `rhythm.cross_bars` | 0.25..0.5 | researched (number guessed) | cycle over the barline in verses | riffs: 4/4 + 5/8, five cell |
| `rhythm.cross_grouping` | 5..10 | guessed | groups of 5 or 10 16ths; a 26-step cycle also fits | riffs |
| `rhythm.cross_beats` | 4..13 | guessed | resolve within 1-4 bars | riffs |
| `rhythm.feel` | - | researched | push and pull the groove; control feel by note length | |
| `density.per_bar` | 8..12 | guessed | busy but broken by rests | riffs |
| `space.rests` | 0.3..0.45 | guessed | short gaps inside the groove | riffs |
| `dynamics.velocity_sd` | 22..32 | guessed | loud slaps and pops against quiet dead notes | all |
| `timing.ms` | - | unknown | | |
| `sections.lift` | 1..1.3 | guessed | heavy sections somewhat busier | |
| `sections.description` | - | researched (partly guessed) | verse: off-kilter groove in space; heavy: tight or slap; chorus lyrical (guessed); 12/8 switch (Juno) | riffs |
| `role.parts` | - | researched | unison with guitar in places (The Grey), elsewhere drum-like or melodic | |
| `signature.moves` | - | researched | multi-string slap (Burden), drum-like dead notes, bass as percussion/sample layer | riffs: multi-string slap |
| `signature.avoid` | - | researched | does not just anchor roots under the guitar | |
| `lock.kick` | 0.5..0.8 | researched (number guessed) | slap meshes with kick (Juno) | |
| `lock.guitar` | 0.4..0.7 | researched (number guessed) | unison on intricate riffs, leave it for melody | riffs: five cell |
| `synth.soft` | - | unknown | | |
| `synth.heavy` | - | unknown | | |
| `synth.layered` | - | unknown | | |
| `register.low` | 0..0.15 | guessed | tunings vary by song; Juno on a four-string, quoted as "Ab, F, Bb, Eb" | |
| `register.octaves` | 4..8 | guessed | octave pops | riffs, fills |
| `length.short` | 0.65..0.8 | guessed | short and percussive; let soft sections ring | riffs |
| `slides.per_8_bars` | 0..3 | guessed | occasional slide into a target | fills |
| `fills.per_8_bars` | 1..2 | guessed | brief | fills |
| `fills.length` | 1..2 | guessed | beats | fills |
| `notes.root` | 0.45..0.65 | guessed | 5, b7, b3, octave around the root | riffs |
| `technique.hand` | - | researched | fingers, thumb/slap, double thumb, pick for precise djent parts, even a drumstick; Juno alternates fingers, slap, double thumb; Sacrifice and Burden slap | |
| `technique.ghosts` | 3..5 | researched (number guessed) | per bar | all |
| `tone.sound` | - | researched | bright thumb attack that cuts, parallel distortion, compression | |

## Sound (no note measure checks this)

Thumb tone: sharp high-mid attack, less low end. Live: Dingwall Combustion into Quad Cortex (gate, gain, EQ/comp, parallel overdrive, amp/cab). Studio: Sadowsky DI preamp, Manley ELOP+. Basses: Ibanez LACS BTB, Warwick Jazzman, Dingwall NG (heavy parts). Parallel distortion (described as Kahney's use): high-pass 400-600 Hz, low-pass 2-5 kHz. Juno: Ibanez AFR, Warwick Hellborg preamp.

## Sources

- https://www.guitarworld.com/features/how-amos-williams-found-his-sound-with-tesseract (War of Being: Burden, Sacrifice, The Grey, Echoes, gear)
- https://www.gitarrebass.de/stories/interview-mit-transkription-amos-williams-tesseract/ (Juno)
- https://www.theaquarian.com/2011/12/07/interview-with-amos-williams-from-tesseract-one-love/
- https://www.metalsucks.net/2013/02/01/big-bottoms-amos-williams-from-tesseract/ (search excerpt only; page returned 403)
- https://distortedsoundmag.com/album-review-sonder-tesseract/ (search excerpt)
- https://tuonelamagazine.com/review-tesseract-war-of-being/ (search excerpt)

