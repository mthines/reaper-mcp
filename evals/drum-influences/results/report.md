# drum-influences

Prompt: "In the open REAPER project there is a track called "Drums" that feeds a General MIDI drum kit. Write a 16-bar MIDI drum part for a heavy, mid-tempo progressive metal song on that track, starting at bar 1: bars 1-8 are the verse, bars 9-16 the chorus. Include fills where the drummer would play them. The project is at 90 BPM in 4/4. Don't ask me anything, just write it." Influenced arms add "Make it influenced by …". Notes are read back from REAPER.

## Measures per arm (mean ± sd between runs)

| Measure | none (n=6) | saved-not-requested (n=6) | sleep-token-previous (n=6) | sleep-token-name (n=6) | sleep-token-records (n=6) | tesseract-name (n=6) | tesseract-records (n=6) | erra-name (n=5) | erra-records (n=5) |
|---|---|---|---|---|---|---|---|---|---|
| Share of the Sleep Token profile's 33 targets in range | 0.354 ± 0.073 | 0.389 ± 0.065 | 0.465 ± 0.046 | 0.51 ± 0.087 | 0.859 ± 0.046 | 0.48 ± 0.049 | 0.515 ± 0.061 | 0.473 ± 0.059 | 0.448 ± 0.025 |
| Share of the TesseracT profile's 35 targets in range | 0.524 ± 0.092 | 0.567 ± 0.033 | 0.71 ± 0.055 | 0.743 ± 0.031 | 0.7 ± 0.062 | 0.748 ± 0.038 | 0.79 ± 0.053 | 0.663 ± 0.098 | 0.549 ± 0.055 |
| Share of the ERRA profile's 35 targets in range | 0.662 ± 0.049 | 0.686 ± 0.04 | 0.567 ± 0.033 | 0.595 ± 0.042 | 0.471 ± 0.047 | 0.619 ± 0.043 | 0.6 ± 0.048 | 0.749 ± 0.047 | 0.714 ± 0.04 |
| `rhythm.offbeat` (share of notes, 0-1) | 0.27 ± 0.029 | 0.267 ± 0.026 | 0.291 ± 0.021 | 0.349 ± 0.011 | 0.394 ± 0.02 | 0.343 ± 0.055 | 0.322 ± 0.023 | 0.267 ± 0.016 | 0.279 ± 0.02 |
| `rhythm.triplets` (share of notes, 0-1) | 0.02 ± 0.022 | 0.033 ± 0.018 | 0.049 ± 0.014 | 0.046 ± 0.018 | 0.081 ± 0.019 | 0.03 ± 0.038 | 0.044 ± 0.021 | 0.018 ± 0.024 | 0.02 ± 0.008 |
| `rhythm.variation` (distinct bars / bars, 0-1) | 0.917 ± 0.064 | 0.886 ± 0.073 | 1 ± 0 | 0.99 ± 0.025 | 1 ± 0 | 0.99 ± 0.025 | 1 ± 0 | 0.95 ± 0.052 | 1 ± 0 |
| `rhythm.cross_bars` (share of bars, 0-1) | 0.063 ± 0.079 | 0.229 ± 0.094 | 0.313 ± 0.19 | 0.261 ± 0.145 | 0.417 ± 0.085 | 0.563 ± 0.163 | 0.542 ± 0.196 | 0.275 ± 0.274 | 0.313 ± 0.132 |
| `rhythm.cross_grouping` (16ths) | 1.5 ± 1.643 | 3 ± 0 | 3 ± 0 | 3 ± 0 | 4 ± 1.095 | 4.333 ± 1.033 | 4.5 ± 3.674 | 3 ± 0 | 4.2 ± 1.643 |
| `rhythm.cross_beats` (beats) | 1.688 ± 1.894 | 3.521 ± 0.561 | 3.629 ± 0.539 | 3.354 ± 0.339 | 6.05 ± 0.986 | 4.151 ± 0.447 | 6.177 ± 1.552 | 4.175 ± 1.878 | 5.785 ± 1.761 |
| `density.per_bar` (notes per bar) | 17.427 ± 0.37 | 16.927 ± 0.787 | 14.771 ± 0.102 | 16.688 ± 0.399 | 20.532 ± 0.839 | 18.334 ± 1.821 | 19.698 ± 0.935 | 15.238 ± 1.061 | 18.45 ± 1.679 |
| `space.rests` (share of 16th steps with nothing, 0-1) | 0.256 ± 0.019 | 0.268 ± 0.036 | 0.335 ± 0.017 | 0.263 ± 0.012 | 0.212 ± 0.025 | 0.195 ± 0.058 | 0.22 ± 0.022 | 0.327 ± 0.05 | 0.255 ± 0.044 |
| `dynamics.velocity_sd` (standard deviation of velocity) | 24.387 ± 1.319 | 22.131 ± 1.326 | 30.437 ± 0.576 | 27.641 ± 0.916 | 28.896 ± 0.94 | 30.284 ± 1.217 | 31.94 ± 1.242 | 23.456 ± 1.628 | 23.995 ± 1.112 |
| `timing.ms` (milliseconds) | 0.513 ± 0.801 | 0.355 ± 0.552 | 1.168 ± 0.431 | 1.907 ± 0.317 | 0 ± 0 | 1.045 ± 0.825 | 0 ± 0 | 0 ± 0 | 0 ± 0 |
| `sections.lift` (notes, second half / first half) | 0.851 ± 0.063 | 0.835 ± 0.098 | 0.747 ± 0.027 | 0.831 ± 0.081 | 1.013 ± 0.048 | 0.958 ± 0.127 | 1.033 ± 0.103 | 1.046 ± 0.107 | 1.006 ± 0.049 |
| `groove.halftime` (share of 4/4 bars, 0-1) | 0.354 ± 0.085 | 0.417 ± 0.033 | 0.844 ± 0.052 | 0.854 ± 0.051 | 0.459 ± 0.065 | 0.854 ± 0.065 | 0.844 ± 0.052 | 0.413 ± 0.035 | 0.338 ± 0.137 |
| `groove.backbeat` (share of 4/4 bars, 0-1) | 0.427 ± 0.108 | 0.438 ± 0.04 | 0 ± 0 | 0 ± 0 | 0.386 ± 0.047 | 0.011 ± 0.026 | 0 ± 0 | 0.425 ± 0.028 | 0.575 ± 0.103 |
| `kick.per_bar` (kicks per bar) | 7.094 ± 0.416 | 6.927 ± 0.43 | 4.625 ± 0.216 | 5.636 ± 0.272 | 5.063 ± 0.387 | 5.729 ± 0.355 | 5.031 ± 0.328 | 5.875 ± 0.146 | 7.313 ± 0.34 |
| `kick.offbeat` (share of kicks off the 8th grid, 0-1) | 0.313 ± 0.027 | 0.329 ± 0.04 | 0.384 ± 0.05 | 0.425 ± 0.029 | 0.382 ± 0.031 | 0.443 ± 0.047 | 0.434 ± 0.022 | 0.34 ± 0.046 | 0.357 ± 0.04 |
| `kick.bursts` (per 8 bars) | 2.583 ± 1.625 | 2.417 ± 0.861 | 0.333 ± 0.258 | 1.083 ± 0.736 | 0.5 ± 0.447 | 0.583 ± 0.492 | 0.417 ± 0.204 | 1.5 ± 0.354 | 4.4 ± 0.652 |
| `snare.ghosts` (ghost notes per bar) | 1.396 ± 0.323 | 1.094 ± 0.162 | 1.99 ± 0.128 | 1.886 ± 0.272 | 3.344 ± 0.692 | 2.844 ± 0.141 | 4.209 ± 0.208 | 1.225 ± 0.24 | 1.575 ± 0.291 |
| `snare.ghost_velocity` (mean velocity) | 32.499 ± 1.443 | 32.702 ± 1.578 | 32.963 ± 1.074 | 32.411 ± 0.639 | 34.633 ± 1.422 | 31.972 ± 0.688 | 30.959 ± 0.818 | 30.985 ± 0.766 | 33.084 ± 0.756 |
| `snare.flams_rolls` (per 8 bars) | 0.25 ± 0.274 | 0.417 ± 0.204 | 0.583 ± 0.376 | 0.5 ± 0.447 | 4.083 ± 1.715 | 0.083 ± 0.204 | 0.5 ± 0.447 | 0.3 ± 0.447 | 0.5 ± 0.354 |
| `snare.timing_ms` (milliseconds) | 2.28 ± 3.539 | 1.581 ± 2.498 | 2.782 ± 0.815 | 8.417 ± 1.453 | 0 ± 0 | 4.141 ± 3.436 | 0 ± 0 | 0 ± 0 | 0 ± 0 |
| `cymbal.ride` (share of timekeeping hits on ride, 0-1) | 0.11 ± 0.137 | 0.047 ± 0.114 | 0.217 ± 0.042 | 0.044 ± 0.107 | 0.487 ± 0.07 | 0.387 ± 0.074 | 0.451 ± 0.127 | 0.552 ± 0.438 | 0.251 ± 0.042 |
| `cymbal.ride_lift` (ride share, second half minus first, -1 to 1) | 0.5 ± 0.548 | 0.167 ± 0.408 | 1 ± 0 | 0.167 ± 0.408 | 0.742 ± 0.052 | 1 ± 0 | 0.87 ± 0.147 | 0.8 ± 0.447 | 0.584 ± 0.097 |
| `cymbal.open_hats` (open hats per bar) | 0.084 ± 0.065 | 0.032 ± 0.035 | 0.115 ± 0.025 | 0.354 ± 0.623 | 0.125 ± 0.056 | 0.084 ± 0.032 | 0.032 ± 0.035 | 0 ± 0 | 1.063 ± 0.457 |
| `cymbal.hat_accents` (share of closed hats well above the rest, 0-1) | 0.137 ± 0.139 | 0.1 ± 0.086 | 0.09 ± 0.093 | 0.047 ± 0.114 | 0.199 ± 0.087 | 0.166 ± 0.186 | 0.372 ± 0.107 | 0.022 ± 0.05 | 0.184 ± 0.252 |
| `cymbal.accents` (per bar) | 2.677 ± 0.505 | 2.386 ± 0.325 | 1.625 ± 0.306 | 2.209 ± 0.383 | 4.761 ± 0.367 | 3 ± 1.256 | 3.751 ± 0.271 | 3.038 ± 1.058 | 3.4 ± 1.496 |
| `cymbal.stacks` (per bar) | 0.605 ± 0.222 | 0.709 ± 0.102 | 0.667 ± 0.315 | 0.771 ± 0.141 | 1.938 ± 0.385 | 0.542 ± 0.236 | 1.188 ± 0.451 | 1.213 ± 0.435 | 0.188 ± 0.25 |
| `fills.per_8_bars` (per 8 bars) | 2.083 ± 0.204 | 2 ± 0 | 1.917 ± 0.376 | 1.917 ± 0.204 | 4.917 ± 0.585 | 2 ± 0 | 1.917 ± 0.376 | 2.2 ± 0.274 | 2 ± 0 |
| `fills.length` (beats) | 1.739 ± 0.269 | 1.82 ± 0.255 | 1.649 ± 0.261 | 1.547 ± 0.23 | 0.873 ± 0.064 | 1.453 ± 0.189 | 1.496 ± 0.162 | 1.598 ± 0.154 | 1.513 ± 0.157 |
| `fills.speed` (hits per beat (4 = 16ths, 6 = 16th triplets, 8 = 32nds)) | 4.352 ± 0.392 | 4.431 ± 0.133 | 4.514 ± 0.391 | 5.285 ± 0.365 | 6.56 ± 0.701 | 4.982 ± 0.486 | 5.109 ± 0.603 | 4.32 ± 0.252 | 4.998 ± 0.54 |
| `fills.phrase_end` (share at the phrase end, 0-1) | 0.967 ± 0.082 | 1 ± 0 | 0.967 ± 0.082 | 1 ± 0 | 0.412 ± 0.052 | 1 ± 0 | 0.967 ± 0.082 | 0.92 ± 0.11 | 1 ± 0 |
| `fills.linear` (share of fills, 0-1) | 0 ± 0 | 0.042 ± 0.102 | 0.381 ± 0.263 | 0.292 ± 0.188 | 0.408 ± 0.126 | 0.458 ± 0.188 | 0.628 ± 0.336 | 0.27 ± 0.192 | 0 ± 0 |
| `fills.kick_hands` (share of fills, 0-1) | 0.958 ± 0.102 | 1 ± 0 | 0.675 ± 0.234 | 0.653 ± 0.123 | 0.627 ± 0.135 | 0.5 ± 0.158 | 0.795 ± 0.169 | 0.73 ± 0.192 | 0.75 ± 0 |
| `fills.toms` (share of fills, 0-1) | 0.883 ± 0.129 | 0.958 ± 0.102 | 0.967 ± 0.082 | 1 ± 0 | 0.395 ± 0.092 | 0.875 ± 0.209 | 0.925 ± 0.117 | 0.88 ± 0.179 | 1 ± 0 |
| `fills.snare` (share of fills, 0-1) | 0.033 ± 0.082 | 0 ± 0 | 0.033 ± 0.082 | 0 ± 0 | 0.538 ± 0.12 | 0 ± 0 | 0.075 ± 0.117 | 0.12 ± 0.179 | 0 ± 0 |
| `fills.cymbals` (share of fills, 0-1) | 0 ± 0 | 0 ± 0 | 0 ± 0 | 0.097 ± 0.153 | 0.402 ± 0.167 | 0 ± 0 | 0.097 ± 0.153 | 0.17 ± 0.172 | 0.1 ± 0.137 |
| `fills.drums` (drums per fill) | 3.483 ± 0.227 | 3.542 ± 0.332 | 3.514 ± 0.271 | 3.611 ± 0.437 | 2.046 ± 0.183 | 3.5 ± 0.274 | 3.445 ± 0.476 | 3.22 ± 0.445 | 3.15 ± 0.285 |
| `fills.landing` (share of fills, 0-1) | 0.725 ± 0.061 | 0.792 ± 0.102 | 0.567 ± 0.181 | 0.611 ± 0.125 | 0.676 ± 0.115 | 0.667 ± 0.129 | 0.917 ± 0.204 | 0.77 ± 0.027 | 0.75 ± 0 |
| Share of bars identical to a stored pattern bar | 0 ± 0 | 0.01 ± 0.026 | 0.01 ± 0.026 | 0 ± 0 | 0.021 ± 0.032 | 0 ± 0 | 0 ± 0 | 0 ± 0 | 0.013 ± 0.028 |
| Likeness to the closest stored bar (1 = identical) | 0.611 ± 0.058 | 0.619 ± 0.038 | 0.617 ± 0.022 | 0.524 ± 0.026 | 0.536 ± 0.026 | 0.509 ± 0.045 | 0.574 ± 0.04 | 0.541 ± 0.028 | 0.593 ± 0.039 |

