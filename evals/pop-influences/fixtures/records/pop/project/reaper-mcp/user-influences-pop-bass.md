---
scope: "project::reaper-mcp"
key: "user::influences::pop/bass"
tags: ["influence","influence::pop/bass","layer::user"]
source_agent: "add-influence"
trigger: "manual"
created: "2026-12-31T12:00:00.000Z"
updated: "2026-12-31T12:00:00.000Z"
archived_at: null
origin_repo: null
origin_branch: null
origin_commit: null
origin_pr: null
expires_at: null
seen_count: 1
kind: "signal"
host: "mixing"
id: "eb78b12c-8f57-5114-afda-6bddaac54da7"
attributes: {}
content_type: null
---

# Pop bass

Inspired by bands like Dua Lipa, The Weeknd.

This style is retro disco and synth dance-pop. Ballads, acoustic and trap-leaning pop work differently; write those from your own knowledge.

**Typical tempo:** 100-124, or 145-172 (researched) · **Meters:** 4/4

**Records:** `riffs` (6) · `fills` (6)

**Which bass:** disco songs use a bass-guitar sound, often programmed but playable, with a sub an octave under it; synth-pop songs use a synth bass. One song may use both: the bass-guitar line in the verse and build, the synth pulse from the chorus. Either way the tone is smooth and round (user). Write a sub as its own part.

## Identifies them most

1. `signature.moves` - the bass is a hook: a short figure with its own rhythm that you can sing, repeated every loop
2. `register.octaves` - disco: jump between the root and the octave above, often on the off-beat
3. `rhythm.offbeat` - disco: syncopate against the four-on-the-floor kick; synth-pop: straight 8ths that never stop
4. `length.short` - clipped notes with air between them in disco lines; even, joined 8ths in synth lines
5. `notes.root` - stay on roots and octaves, with a fifth or sixth to walk into the next chord

## Characteristics

| Id | Target | Evidence | Do this | Examples |
|----|--------|----------|---------|----------|
| `rhythm.offbeat` | - | researched (partly guessed) | disco: many notes between the 8ths; synth: none | riffs |
| `rhythm.triplets` | 0..0.05 | guessed | straight | |
| `rhythm.variation` | 0.1..0.5 | researched (number guessed) | one figure per loop; change its tail in the last bar | riffs |
| `rhythm.cross_bars` | - | - | | |
| `rhythm.cross_grouping` | - | - | | |
| `rhythm.cross_beats` | - | - | | |
| `rhythm.feel` | - | researched | straight, tight, bouncing | |
| `density.per_bar` | - | - | | |
| `space.rests` | - | - | | |
| `dynamics.velocity_sd` | - | - | accent the octave jumps, ghost the pickups | riffs: disco |
| `timing.ms` | - | unknown | | |
| `sections.lift` | - | researched | chorus busier, or adds slaps and octaves over the verse line | riffs |
| `sections.description` | - | researched (partly guessed) | verse: the hook line, exposed; pre-chorus: a different sound or long notes, or out; chorus: the hook line with sub | riffs |
| `role.parts` | - | researched | co-leads with the voice; ducks under each kick | |
| `signature.moves` | - | researched | French-house style disco figures, or a chugging sawtooth 8th pulse | riffs |
| `signature.avoid` | - | user | a metallic or clanky tone: string buzz, hard pick attack, a metal bass library | |
| `lock.kick` | - | guessed | lands with the kick on the downbeat, free elsewhere | |
| `lock.guitar` | - | researched (partly guessed) | independent of the guitar | |
| `synth.soft` | - | researched | a sustained synth bass under breakdowns and pre-choruses | |
| `synth.heavy` | - | researched | synth bass in the synth-pop songs | |
| `synth.layered` | - | researched | a sub an octave under the bass guitar line | |
| `register.low` | - | - | | |
| `register.octaves` | - | researched (number guessed) | several jumps a bar in disco lines | riffs: disco |
| `length.short` | - | guessed | | |
| `slides.per_8_bars` | 0..4 | guessed | into a downbeat now and then | fills |
| `fills.per_8_bars` | 0.5..2 | guessed | the last bar of 4 or 8 walks to the next chord | fills |
| `fills.length` | 1..2 | guessed | one or two beats | |
| `notes.root` | 0.6..1 | guessed | roots and octaves | |
| `technique.hand` | - | researched | finger style, with slaps layered in one song's last drop | |
| `technique.ghosts` | - | guessed | a muted pickup before the beat | |
| `tone.sound` | - | user, researched | smooth and round with a soft attack and little top end: a warm bass guitar plus sub, or a synth bass such as two filtered, detuned sawtooths; lightly compressed | |

## Sound (no note measure checks this)

Disco: a sampled active bass guitar, a clean sub an octave below, ducked by the kick, a slap layer in the biggest section. Synth-pop: sawtooth synth bass, sometimes with a distorted gliding 808-style sub (researched).

With no warm bass-guitar library, a rounded synth bass plays the disco line well (picked by ear over a softened metal bass library): one Vital oscillator with harmonics 1, 0.55, 0.3, 0.16, 0.08, 0.04, 0.02, mono, a low-pass with a short, soft pluck on its cutoff.

## Sources

Producer interviews and published breakdowns for the inspired-by artists (read 2026). Nothing measured from audio.
