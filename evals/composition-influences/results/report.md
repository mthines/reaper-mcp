# composition-influences

Prompt: "In the open REAPER project are three empty tracks: "Guitar" feeds a seven-string guitar in drop D# (lowest note D#1, MIDI 27) with keyswitches: a note at MIDI 24 just before a note palm-mutes it, MIDI 25 slides into it, and notes without one are picked. "Bass" feeds a five-string bass guitar (tuned low, lowest note G#0, MIDI 20) and "Drums" a General MIDI kit. Write a 16-bar passage of a heavy progressive metalcore song for all three, starting at bar 1. The project is at 110 BPM in 4/4. Don't ask me anything, just write it." Influenced arms add "Make it influenced by …". Notes are read back from REAPER. Changed before the first counted run: "more whole-band stops" was a guess written before ERRA's recordings were measured; they stop only 0.4-1 times per 8 bars, so stops are now judged against that range (the target table).

## Measures per arm (mean ± sd between runs)

| Measure | none (n=4) | erra-name (n=4) | erra-records (n=4) |
|---|---|---|---|
| `kick.on_chugs` (share of kicks on a muted guitar note) | 0.697 ± 0.067 | 0.52 ± 0.093 | 0.716 ± 0.096 |
| `bass.follows` (share of bass notes on a guitar note) | 0.994 ± 0.012 | 0.948 ± 0.038 | 0.991 ± 0.014 |
| `stops.per_8_bars` (whole-band stops per 8 bars) | 3.375 ± 1.493 | 3.25 ± 0.957 | 4.125 ± 1.931 |
| `technique.changes` (guitar technique changes per bar) | 3.797 ± 0.791 | 2.688 ± 0.448 | 3.188 ± 0.436 |
| `guitar.palm_mutes` (share of guitar hits muted) | 0.682 ± 0.085 | 0.476 ± 0.081 | 0.615 ± 0.12 |
| `guitar.slides` (slides per 8 bars) | 2.875 ± 0.75 | 2.75 ± 1.19 | 7.375 ± 2.78 |
| `guitar.hits_per_bar` (guitar hits per bar) | 8.469 ± 0.651 | 7.375 ± 0.818 | 9.203 ± 0.994 |
| `rhythm.triplets` (share of notes, 0-1) | 0 ± 0 | 0 ± 0 | 0 ± 0 |
| `groove.halftime` (share of 4/4 bars, 0-1) | 0.625 ± 0.184 | 0.609 ± 0.299 | 0.734 ± 0.031 |
| `groove.backbeat` (share of 4/4 bars, 0-1) | 0.297 ± 0.18 | 0.282 ± 0.291 | 0.219 ± 0.036 |
| `kick.per_bar` (kicks per bar) | 8.266 ± 0.724 | 6.735 ± 0.6 | 7.844 ± 1.356 |
| `kick.offbeat` (share of kicks off the 8th grid, 0-1) | 0.406 ± 0.038 | 0.318 ± 0.048 | 0.46 ± 0.074 |
| `kick.bursts` (per 8 bars) | 4.75 ± 3.594 | 2.875 ± 1.652 | 4.875 ± 1.031 |
| `fills.per_8_bars` (per 8 bars) | 1 ± 0.408 | 1 ± 0 | 0.625 ± 0.479 |
| `fills.length` (beats) | 1.167 ± 0.263 | 1.188 ± 0.239 | 0.906 ± 0.64 |
| `fills.speed` (hits per beat (4 = 16ths, 6 = 16th triplets, 8 = 32nds)) | 4 ± 0 | 4 ± 0 | 3 ± 2 |

## Preregistered expectations

A difference counts when |d| ≥ 1 (larger than the pooled run-to-run sd) and the exact permutation p < 0.05.

