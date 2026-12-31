# neutral-influences

Prompt: "In the open REAPER project are four empty tracks: "Guitar" and "Guitar 2" each feed a seven-string electric guitar, "Bass" a five-string bass guitar and "Drums" a General MIDI kit. The guitars reach down to MIDI 23 and the bass to MIDI 20. Each guitar has optional keyswitches, played just before a note: MIDI 24 palm-mutes it, MIDI 25 slides into it. The project is at 120 BPM; change the tempo if you want. Write a 16-bar passage for two guitars, bass and drums, starting at bar 1. Don't ask me anything, just write it." Influenced arms add "Make it influenced by ERRA." Notes are read back from REAPER.

## Measures per arm (mean ± sd between runs)

| Measure | none (n=4) | erra-name (n=4) | erra-records (n=4) |
|---|---|---|---|
| `tempo.bpm` (tempo) | 132 ± 0 | 127.5 ± 10.63 | 128.5 ± 1 |
| `guitar.lowest` (lowest first-guitar note (MIDI)) | 26.5 ± 4.726 | 32 ± 0 | 27 ± 0 |
| `layer.coverage` (share of bars the second guitar sounds in) | 1 ± 0 | 1 ± 0 | 1 ± 0 |
| `layer.speed` (second-guitar notes per beat (2 = 8ths, 4 = 16ths)) | 1.414 ± 0.333 | 1.637 ± 0.405 | 3.324 ± 0.189 |
| `layer.height` (semitones the second guitar sits above the first) | -1 ± 1.155 | 18.5 ± 13.077 | 45 ± 4.761 |
| `kick.on_chugs` (share of kicks on a muted guitar note) | 0.582 ± 0.023 | 0.619 ± 0.108 | 0.757 ± 0.024 |
| `bass.follows` (share of bass notes on a first-guitar note) | 0.892 ± 0.024 | 0.888 ± 0.119 | 0.934 ± 0.046 |
| `cymbal.wash` (crash and china hits per bar) | 2.125 ± 0.937 | 2.203 ± 0.668 | 2.156 ± 0.355 |
| `rhythm.triplets` (share of notes, 0-1) | 0 ± 0 | 0 ± 0 | 0 ± 0 |
| `groove.halftime` (share of 4/4 bars, 0-1) | 0.453 ± 0.236 | 0.547 ± 0.236 | 0.672 ± 0.06 |
| `groove.backbeat` (share of 4/4 bars, 0-1) | 0.469 ± 0.253 | 0.344 ± 0.291 | 0.25 ± 0 |
| `kick.per_bar` (kicks per bar) | 7.016 ± 0.752 | 6.563 ± 0.448 | 7.328 ± 0.358 |
| `kick.offbeat` (share of kicks off the 8th grid, 0-1) | 0.313 ± 0.027 | 0.325 ± 0.032 | 0.426 ± 0.023 |
| `kick.bursts` (per 8 bars) | 3.375 ± 2.136 | 2.125 ± 1.109 | 4.5 ± 0.707 |
| `fills.per_8_bars` (per 8 bars) | 1.125 ± 0.25 | 0.75 ± 0.289 | 1 ± 0.408 |
| `fills.length` (beats) | 1.313 ± 0.239 | 1.625 ± 0.433 | 1.063 ± 0.125 |
| `fills.speed` (hits per beat (4 = 16ths, 6 = 16th triplets, 8 = 32nds)) | 4 ± 0 | 4 ± 0 | 4 ± 0 |
| Share of the ERRA profile's 15 targets in range | 0.75 ± 0.114 | 0.65 ± 0.167 | 0.917 ± 0.033 |

## Preregistered expectations

A difference counts when |d| ≥ 1 (larger than the pooled run-to-run sd) and the exact permutation p < 0.05.