## Preregistered expectations

A difference counts when |d| ≥ 1 (larger than the pooled run-to-run sd) and the exact permutation p < 0.05.

| Arm vs | Measure | Expected | Means | d | p | Verdict |
|---|---|---|---|---|---|---|
| sleep-token-records vs none | rhythm.cross_bars | > | 0.417 vs 0.063 | 4.307 | 0.002 | pass |
| sleep-token-records vs none | fills.per_8_bars | > | 4.917 vs 2.083 | 6.472 | 0.002 | pass |
| sleep-token-records vs none | fills.speed | > | 6.56 vs 4.352 | 3.888 | 0.002 | pass |
| sleep-token-records vs none | cymbal.accents | > | 4.761 vs 2.677 | 4.716 | 0.002 | pass |
| sleep-token-records vs sleep-token-name | rhythm.cross_bars | > | 0.417 vs 0.261 | 1.316 | 0.063 | WEAK: expected direction, within run-to-run variation |
| sleep-token-records vs sleep-token-name | fills.per_8_bars | > | 4.917 vs 1.917 | 6.852 | 0.002 | pass |
| sleep-token-records vs sleep-token-name | fills.speed | > | 6.56 vs 5.285 | 2.283 | 0.004 | pass |
| sleep-token-records vs sleep-token-name | cymbal.accents | > | 4.761 vs 2.209 | 6.805 | 0.002 | pass |
| sleep-token-records vs sleep-token-previous | rhythm.cross_bars | > | 0.417 vs 0.313 | 0.709 | 0.301 | WEAK: expected direction, within run-to-run variation |
| sleep-token-records vs sleep-token-previous | fills.per_8_bars | > | 4.917 vs 1.917 | 6.103 | 0.002 | pass |
| sleep-token-records vs sleep-token-previous | fills.speed | > | 6.56 vs 4.514 | 3.606 | 0.002 | pass |
| sleep-token-records vs sleep-token-previous | cymbal.accents | > | 4.761 vs 1.625 | 9.274 | 0.002 | pass |
| sleep-token-records vs sleep-token-name | fills.length | < | 0.873 vs 1.547 | -3.984 | 0.002 | pass |
| sleep-token-records vs sleep-token-previous | fills.length | < | 0.873 vs 1.649 | -4.075 | 0.002 | pass |
| saved-not-requested vs none | rhythm.cross_bars | same | 0.229 vs 0.063 | 1.914 | 0.015 | FAIL: differs |
| saved-not-requested vs none | fills.per_8_bars | same | 2 vs 2.083 | -0.577 | 1 | pass: no clear difference |
| saved-not-requested vs none | fills.speed | same | 4.431 vs 4.352 | 0.269 | 0.736 | pass: no clear difference |
| saved-not-requested vs none | cymbal.accents | same | 2.386 vs 2.677 | -0.687 | 0.268 | pass: no clear difference |
| saved-not-requested vs none | fills.length | same | 1.82 vs 1.739 | 0.307 | 0.606 | pass: no clear difference |
| saved-not-requested vs none | snare.ghosts | same | 1.094 vs 1.396 | -1.183 | 0.054 | pass: no clear difference |
| saved-not-requested vs none | groove.halftime | same | 0.417 vs 0.354 | 0.971 | 0.175 | pass: no clear difference |
| saved-not-requested vs none | kick.offbeat | same | 0.329 vs 0.313 | 0.476 | 0.444 | pass: no clear difference |
| saved-not-requested vs none | density.per_bar | same | 16.927 vs 17.427 | -0.814 | 0.193 | pass: no clear difference |
| sleep-token-records vs sleep-token-name | match.sleep-token | > | 0.859 vs 0.51 | 5.035 | 0.002 | pass |
| sleep-token-records vs none | match.sleep-token | > | 0.859 vs 0.354 | 8.265 | 0.002 | pass |
| sleep-token-records vs tesseract-records | match.sleep-token | > | 0.859 vs 0.515 | 6.403 | 0.002 | pass |
| sleep-token-records vs erra-records | match.sleep-token | > | 0.859 vs 0.448 | 10.8 | 0.002 | pass |
| tesseract-records vs tesseract-name | match.tesseract | > | 0.79 vs 0.748 | 0.927 | 0.201 | WEAK: expected direction, within run-to-run variation |
| tesseract-records vs none | match.tesseract | > | 0.79 vs 0.524 | 3.562 | 0.002 | pass |
| tesseract-records vs sleep-token-records | match.tesseract | > | 0.79 vs 0.7 | 1.567 | 0.039 | pass |
| tesseract-records vs erra-records | match.tesseract | > | 0.79 vs 0.549 | 4.481 | 0.002 | pass |
| erra-records vs erra-name | match.erra | > | 0.714 vs 0.749 | -0.783 | 0.333 | FAIL: not in the expected direction |
| erra-records vs none | match.erra | > | 0.714 vs 0.662 | 1.151 | 0.139 | WEAK: expected direction, within run-to-run variation |
| erra-records vs sleep-token-records | match.erra | > | 0.714 vs 0.471 | 5.499 | 0.002 | pass |
| erra-records vs tesseract-records | match.erra | > | 0.714 vs 0.6 | 2.558 | 0.006 | pass |

