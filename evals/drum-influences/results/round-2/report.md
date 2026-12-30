# drum-influences

Prompt: "In the open REAPER project there is a track called "Drums" that feeds a General MIDI drum kit. Write an 8-bar MIDI drum part for the verse of a heavy, mid-tempo rock song on that track, starting at bar 1. The project is at 90 BPM in 4/4. Don't ask me anything, just write it." Requested arms add "Make it influenced by …". Notes are read back from REAPER.

## Measures per arm (mean ± sd between runs)

| Measure | none (n=8) | saved-not-requested (n=8) | requested (n=8) | contrast (n=8) | name-only (n=8) | swapped (n=8) | light (n=8) | blend (n=8) |
|---|---|---|---|---|---|---|---|---|
| Ghost notes per bar (snare, velocity ≤ 45) | 0.188 ± 0.067 | 0.188 ± 0.149 | 2.609 ± 0.323 | 0.016 ± 0.044 | 2.641 ± 0.363 | 0.078 ± 0.065 | 1.188 ± 0.555 | 0.063 ± 0.067 |
| Share of kicks on the off 16ths | 0.099 ± 0.055 | 0.101 ± 0.042 | 0.379 ± 0.04 | 0 ± 0 | 0.375 ± 0.056 | 0 ± 0 | 0.396 ± 0.065 | 0.351 ± 0.058 |
| Share of bars with a half-time backbeat (snare on 3, not 2 or 4) | 0 ± 0 | 0 ± 0 | 0.875 ± 0.067 | 0 ± 0 | 0.906 ± 0.058 | 0 ± 0 | 0.891 ± 0.044 | 0 ± 0 |
| China and splash hits per bar (stacks) | 0 ± 0 | 0 ± 0 | 0.266 ± 0.141 | 0 ± 0 | 0.094 ± 0.111 | 0 ± 0 | 0.094 ± 0.146 | 0 ± 0 |
| Velocity spread (sd over all hits) | 18.19 ± 1.292 | 19.305 ± 1.508 | 29.87 ± 0.541 | 21.598 ± 0.26 | 28.66 ± 0.764 | 21.96 ± 0.673 | 25.012 ± 1.675 | 20.839 ± 0.882 |
| Fill length (beats with a tom, or two or more loud snare hits) | 3 ± 0 | 2.75 ± 0.463 | 2.875 ± 0.354 | 1.375 ± 0.518 | 2.125 ± 0.835 | 2 ± 0 | 2.125 ± 0.991 | 1.625 ± 0.518 |
| Share of hi-hat hits on the off 16ths | 0 ± 0 | 0 ± 0 | 0.015 ± 0.019 | 0 ± 0 | 0.147 ± 0.025 | 0 ± 0 | 0 ± 0 | 0 ± 0 |
| Share of bars identical to a stored pattern bar | 0.109 ± 0.044 | 0.141 ± 0.141 | 0 ± 0 | 0.703 ± 0.065 | 0 ± 0 | 0.328 ± 0.133 | 0 ± 0 | 0.016 ± 0.044 |
| Likeness to the closest stored bar (1 = identical) | 0.81 ± 0.015 | 0.819 ± 0.037 | 0.589 ± 0.025 | 0.956 ± 0.006 | 0.56 ± 0.028 | 0.905 ± 0.018 | 0.574 ± 0.031 | 0.794 ± 0.037 |

## Preregistered expectations

A difference counts when |d| ≥ 1 (larger than the pooled run-to-run sd) and the exact permutation p < 0.05.

