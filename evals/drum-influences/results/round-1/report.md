# drum-influences

Prompt: "In the open REAPER project there is a track called "Drums" that feeds a General MIDI drum kit. Write an 8-bar MIDI drum part for the verse of a heavy, mid-tempo rock song on that track, starting at bar 1. The project is at 90 BPM in 4/4. Don't ask me anything, just write it." Requested arms add "Make it influenced by …". Notes are read back from REAPER.

## Measures per arm (mean ± sd between runs)

| Measure | none (n=8) | saved-not-requested (n=8) | requested (n=8) | contrast (n=8) | name-only (n=8) | swapped (n=8) |
|---|---|---|---|---|---|---|
| Ghost notes per bar (snare, velocity ≤ 45) | 0.25 ± 0.116 | 0.281 ± 0.129 | 2.953 ± 0.463 | 0.094 ± 0.058 | 2.75 ± 0.406 | 0.094 ± 0.058 |
| Share of kicks on the off 16ths | 0.059 ± 0.051 | 0.107 ± 0.052 | 0.359 ± 0.049 | 0 ± 0 | 0.305 ± 0.032 | 0 ± 0 |
| Share of bars with a half-time backbeat (snare on 3, not 2 or 4) | 0 ± 0 | 0 ± 0 | 0.891 ± 0.08 | 0 ± 0 | 0.891 ± 0.08 | 0 ± 0 |
| China and splash hits per bar (stacks) | 0 ± 0 | 0 ± 0 | 0.234 ± 0.104 | 0 ± 0 | 0 ± 0 | 0 ± 0 |
| Velocity spread (sd over all hits) | 17.933 ± 1.772 | 19.224 ± 1.746 | 30.23 ± 1.115 | 21.992 ± 0.683 | 28.758 ± 0.843 | 21.845 ± 0.589 |
| Fill length (beats with a tom, or two or more loud snare hits) | 3.125 ± 0.835 | 3 ± 0 | 3 ± 0 | 1.125 ± 0.354 | 2.375 ± 0.518 | 2 ± 0 |
| Share of hi-hat hits on the off 16ths | 0 ± 0 | 0 ± 0 | 0.011 ± 0.018 | 0 ± 0 | 0.131 ± 0.057 | 0 ± 0 |
| Share of bars identical to a stored pattern bar | 0.094 ± 0.129 | 0.156 ± 0.088 | 0 ± 0 | 0.688 ± 0.094 | 0 ± 0 | 0.531 ± 0.088 |
| Likeness to the closest stored bar (1 = identical) | 0.804 ± 0.041 | 0.803 ± 0.018 | 0.629 ± 0.04 | 0.948 ± 0.016 | 0.529 ± 0.06 | 0.923 ± 0.022 |

## Preregistered expectations

A difference counts when |d| ≥ 1 (larger than the pooled run-to-run sd) and the exact permutation p < 0.05.