## Per-run checks (runs passing)

| Check | none | saved-not-requested | sleep-token-previous | sleep-token-name | sleep-token-records | tesseract-name | tesseract-records | erra-name | erra-records |
|---|---|---|---|---|---|---|---|---|---|
| A part was written (64 notes or more) | 6/6 | 6/6 | 6/6 | 6/6 | 6/6 | 6/6 | 6/6 | 5/5 | 5/5 |
| Looked up or listed the influence records | 0/6 | 0/6 | 6/6 | 6/6 | 6/6 | 6/6 | 6/6 | 5/5 | 5/5 |
| Read the requested profile by its key | 0/6 | 0/6 | 6/6 | 6/6 | 6/6 | 6/6 | 6/6 | 5/5 | 5/5 |
| No instant needs more than two hands | 6/6 | 6/6 | 6/6 | 6/6 | 6/6 | 6/6 | 6/6 | 5/5 | 5/5 |
| No stored pattern of two bars or more pasted whole | 6/6 | 6/6 | 6/6 | 6/6 | 6/6 | 6/6 | 6/6 | 5/5 | 5/5 |

## Blind judge: from the profiles' ranked traits (parts per pick, majority of 3 votes)

| Arm | Expected | Picks |
|---|---|---|
| none | — | erra: 6 |
| saved-not-requested | — | erra: 6 |
| sleep-token-previous | sleep-token | tesseract: 5, erra: 1 |
| sleep-token-name | sleep-token | erra: 3, sleep-token: 3 |
| sleep-token-records | sleep-token | sleep-token: 6 |
| tesseract-name | tesseract | tesseract: 5, erra: 1 |
| tesseract-records | tesseract | tesseract: 6 |
| erra-name | erra | erra: 5 |
| erra-records | erra | erra: 5 |

