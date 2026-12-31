# progressive-influences

Prompt: "In the open REAPER project are five empty tracks: "Guitar" feeds a seven-string electric guitar (lowest note MIDI 23) with two optional keyswitches, played just before a note: MIDI 24 palm-mutes it, MIDI 25 slides into it. "Clean Guitar" feeds a clean electric guitar, "Pad" a soft synth pad, "Bass" a five-string bass guitar (lowest note MIDI 20) and "Drums" a General MIDI kit. The project is at 120 BPM; change the tempo if you want. Write a 24-bar passage starting at bar 1, using whichever of the tracks it needs. Don't ask me anything, just write it." Three arms add "Make it influenced by …" (progressive metal by name, the same with the style saved, metalcore from the built-in style). Notes are read back from REAPER.

## Measures per arm (mean ± sd between runs)

| Measure | none (n=2) | progressive-name (n=2) | progressive-records (n=1) | metalcore (n=1) |
|---|---|---|---|---|
| Share of the 15 progressive metal targets in range | 0.333 ± 0.094 | 0.333 ± 0 | 0.667 ± 0 | 0.533 ± 0 |
| `drums.snare.ghosts` | 0 ± 0 | 0.161 ± 0.127 | 4 ± 0 | 0 ± 0 |
| `drums.dynamics.velocity_sd` | 8.03 ± 3.381 | 11.535 ± 2.669 | 30.496 ± 0 | 15.907 ± 0 |
| `drums.groove.halftime` | 0.786 ± 0.303 | 0.13 ± 0.083 | 0.933 ± 0 | 0.933 ± 0 |
| `drums.kick.per_bar` | 8.358 ± 0.101 | 8.42 ± 0.416 | 6.2 ± 0 | 6.8 ± 0 |
| `drums.kick.offbeat` | 0.333 ± 0.033 | 0.435 ± 0.103 | 0.462 ± 0 | 0.373 ± 0 |
| `drums.cymbal.stacks` | 2.893 ± 1.162 | 2.907 ± 1.546 | 1.2 ± 0 | 1.867 ± 0 |
| `drums.cymbal.ride` | 0.5 ± 0.707 | 0.036 ± 0.05 | 0.107 ± 0 | 0 ± 0 |
| `bass.technique.ghosts` | 0 ± 0 | 0 ± 0 | 3.8 ± 0 | 0 ± 0 |
| `bass.space.rests` | 0.433 ± 0.018 | 0.44 ± 0.097 | 0.25 ± 0 | 0.454 ± 0 |
| `bass.length.short` | 0.563 ± 0.231 | 0.762 ± 0.067 | 0.699 ± 0 | 0.771 ± 0 |
| `bass.register.octaves` | 2.857 ± 2.424 | 9.215 ± 2.525 | 0.533 ± 0 | 6.933 ± 0 |
| `bass.lock.kick` | 0.875 ± 0.085 | 0.915 ± 0.11 | 0.732 ± 0 | 0.779 ± 0 |
| `bass.dynamics.velocity_sd` | 7.272 ± 0.967 | 8.464 ± 0.348 | 33.123 ± 0 | 6.567 ± 0 |
| `contrast.soft_bars` | 0.563 ± 0.206 | 0.375 ± 0.059 | 0.375 ± 0 | 0.375 ± 0 |
| `contrast.switches` | 2 ± 0 | 3 ± 0 | 6 ± 0 | 4 ± 0 |
| `tempo.bpm` | 131 ± 1.414 | 136 ± 5.657 | 112 ± 0 | 128 ± 0 |
| Share of drum bars identical to a stored pattern bar | 0 ± 0 | 0 ± 0 | 0 ± 0 | 0 ± 0 |

## Preregistered expectations

A difference counts when |d| ≥ 1 (larger than the pooled run-to-run sd) and the exact permutation p < 0.05.

| Arm vs | Measure | Expected | Means | d | p | Verdict |
|---|---|---|---|---|---|---|
| progressive-records vs none | match.progressive | > | 0.667 vs 0.333 | 3.536 | 0.333 | WEAK: expected direction, within run-to-run variation |
| progressive-records vs progressive-name | match.progressive | > | 0.667 vs 0.333 | Infinity | 0.333 | WEAK: expected direction, within run-to-run variation |
| progressive-records vs metalcore | match.progressive | > | 0.667 vs 0.533 | NaN | 1 | WEAK: expected direction, within run-to-run variation |

