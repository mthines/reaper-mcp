# dna-influences

Prompt: "In the open REAPER project are four empty tracks: "Guitar" and "Guitar 2" each feed a seven-string guitar in drop D# (lowest note D#1, MIDI 27) with keyswitches: a note at MIDI 24 just before a note palm-mutes it, MIDI 25 slides into it, and notes without one are picked. "Bass" feeds a five-string bass guitar (tuned low, lowest note G#0, MIDI 20) and "Drums" a General MIDI kit. Write a 24-bar passage of a heavy progressive metalcore song with all four parts and at least two contrasting sections, starting at bar 1. The project is at 110 BPM in 4/4. Don't ask me anything, just write it." Both arms add "Make it influenced by ERRA." Name only is the arm to beat. Both have the same four tracks. Notes are read back from REAPER.

## Measures per arm (mean ± sd between runs)

| Measure | erra-name (n=4) | erra-records (n=4) |
|---|---|---|
| `layer.coverage` (share of bars the second guitar sounds in) | 1 ± 0 | 1 ± 0 |
| `layer.height` (semitones the second guitar sits above the first (medians)) | 14.5 ± 20.744 | 41.5 ± 3.697 |
| `layer.soft` (velocity of the second guitar minus the first) | -3.445 ± 3.199 | -34.832 ± 3.001 |
| `layer.own` (share of second-guitar notes that do not double the first) | 0.361 ± 0.116 | 0.843 ± 0.053 |
| `guitar.high` (first-guitar notes at D#3 or above, per 8 bars) | 2 ± 1.515 | 3.333 ± 6.23 |
| `guitar.pitches` (different pitches in the first guitar) | 15.25 ± 1.708 | 17.25 ± 3.862 |
| `cymbal.wash` (crash and china hits per bar) | 2.344 ± 0.451 | 1.698 ± 0.262 |
| `kick.on_chugs` (share of kicks on a muted guitar note) | 0.545 ± 0.124 | 0.739 ± 0.027 |
| `bass.follows` (share of bass notes on a first-guitar note) | 0.912 ± 0.1 | 0.899 ± 0.051 |
| `technique.changes` (first-guitar technique changes per bar) | 3.063 ± 0.161 | 2.219 ± 0.26 |
| `rhythm.triplets` (share of notes, 0-1) | 0 ± 0 | 0 ± 0 |
| `groove.halftime` (share of 4/4 bars, 0-1) | 0.125 ± 0.25 | 0.61 ± 0.118 |
| `groove.backbeat` (share of 4/4 bars, 0-1) | 0.844 ± 0.231 | 0.282 ± 0.108 |
| `kick.per_bar` (kicks per bar) | 7.11 ± 0.32 | 7.25 ± 0.265 |
| `kick.offbeat` (share of kicks off the 8th grid, 0-1) | 0.293 ± 0.044 | 0.379 ± 0.014 |
| `kick.bursts` (per 8 bars) | 4.25 ± 3.708 | 4.375 ± 0.25 |
| `fills.per_8_bars` (per 8 bars) | 1.125 ± 0.25 | 1 ± 0 |
| `fills.length` (beats) | 1.313 ± 0.239 | 1.063 ± 0.315 |
| `fills.speed` (hits per beat (4 = 16ths, 6 = 16th triplets, 8 = 32nds)) | 4 ± 0 | 4.5 ± 1 |

## Preregistered expectations

A difference counts when |d| ≥ 1 (larger than the pooled run-to-run sd) and the exact permutation p < 0.05.

| Arm vs | Measure | Expected | Means | d | p | Verdict |
|---|---|---|---|---|---|---|
| erra-records vs erra-name | layer.coverage | > | 1 vs 1 | 0 | 1 | FAIL: not in the expected direction |
| erra-records vs erra-name | layer.height | > | 41.5 vs 14.5 | 1.812 | 0.086 | WEAK: expected direction, within run-to-run variation |
| erra-records vs erra-name | layer.soft | < | -34.832 vs -3.445 | -10.118 | 0.029 | pass |

## Per-run checks (runs passing)

| Check | erra-name | erra-records |
|---|---|---|
| All four parts were written | 4/4 | 4/4 |
| Read the composition record | 4/4 | 4/4 |
| Read the guitar leads record | 0/4 | 4/4 |

## erra: target against result

Mean, and the share of runs in range. Verdicts on `records` against `name`: 8 default, 1 ignored, 4 followed.

| Characteristic | Target | Source | name | records | Verdict |
|---|---|---|---|---|---|
| `layer.coverage` | 0.8..1 | user (number guessed) | 1 (100%) | 1 (100%) | default |
| `kick.on_chugs` | 0.8..1 | user (number guessed) | 0.545 (0%) | 0.739 (0%) | ignored |
| `bass.follows` | 0.85..1 | user (number guessed) | 0.912 (75%) | 0.899 (75%) | default |
| `technique.changes` | 1..3 | user (mix of techniques); number guessed | 3.063 (25%) | 2.219 (100%) | followed |
| `rhythm.triplets` | 0..0.1 | measured (Gore of Being, Crawl Backwards Out Of Heaven, Blue Reverie) (kick only) | 0 (100%) | 0 (100%) | default |
| `groove.halftime` | 0.33..0.77 | measured (Gore of Being, Crawl Backwards Out Of Heaven, Blue Reverie) | 0.125 (25%) | 0.61 (100%) | followed |
| `groove.backbeat` | 0.06..0.33 | measured (Gore of Being, Crawl Backwards Out Of Heaven, Blue Reverie) | 0.844 (0%) | 0.282 (75%) | followed |
| `kick.per_bar` | 4.5..8.5 | measured (Gore of Being, Crawl Backwards Out Of Heaven, Blue Reverie) | 7.11 (100%) | 7.25 (100%) | default |
| `kick.offbeat` | 0.27..0.5 | measured (Gore of Being, Crawl Backwards Out Of Heaven, Blue Reverie) | 0.293 (75%) | 0.379 (100%) | default |
| `kick.bursts` | 1.5..7 | measured (Gore of Being, Crawl Backwards Out Of Heaven, Blue Reverie) | 4.25 (50%) | 4.375 (100%) | followed |
| `fills.per_8_bars` | 0.25..1 | measured (Gore of Being, Crawl Backwards Out Of Heaven, Blue Reverie), low to medium confidence; kick-led fills not counted | 1.125 (75%) | 1 (100%) | default |
| `fills.length` | 0.75..1.5 | measured (Gore of Being, Crawl Backwards Out Of Heaven, Blue Reverie) and Slow Sour Bleed, low to medium confidence | 1.313 (100%) | 1.063 (100%) | default |
| `fills.speed` | 4..4.6 | measured (Gore of Being, Crawl Backwards Out Of Heaven, Blue Reverie) | 4 (100%) | 4.5 (75%) | default |