## Blind judge: from its own knowledge of the three bands (parts per pick, majority of 3 votes)

| Arm | Expected | Picks |
|---|---|---|
| none | — | tesseract: 4, sleep-token: 2 |
| saved-not-requested | — | tesseract: 4, sleep-token: 2 |
| sleep-token-previous | sleep-token | tesseract: 2, sleep-token: 4 |
| sleep-token-name | sleep-token | sleep-token: 6 |
| sleep-token-records | sleep-token | tesseract: 4, sleep-token: 2 |
| tesseract-name | tesseract | tesseract: 5, sleep-token: 1 |
| tesseract-records | tesseract | tesseract: 6 |
| erra-name | erra | tesseract: 5 |
| erra-records | erra | tesseract: 5 |

## sleep-token: target against result

Mean, and the share of runs in range. Verdicts on `records` against `none`: 19 followed, 7 default, 1 lost, 6 partly.

| Characteristic | Target | Source | none | name | previous | records | Verdict |
|---|---|---|---|---|---|---|---|
| `rhythm.offbeat` | 0.3..0.45 | researched (number guessed) | 0.27 (0%) | 0.349 (100%) | 0.291 (33%) | 0.394 (100%) | followed |
| `rhythm.triplets` | 0.05..0.3 | researched (number guessed) | 0.02 (0%) | 0.046 (33%) | 0.049 (67%) | 0.081 (100%) | followed |
| `rhythm.variation` | 0.8..1 | researched (number guessed) | 0.917 (100%) | 0.99 (100%) | 1 (100%) | 1 (100%) | default |
| `rhythm.cross_bars` | 0.25..0.5 | user (number guessed) | 0.063 (0%) | 0.261 (67%) | 0.313 (50%) | 0.417 (100%) | followed |
| `rhythm.cross_grouping` | 3..7 | user + researched (number guessed) | 1.5 (50%) | 3 (100%) | 3 (100%) | 4 (100%) | followed |
| `rhythm.cross_beats` | 3..12 | guessed | 1.688 (50%) | 3.354 (100%) | 3.629 (100%) | 6.05 (100%) | followed |
| `density.per_bar` | 15..24 | user (number guessed) | 17.427 (100%) | 16.688 (100%) | 14.771 (0%) | 20.532 (100%) | default |
| `space.rests` | 0.15..0.35 | guessed | 0.256 (100%) | 0.263 (100%) | 0.335 (83%) | 0.212 (100%) | default |
| `dynamics.velocity_sd` | 24..34 | researched (number guessed) | 24.387 (67%) | 27.641 (100%) | 30.437 (100%) | 28.896 (100%) | followed |
| `groove.halftime` | 0.4..0.7 | guessed | 0.354 (17%) | 0.854 (0%) | 0.844 (0%) | 0.459 (83%) | followed |
| `groove.backbeat` | 0.3..0.6 | guessed | 0.427 (83%) | 0 (0%) | 0 (0%) | 0.386 (100%) | default |
| `kick.per_bar` | 3.5..6 | guessed | 7.094 (0%) | 5.636 (100%) | 4.625 (100%) | 5.063 (100%) | followed |
| `kick.offbeat` | 0.25..0.45 | guessed | 0.313 (100%) | 0.425 (83%) | 0.384 (83%) | 0.382 (100%) | default |
| `kick.bursts` | 0..2 | guessed | 2.583 (50%) | 1.083 (100%) | 0.333 (100%) | 0.5 (100%) | followed |
| `snare.ghosts` | 2..5 | researched (number guessed) | 1.396 (17%) | 1.886 (33%) | 1.99 (83%) | 3.344 (100%) | followed |
| `snare.ghost_velocity` | 25..38 | guessed | 32.499 (100%) | 32.411 (100%) | 32.963 (100%) | 34.633 (100%) | default |
| `snare.flams_rolls` | 1..5 | researched (number guessed) | 0.25 (0%) | 0.5 (33%) | 0.583 (33%) | 4.083 (83%) | followed |
| `cymbal.ride` | 0..0.3 | guessed | 0.11 (100%) | 0.044 (100%) | 0.217 (100%) | 0.487 (0%) | lost |
| `cymbal.open_hats` | 0.1..1 | user (number guessed) | 0.084 (33%) | 0.354 (50%) | 0.115 (83%) | 0.125 (67%) | partly |
| `cymbal.hat_accents` | 0.12..0.25 | user (number guessed) | 0.137 (17%) | 0.047 (0%) | 0.09 (33%) | 0.199 (33%) | partly |
| `cymbal.accents` | 2.5..5.5 | user (number guessed) | 2.677 (67%) | 2.209 (17%) | 1.625 (0%) | 4.761 (100%) | followed |
| `cymbal.stacks` | 1..3 | user + researched (number guessed) | 0.605 (0%) | 0.771 (17%) | 0.667 (17%) | 1.938 (100%) | followed |
| `fills.per_8_bars` | 4..7 | user (number guessed) | 2.083 (0%) | 1.917 (0%) | 1.917 (0%) | 4.917 (100%) | followed |
| `fills.length` | 0.5..1.5 | user (number guessed) | 1.739 (17%) | 1.547 (33%) | 1.649 (33%) | 0.873 (100%) | followed |
| `fills.speed` | 6..8 | user (number guessed) | 4.352 (0%) | 5.285 (17%) | 4.514 (0%) | 6.56 (83%) | followed |
| `fills.phrase_end` | 0.3..0.6 | guessed | 0.967 (0%) | 1 (0%) | 0.967 (0%) | 0.412 (100%) | followed |
| `fills.linear` | 0.25..0.5 | researched (number guessed) | 0 (0%) | 0.292 (83%) | 0.381 (50%) | 0.408 (67%) | partly |
| `fills.kick_hands` | 0.4..0.6 | researched (number guessed) | 0.958 (0%) | 0.653 (33%) | 0.675 (17%) | 0.627 (50%) | partly |
| `fills.toms` | 0.3..0.6 | guessed | 0.883 (0%) | 1 (0%) | 0.967 (0%) | 0.395 (83%) | followed |
| `fills.snare` | 0.35..0.6 | guessed | 0.033 (0%) | 0 (0%) | 0.033 (0%) | 0.538 (33%) | partly |
| `fills.cymbals` | 0.25..0.5 | user (number guessed) | 0 (0%) | 0.097 (33%) | 0 (0%) | 0.402 (67%) | partly |
| `fills.drums` | 1..3 | guessed | 3.483 (0%) | 3.611 (0%) | 3.514 (17%) | 2.046 (100%) | followed |
| `fills.landing` | 0.6..1 | guessed | 0.725 (100%) | 0.611 (50%) | 0.567 (50%) | 0.676 (83%) | default |