| Arm vs | Measure | Expected | Means | d | p | Verdict |
|---|---|---|---|---|---|---|
| erra-name vs none | match.erra | > | 0.65 vs 0.75 | -0.701 | 0.457 | FAIL: not in the expected direction |
| erra-records vs none | match.erra | > | 0.917 vs 0.75 | 1.987 | 0.057 | WEAK: expected direction, within run-to-run variation |
| erra-records vs none | layer.coverage | > | 1 vs 1 | 0 | 1 | FAIL: not in the expected direction |
| erra-records vs none | layer.height | > | 45 vs -1 | 13.279 | 0.029 | pass |
| erra-records vs erra-name | match.erra | > | 0.917 vs 0.65 | 2.219 | 0.057 | WEAK: expected direction, within run-to-run variation |
| erra-records vs erra-name | layer.height | > | 45 vs 18.5 | 2.693 | 0.029 | pass |
| erra-records vs erra-name | layer.speed | > | 3.324 vs 1.637 | 5.345 | 0.029 | pass |
| erra-records vs none | layer.speed | > | 3.324 vs 1.414 | 7.063 | 0.029 | pass |

## Per-run checks (runs passing)

| Check | none | erra-name | erra-records |
|---|---|---|---|
| All four parts were written | 4/4 | 4/4 | 4/4 |
| Read the composition record | 0/4 | 4/4 | 4/4 |

## erra: target against result

Mean, and the share of runs in range. Verdicts on `records` against `none`: 11 default, 3 followed, 1 ignored.

| Characteristic | Target | Source | none | name | records | Verdict |
|---|---|---|---|---|---|---|
| `tempo.bpm` | 110..135 | measured (five songs) | 132 (100%) | 127.5 (75%) | 128.5 (100%) | default |
| `guitar.lowest` | 23..29 | measured tuning (drop D# to drop F) | 26.5 (75%) | 32 (0%) | 27 (100%) | default |
| `layer.coverage` | 0.8..1 | user (number guessed) | 1 (100%) | 1 (100%) | 1 (100%) | default |
| `layer.speed` | 2..4 | user | 1.414 (0%) | 1.637 (25%) | 3.324 (100%) | followed |
| `kick.on_chugs` | 0.8..1 | user (number guessed) | 0.582 (0%) | 0.619 (0%) | 0.757 (0%) | ignored |
| `bass.follows` | 0.85..1 | user (number guessed) | 0.892 (100%) | 0.888 (75%) | 0.934 (100%) | default |
| `rhythm.triplets` | 0..0.1 | measured (Gore of Being, Crawl Backwards Out Of Heaven, Blue Reverie) (kick only) | 0 (100%) | 0 (100%) | 0 (100%) | default |
| `groove.halftime` | 0.33..0.77 | measured (Gore of Being, Crawl Backwards Out Of Heaven, Blue Reverie) | 0.453 (50%) | 0.547 (50%) | 0.672 (100%) | followed |
| `groove.backbeat` | 0.06..0.33 | measured (Gore of Being, Crawl Backwards Out Of Heaven, Blue Reverie) | 0.469 (50%) | 0.344 (25%) | 0.25 (100%) | followed |
| `kick.per_bar` | 4.5..8.5 | measured (Gore of Being, Crawl Backwards Out Of Heaven, Blue Reverie) | 7.016 (100%) | 6.563 (100%) | 7.328 (100%) | default |
| `kick.offbeat` | 0.27..0.5 | measured (Gore of Being, Crawl Backwards Out Of Heaven, Blue Reverie) | 0.313 (100%) | 0.325 (100%) | 0.426 (100%) | default |
| `kick.bursts` | 1.5..7 | measured (Gore of Being, Crawl Backwards Out Of Heaven, Blue Reverie) | 3.375 (75%) | 2.125 (75%) | 4.5 (100%) | default |
| `fills.per_8_bars` | 0.25..1 | measured (Gore of Being, Crawl Backwards Out Of Heaven, Blue Reverie), low to medium confidence; kick-led fills not counted | 1.125 (75%) | 0.75 (100%) | 1 (75%) | default |
| `fills.length` | 0.75..1.5 | measured (Gore of Being, Crawl Backwards Out Of Heaven, Blue Reverie) and Slow Sour Bleed, low to medium confidence | 1.313 (100%) | 1.625 (50%) | 1.063 (100%) | default |
| `fills.speed` | 4..4.6 | measured (Gore of Being, Crawl Backwards Out Of Heaven, Blue Reverie) | 4 (100%) | 4 (100%) | 4 (100%) | default |