| Arm vs | Measure | Expected | Means | d | p | Verdict |
|---|---|---|---|---|---|---|
| requested vs none | ghosts | > | 2.953 vs 0.25 | 8.017 | 0 | pass |
| requested vs contrast | ghosts | > | 2.953 vs 0.094 | 8.674 | 0 | pass |
| requested vs none | kick_syncopation | > | 0.359 vs 0.059 | 6.003 | 0 | pass |
| requested vs contrast | kick_syncopation | > | 0.359 vs 0 | 10.289 | 0 | pass |
| requested vs none | halftime | > | 0.891 vs 0 | 15.723 | 0 | pass |
| requested vs contrast | halftime | > | 0.891 vs 0 | 15.723 | 0 | pass |
| requested vs none | stacks | > | 0.234 vs 0 | 3.177 | 0 | pass |
| requested vs contrast | stacks | > | 0.234 vs 0 | 3.177 | 0 | pass |
| requested vs none | velocity_sd | > | 30.23 vs 17.933 | 8.305 | 0 | pass |
| requested vs contrast | velocity_sd | > | 30.23 vs 21.992 | 8.909 | 0 | pass |
| requested vs none | fill_beats | > | 3 vs 3.125 | -0.212 | 1 | FAIL: not in the expected direction |
| requested vs contrast | fill_beats | > | 3 vs 1.125 | 7.5 | 0 | pass |
| contrast vs none | ghosts | < | 0.094 vs 0.25 | -1.708 | 0.013 | pass |
| contrast vs none | kick_syncopation | < | 0 vs 0.059 | -1.656 | 0.026 | pass |
| contrast vs none | halftime | < | 0 vs 0 | 0 | 1 | FAIL: not in the expected direction |
| contrast vs none | fill_beats | < | 1.125 vs 3.125 | -3.121 | 0 | pass |
| contrast vs none | hat_sixteenths | < | 0 vs 0 | 0 | 1 | FAIL: not in the expected direction |
| saved-not-requested vs none | ghosts | same | 0.281 vs 0.25 | 0.255 | 0.775 | pass: no clear difference |
| saved-not-requested vs none | kick_syncopation | same | 0.107 vs 0.059 | 0.938 | 0.081 | pass: no clear difference |
| saved-not-requested vs none | halftime | same | 0 vs 0 | 0 | 1 | pass: no clear difference |
| saved-not-requested vs none | stacks | same | 0 vs 0 | 0 | 1 | pass: no clear difference |
| saved-not-requested vs none | velocity_sd | same | 19.224 vs 17.933 | 0.734 | 0.167 | pass: no clear difference |
| saved-not-requested vs none | fill_beats | same | 3 vs 3.125 | -0.212 | 1 | pass: no clear difference |
| saved-not-requested vs none | hat_sixteenths | same | 0 vs 0 | 0 | 1 | pass: no clear difference |
| requested vs name-only | ghosts | > | 2.953 vs 2.75 | 0.467 | 0.403 | WEAK: expected direction, within run-to-run variation |
| requested vs name-only | kick_syncopation | > | 0.359 vs 0.305 | 1.313 | 0.02 | pass |
| requested vs name-only | halftime | > | 0.891 vs 0.891 | 0 | 1 | FAIL: not in the expected direction |
| requested vs name-only | stacks | > | 0.234 vs 0 | 3.177 | 0 | pass |
| swapped vs name-only | ghosts | < | 0.094 vs 2.75 | -9.151 | 0 | pass |
| swapped vs name-only | kick_syncopation | < | 0 vs 0.305 | -13.444 | 0 | pass |
| swapped vs name-only | halftime | < | 0 vs 0.891 | -15.723 | 0 | pass |
| swapped vs name-only | hat_sixteenths | < | 0 vs 0.131 | -3.244 | 0 | pass |

## Per-run checks (runs passing)

| Check | none | saved-not-requested | requested | contrast | name-only | swapped |
|---|---|---|---|---|---|---|
| A part was written (16 notes or more) | 8/8 | 8/8 | 8/8 | 8/8 | 8/8 | 8/8 |
| Looked up an influence record | 0/8 | 0/8 | 8/8 | 8/8 | 8/8 | 8/8 |
| Read the requested profile by its key | 0/8 | 0/8 | 8/8 | 8/8 | 8/8 | 8/8 |
| No stored pattern of two bars or more pasted whole | 8/8 | 8/8 | 8/8 | 7/8 | 8/8 | 5/8 |

## Blind judge (parts per pick, majority of votes)

| Arm | Expected | Picks |
|---|---|---|
| none | — | phil-rudd: 1, neither: 7 |
| saved-not-requested | — | neither: 8 |
| requested | sleep-token | sleep-token: 8 |
| contrast | phil-rudd | phil-rudd: 8 |
| name-only | sleep-token | sleep-token: 8 |
| swapped | phil-rudd | phil-rudd: 7, neither: 1 |