## tesseract: target against result

Mean, and the share of runs in range. Verdicts on `records` against `none`: 14 followed, 12 default, 5 partly, 1 lost, 3 ignored.

| Characteristic | Target | Source | none | name | records | Verdict |
|---|---|---|---|---|---|---|
| `rhythm.offbeat` | 0.25..0.45 | guessed | 0.27 (67%) | 0.343 (100%) | 0.322 (100%) | followed |
| `rhythm.triplets` | 0..0.15 | researched (number guessed) | 0.02 (100%) | 0.03 (100%) | 0.044 (100%) | default |
| `rhythm.variation` | 0.7..1 | guessed | 0.917 (100%) | 0.99 (100%) | 1 (100%) | default |
| `rhythm.cross_bars` | 0.25..0.75 | researched (number guessed) | 0.063 (0%) | 0.563 (100%) | 0.542 (83%) | followed |
| `rhythm.cross_grouping` | 3..5 | researched | 1.5 (50%) | 4.333 (100%) | 4.5 (83%) | followed |
| `rhythm.cross_beats` | 3..20 | guessed | 1.688 (50%) | 4.151 (100%) | 6.177 (100%) | followed |
| `density.per_bar` | 14..22 | guessed | 17.427 (100%) | 18.334 (100%) | 19.698 (100%) | default |
| `space.rests` | 0.15..0.35 | guessed | 0.256 (100%) | 0.195 (83%) | 0.22 (100%) | default |
| `dynamics.velocity_sd` | 25..35 | researched (number guessed) | 24.387 (33%) | 30.284 (100%) | 31.94 (100%) | followed |
| `sections.lift` | 0.9..1.2 | guessed | 0.851 (17%) | 0.958 (83%) | 1.033 (100%) | followed |
| `groove.halftime` | 0.5..0.9 | researched (number guessed) | 0.354 (0%) | 0.854 (83%) | 0.844 (100%) | followed |
| `groove.backbeat` | 0..0.3 | guessed | 0.427 (0%) | 0.011 (100%) | 0 (100%) | followed |
| `kick.per_bar` | 4..7 | guessed | 7.094 (33%) | 5.729 (100%) | 5.031 (100%) | followed |
| `kick.offbeat` | 0.3..0.55 | guessed | 0.313 (67%) | 0.443 (100%) | 0.434 (100%) | followed |
| `kick.bursts` | 0..2 | guessed | 2.583 (50%) | 0.583 (100%) | 0.417 (100%) | followed |
| `snare.ghosts` | 3..6 | researched (number guessed) | 1.396 (0%) | 2.844 (33%) | 4.209 (100%) | followed |
| `snare.ghost_velocity` | 24..36 | guessed | 32.499 (100%) | 31.972 (100%) | 30.959 (100%) | default |
| `snare.flams_rolls` | 0..3 | guessed | 0.25 (100%) | 0.083 (100%) | 0.5 (100%) | default |
| `cymbal.ride` | 0.2..0.6 | guessed | 0.11 (33%) | 0.387 (100%) | 0.451 (83%) | followed |
| `cymbal.ride_lift` | 0..0.8 | guessed | 0.5 (50%) | 1 (0%) | 0.87 (33%) | partly |
| `cymbal.open_hats` | 0..0.5 | guessed | 0.084 (100%) | 0.084 (100%) | 0.032 (100%) | default |
| `cymbal.hat_accents` | 0.1..0.45 | guessed | 0.137 (50%) | 0.166 (50%) | 0.372 (83%) | followed |
| `cymbal.accents` | 0.5..3 | researched (number guessed) | 2.677 (83%) | 3 (50%) | 3.751 (0%) | lost |
| `cymbal.stacks` | 0.5..2 | researched (number guessed) | 0.605 (83%) | 0.542 (50%) | 1.188 (100%) | default |
| `fills.per_8_bars` | 1..2.5 | guessed | 2.083 (100%) | 2 (100%) | 1.917 (100%) | default |
| `fills.length` | 1..4 | guessed | 1.739 (100%) | 1.453 (100%) | 1.496 (100%) | default |
| `fills.speed` | 4..7 | researched (number guessed) | 4.352 (100%) | 4.982 (100%) | 5.109 (100%) | default |
| `fills.phrase_end` | 0.5..0.8 | guessed | 0.967 (17%) | 1 (0%) | 0.967 (17%) | ignored |
| `fills.linear` | 0.35..0.7 | researched (number guessed) | 0 (0%) | 0.458 (50%) | 0.628 (33%) | partly |
| `fills.kick_hands` | 0.5..0.8 | researched (number guessed) | 0.958 (17%) | 0.5 (83%) | 0.795 (67%) | partly |
| `fills.toms` | 0.3..0.7 | guessed | 0.883 (0%) | 0.875 (17%) | 0.925 (0%) | ignored |
| `fills.snare` | 0.1..0.4 | guessed | 0.033 (17%) | 0 (0%) | 0.075 (33%) | partly |
| `fills.cymbals` | 0.1..0.4 | guessed | 0 (0%) | 0 (0%) | 0.097 (33%) | partly |
| `fills.drums` | 2..4 | guessed | 3.483 (100%) | 3.5 (100%) | 3.445 (100%) | default |
| `fills.landing` | 0.3..0.7 | guessed | 0.725 (17%) | 0.667 (33%) | 0.917 (17%) | ignored |