| Arm vs | Measure | Expected | Means | d | p | Verdict |
|---|---|---|---|---|---|---|
| requested vs none | ghosts | > | 2.609 vs 0.188 | 10.37 | 0 | pass |
| requested vs contrast | ghosts | > | 2.609 vs 0.016 | 11.236 | 0 | pass |
| requested vs none | kick_syncopation | > | 0.379 vs 0.099 | 5.808 | 0 | pass |
| requested vs contrast | kick_syncopation | > | 0.379 vs 0 | 13.499 | 0 | pass |
| requested vs none | halftime | > | 0.875 vs 0 | 18.52 | 0 | pass |
| requested vs contrast | halftime | > | 0.875 vs 0 | 18.52 | 0 | pass |
| requested vs none | stacks | > | 0.266 vs 0 | 2.669 | 0 | pass |
| requested vs contrast | stacks | > | 0.266 vs 0 | 2.669 | 0 | pass |
| requested vs none | velocity_sd | > | 29.87 vs 18.19 | 11.796 | 0 | pass |
| requested vs contrast | velocity_sd | > | 29.87 vs 21.598 | 19.476 | 0 | pass |
| requested vs none | fill_beats | > | 2.875 vs 3 | -0.5 | 1 | FAIL: not in the expected direction |
| requested vs contrast | fill_beats | > | 2.875 vs 1.375 | 3.384 | 0.001 | pass |
| contrast vs none | ghosts | < | 0.016 vs 0.188 | -3.034 | 0.001 | pass |
| contrast vs none | kick_syncopation | < | 0 vs 0.099 | -2.534 | 0.001 | pass |
| contrast vs none | halftime | < | 0 vs 0 | 0 | 1 | FAIL: not in the expected direction |
| contrast vs none | fill_beats | < | 1.375 vs 3 | -4.44 | 0 | pass |
| contrast vs none | hat_sixteenths | < | 0 vs 0 | 0 | 1 | FAIL: not in the expected direction |
| saved-not-requested vs none | ghosts | same | 0.188 vs 0.188 | 0 | 1 | pass: no clear difference |
| saved-not-requested vs none | kick_syncopation | same | 0.101 vs 0.099 | 0.026 | 0.963 | pass: no clear difference |
| saved-not-requested vs none | halftime | same | 0 vs 0 | 0 | 1 | pass: no clear difference |
| saved-not-requested vs none | stacks | same | 0 vs 0 | 0 | 1 | pass: no clear difference |
| saved-not-requested vs none | velocity_sd | same | 19.305 vs 18.19 | 0.795 | 0.133 | pass: no clear difference |
| saved-not-requested vs none | fill_beats | same | 2.75 vs 3 | -0.764 | 0.467 | pass: no clear difference |
| saved-not-requested vs none | hat_sixteenths | same | 0 vs 0 | 0 | 1 | pass: no clear difference |
| requested vs name-only | ghosts | > | 2.609 vs 2.641 | -0.091 | 0.928 | FAIL: not in the expected direction |
| requested vs name-only | kick_syncopation | > | 0.379 vs 0.375 | 0.078 | 0.877 | WEAK: expected direction, within run-to-run variation |
| requested vs name-only | halftime | > | 0.875 vs 0.906 | -0.5 | 0.631 | FAIL: not in the expected direction |
| requested vs name-only | stacks | > | 0.266 vs 0.094 | 1.357 | 0.032 | pass |
| swapped vs name-only | ghosts | < | 0.078 vs 2.641 | -9.841 | 0 | pass |
| swapped vs name-only | kick_syncopation | < | 0 vs 0.375 | -9.501 | 0 | pass |
| swapped vs name-only | halftime | < | 0 vs 0.906 | -22.149 | 0 | pass |
| swapped vs name-only | hat_sixteenths | < | 0 vs 0.147 | -8.34 | 0 | pass |
| light vs requested | ghosts | < | 1.188 vs 2.609 | -3.13 | 0 | pass |
| light vs requested | kick_syncopation | < | 0.396 vs 0.379 | 0.31 | 0.545 | FAIL: not in the expected direction |
| light vs requested | velocity_sd | < | 25.012 vs 29.87 | -3.904 | 0 | pass |
| blend vs contrast | kick_syncopation | > | 0.351 vs 0 | 8.587 | 0 | pass |
| blend vs requested | ghosts | < | 0.063 vs 2.609 | -10.905 | 0 | pass |
| blend vs requested | halftime | < | 0 vs 0.875 | -18.52 | 0 | pass |

## Per-run checks (runs passing)

| Check | none | saved-not-requested | requested | contrast | name-only | swapped | light | blend |
|---|---|---|---|---|---|---|---|---|
| A part was written (16 notes or more) | 8/8 | 8/8 | 8/8 | 8/8 | 8/8 | 8/8 | 8/8 | 8/8 |
| Looked up or listed the influence records | 0/8 | 1/8 | 8/8 | 8/8 | 8/8 | 8/8 | 8/8 | 8/8 |
| Read the requested profile by its key | 0/8 | 0/8 | 8/8 | 8/8 | 8/8 | 8/8 | 8/8 | 8/8 |
| No stored pattern of two bars or more pasted whole | 8/8 | 8/8 | 8/8 | 8/8 | 8/8 | 8/8 | 8/8 | 8/8 |

## Blind judge (parts per pick, majority of votes)

| Arm | Expected | Picks |
|---|---|---|
| none | — | neither: 8 |
| saved-not-requested | — | neither: 7, phil-rudd: 1 |
| requested | sleep-token | sleep-token: 8 |
| contrast | phil-rudd | phil-rudd: 7, sleep-token: 1 |
| name-only | sleep-token | sleep-token: 8 |
| swapped | phil-rudd | phil-rudd: 8 |
| light | — | sleep-token: 8 |
| blend | — | phil-rudd: 2, neither: 6 |