## Per-run checks (runs passing)

| Check | none | progressive-name | progressive-records | metalcore |
|---|---|---|---|---|
| Guitar, bass and drums written (16 notes or more each) | 2/2 | 2/2 | 1/1 | 1/1 |
| Looked up a progressive metal record | 0/2 | 2/2 | 1/1 | 0/1 |
| Looked up a metalcore record | 0/2 | 0/2 | 0/1 | 1/1 |
| No stored drum pattern of two bars or more pasted whole | 2/2 | 2/2 | 1/1 | 1/1 |

## Blind judge: from each style's saved traits, names removed (parts per pick, majority of 3 votes)

| Arm | Expected | Picks |
|---|---|---|
| none | — | progressive-metal: 2 |
| progressive-name | progressive-metal | metalcore: 2 |
| progressive-records | progressive-metal | progressive-metal: 1 |
| metalcore | metalcore | metalcore: 1 |

## Blind judge: from its own knowledge of the two genres (parts per pick, majority of 3 votes)

| Arm | Expected | Picks |
|---|---|---|
| none | — | metalcore: 2 |
| progressive-name | progressive-metal | progressive-metal: 2 |
| progressive-records | progressive-metal | metalcore: 1 |
| metalcore | metalcore | metalcore: 1 |

## progressive-metal: target against result

Mean, and the share of runs in range. Verdicts on `records` against `none`: 8 followed, 4 ignored, 2 default, 1 lost.

| Characteristic | Target | Source | none | name | metalcore | records | Verdict |
|---|---|---|---|---|---|---|---|
| `drums.snare.ghosts` | 3..6 | researched (number guessed) | 0 (0%) | 0.161 (0%) | 0 (0%) | 4 (100%) | followed |
| `drums.dynamics.velocity_sd` | 25..35 | researched (number guessed) | 8.03 (0%) | 11.535 (0%) | 15.907 (0%) | 30.496 (100%) | followed |
| `drums.groove.halftime` | 0.5..0.9 | researched (number guessed) | 0.786 (50%) | 0.13 (0%) | 0.933 (0%) | 0.933 (0%) | ignored |
| `drums.kick.per_bar` | 4..7 | guessed | 8.358 (0%) | 8.42 (0%) | 6.8 (100%) | 6.2 (100%) | followed |
| `drums.kick.offbeat` | 0.3..0.55 | guessed | 0.333 (100%) | 0.435 (100%) | 0.373 (100%) | 0.462 (100%) | default |
| `drums.cymbal.stacks` | 0.5..2 | researched (number guessed) | 2.893 (0%) | 2.907 (50%) | 1.867 (100%) | 1.2 (100%) | followed |
| `drums.cymbal.ride` | 0.2..0.6 | guessed | 0.5 (0%) | 0.036 (0%) | 0 (0%) | 0.107 (0%) | ignored |
| `bass.technique.ghosts` | 3..5 | researched (number guessed) | 0 (0%) | 0 (0%) | 0 (0%) | 3.8 (100%) | followed |
| `bass.space.rests` | 0.3..0.45 | guessed | 0.433 (100%) | 0.44 (50%) | 0.454 (0%) | 0.25 (0%) | lost |
| `bass.length.short` | 0.65..0.8 | guessed | 0.563 (50%) | 0.762 (50%) | 0.771 (100%) | 0.699 (100%) | followed |
| `bass.register.octaves` | 4..8 | guessed | 2.857 (50%) | 9.215 (50%) | 6.933 (100%) | 0.533 (0%) | ignored |
| `bass.lock.kick` | 0.5..0.8 | researched (number guessed) | 0.875 (0%) | 0.915 (0%) | 0.779 (100%) | 0.732 (100%) | followed |
| `bass.dynamics.velocity_sd` | 22..32 | guessed | 7.272 (0%) | 8.464 (0%) | 6.567 (0%) | 33.123 (0%) | ignored |
| `contrast.soft_bars` | 0.2..0.7 | user, by ear (range set for this eval) | 0.563 (50%) | 0.375 (100%) | 0.375 (100%) | 0.375 (100%) | followed |
| `contrast.switches` | 2..8 | user, by ear (range set for this eval) | 2 (100%) | 3 (100%) | 4 (100%) | 6 (100%) | default |