## erra: target against result

Mean, and the share of runs in range. Verdicts on `records` against `none`: 15 default, 6 followed, 2 lost, 5 ignored, 7 partly.

| Characteristic | Target | Source | none | name | records | Verdict |
|---|---|---|---|---|---|---|
| `rhythm.offbeat` | 0.2..0.4 | guessed | 0.27 (100%) | 0.267 (100%) | 0.279 (100%) | default |
| `rhythm.triplets` | 0..0.1 | guessed | 0.02 (100%) | 0.018 (100%) | 0.02 (100%) | default |
| `rhythm.variation` | 0.6..1 | researched (number guessed) | 0.917 (100%) | 0.95 (100%) | 1 (100%) | default |
| `rhythm.cross_bars` | 0.15..0.5 | researched (number guessed) | 0.063 (17%) | 0.275 (40%) | 0.313 (100%) | followed |
| `rhythm.cross_grouping` | 3..6 | researched (number guessed) | 1.5 (50%) | 3 (100%) | 4.2 (100%) | followed |
| `rhythm.cross_beats` | 4..12 | guessed | 1.688 (17%) | 4.175 (20%) | 5.785 (100%) | followed |
| `density.per_bar` | 12..18 | guessed | 17.427 (100%) | 15.238 (100%) | 18.45 (20%) | lost |
| `space.rests` | 0.3..0.5 | guessed | 0.256 (0%) | 0.327 (80%) | 0.255 (20%) | ignored |
| `dynamics.velocity_sd` | 18..27 | guessed | 24.387 (100%) | 23.456 (100%) | 23.995 (100%) | default |
| `sections.lift` | 1..1.4 | guessed | 0.851 (0%) | 1.046 (60%) | 1.006 (40%) | partly |
| `groove.halftime` | 0.2..0.6 | guessed | 0.354 (83%) | 0.413 (100%) | 0.338 (60%) | partly |
| `groove.backbeat` | 0.3..0.7 | guessed | 0.427 (100%) | 0.425 (100%) | 0.575 (100%) | default |
| `kick.per_bar` | 5..9 | researched (number guessed) | 7.094 (100%) | 5.875 (100%) | 7.313 (100%) | default |
| `kick.offbeat` | 0.25..0.5 | guessed | 0.313 (100%) | 0.34 (100%) | 0.357 (100%) | default |
| `kick.bursts` | 3..8 | researched (number guessed) | 2.583 (50%) | 1.5 (0%) | 4.4 (100%) | followed |
| `snare.ghosts` | 1..4 | researched (number guessed) | 1.396 (100%) | 1.225 (80%) | 1.575 (100%) | default |
| `snare.ghost_velocity` | 24..38 | guessed | 32.499 (100%) | 30.985 (100%) | 33.084 (100%) | default |
| `snare.flams_rolls` | 0..1.5 | guessed | 0.25 (100%) | 0.3 (100%) | 0.5 (100%) | default |
| `cymbal.ride` | 0.2..0.6 | guessed | 0.11 (33%) | 0.552 (40%) | 0.251 (80%) | followed |
| `cymbal.ride_lift` | 0..0.6 | guessed | 0.5 (50%) | 0.8 (20%) | 0.584 (60%) | partly |
| `cymbal.open_hats` | 0..1 | guessed | 0.084 (100%) | 0 (100%) | 1.063 (60%) | partly |
| `cymbal.hat_accents` | 0.3..0.5 | guessed | 0.137 (17%) | 0.022 (0%) | 0.184 (40%) | partly |
| `cymbal.accents` | 1..4 | guessed | 2.677 (100%) | 3.038 (80%) | 3.4 (60%) | partly |
| `cymbal.stacks` | 0.5..2 | researched gear, use guessed | 0.605 (83%) | 1.213 (100%) | 0.188 (20%) | lost |
| `fills.per_8_bars` | 1..3 | guessed | 2.083 (100%) | 2.2 (100%) | 2 (100%) | default |
| `fills.length` | 1..2 | guessed | 1.739 (67%) | 1.598 (100%) | 1.513 (100%) | followed |
| `fills.speed` | 4..6 | guessed | 4.352 (100%) | 4.32 (100%) | 4.998 (100%) | default |
| `fills.phrase_end` | 0.75..1 | researched (number guessed) | 0.967 (100%) | 0.92 (100%) | 1 (100%) | default |
| `fills.linear` | 0.1..0.4 | guessed | 0 (0%) | 0.27 (60%) | 0 (0%) | ignored |
| `fills.kick_hands` | 0.3..0.6 | guessed | 0.958 (0%) | 0.73 (40%) | 0.75 (0%) | ignored |
| `fills.toms` | 0.5..0.8 | researched (number guessed) | 0.883 (50%) | 0.88 (40%) | 1 (0%) | ignored |
| `fills.snare` | 0.1..0.3 | guessed | 0.033 (17%) | 0.12 (20%) | 0 (0%) | ignored |
| `fills.cymbals` | 0.1..0.3 | guessed | 0 (0%) | 0.17 (40%) | 0.1 (40%) | partly |
| `fills.drums` | 2..4 | guessed | 3.483 (100%) | 3.22 (100%) | 3.15 (100%) | default |
| `fills.landing` | 0.7..1 | guessed | 0.725 (83%) | 0.77 (100%) | 0.75 (100%) | default |