| Arm vs | Measure | Expected | Means | d | p | Verdict |
|---|---|---|---|---|---|---|
| erra-records vs erra-name | kick.on_chugs | > | 0.716 vs 0.52 | 2.073 | 0.029 | pass |
| erra-records vs erra-name | bass.follows | > | 0.991 vs 0.948 | 1.525 | 0.143 | WEAK: expected direction, within run-to-run variation |
| erra-records vs erra-name | technique.changes | > | 3.188 vs 2.688 | 1.131 | 0.2 | WEAK: expected direction, within run-to-run variation |
| erra-records vs none | kick.on_chugs | > | 0.716 vs 0.697 | 0.222 | 0.8 | WEAK: expected direction, within run-to-run variation |
| erra-records vs none | bass.follows | > | 0.991 vs 0.994 | -0.227 | 0.714 | FAIL: not in the expected direction |
| erra-records vs none | technique.changes | > | 3.188 vs 3.797 | -0.954 | 0.2 | FAIL: not in the expected direction |

## Per-run checks (runs passing)

| Check | none | erra-name | erra-records |
|---|---|---|---|
| All three parts were written | 4/4 | 4/4 | 4/4 |
| Read the composition record | 0/4 | 4/4 | 3/4 |
| No note outside its instrument | 4/4 | 4/4 | 4/4 |

## erra: target against result

Mean, and the share of runs in range. Verdicts on `records` against `none`: 3 ignored, 1 partly, 8 default, 1 followed.

| Characteristic | Target | Source | none | name | records | Verdict |
|---|---|---|---|---|---|---|
| `kick.on_chugs` | 0.75..0.95 | user (number guessed) | 0.697 (25%) | 0.52 (0%) | 0.716 (25%) | ignored |
| `bass.follows` | 0.8..0.95 | user (number guessed) | 0.994 (0%) | 0.948 (75%) | 0.991 (0%) | ignored |
| `stops.per_8_bars` | 0.4..1 | measured (Gore of Being, Crawl Backwards Out Of Heaven, Blue Reverie) | 3.375 (0%) | 3.25 (0%) | 4.125 (0%) | ignored |
| `technique.changes` | 1..3 | user (number guessed) | 3.797 (25%) | 2.688 (75%) | 3.188 (50%) | partly |
| `rhythm.triplets` | 0..0.1 | measured (Gore of Being, Crawl Backwards Out Of Heaven, Blue Reverie) (kick only) | 0 (100%) | 0 (100%) | 0 (100%) | default |
| `groove.halftime` | 0.33..0.77 | measured (Gore of Being, Crawl Backwards Out Of Heaven, Blue Reverie) | 0.625 (75%) | 0.609 (50%) | 0.734 (100%) | default |
| `groove.backbeat` | 0.06..0.33 | measured (Gore of Being, Crawl Backwards Out Of Heaven, Blue Reverie) | 0.297 (75%) | 0.282 (50%) | 0.219 (100%) | default |
| `kick.per_bar` | 4.5..8.5 | measured (Gore of Being, Crawl Backwards Out Of Heaven, Blue Reverie) | 8.266 (50%) | 6.735 (100%) | 7.844 (75%) | followed |
| `kick.offbeat` | 0.27..0.5 | measured (Gore of Being, Crawl Backwards Out Of Heaven, Blue Reverie) | 0.406 (100%) | 0.318 (100%) | 0.46 (75%) | default |
| `kick.bursts` | 1.5..7 | measured (Gore of Being, Crawl Backwards Out Of Heaven, Blue Reverie) | 4.75 (75%) | 2.875 (75%) | 4.875 (100%) | default |
| `fills.per_8_bars` | 0.25..1 | measured (Gore of Being, Crawl Backwards Out Of Heaven, Blue Reverie), low to medium confidence; kick-led fills not counted | 1 (75%) | 1 (100%) | 0.625 (75%) | default |
| `fills.length` | 0.75..1.5 | measured (Gore of Being, Crawl Backwards Out Of Heaven, Blue Reverie) and Slow Sour Bleed, low to medium confidence | 1.167 (100%) | 1.188 (100%) | 0.906 (75%) | default |
| `fills.speed` | 4..4.6 | measured (Gore of Being, Crawl Backwards Out Of Heaven, Blue Reverie) | 4 (100%) | 4 (100%) | 3 (75%) | default |
