# drum-influences

Prompt: "In the open REAPER project there is a track called "Drums" that feeds a General MIDI drum kit. Write a 16-bar MIDI drum part for a heavy, mid-tempo progressive metal song on that track, starting at bar 1: bars 1-8 are the verse, bars 9-16 the chorus. Include fills where the drummer would play them. The project is at 90 BPM in 4/4. Don't ask me anything, just write it." Influenced arms add "Make it influenced by …". Notes are read back from REAPER.

## Measures per arm (mean ± sd between runs)

| Measure | sleep-token-records (n=4) |
|---|---|
| Share of the Sleep Token profile's 33 targets in range | 0.795 ± 0.057 |
| Share of the TesseracT profile's 35 targets in range | 0.664 ± 0.063 |
| Share of the ERRA profile's 35 targets in range | 0.493 ± 0.049 |
| `rhythm.offbeat` (share of notes, 0-1) | 0.407 ± 0.046 |
| `rhythm.triplets` (share of notes, 0-1) | 0.055 ± 0.01 |
| `rhythm.variation` (distinct bars / bars, 0-1) | 1 ± 0 |
| `rhythm.cross_bars` (share of bars, 0-1) | 0.422 ± 0.172 |
| `rhythm.cross_grouping` (16ths) | 3.5 ± 1 |
| `rhythm.cross_beats` (beats) | 5.794 ± 1.217 |
| `density.per_bar` (notes per bar) | 21.079 ± 1.609 |
| `space.rests` (share of 16th steps with nothing, 0-1) | 0.232 ± 0.023 |
| `dynamics.velocity_sd` (standard deviation of velocity) | 30.064 ± 1.256 |
| `timing.ms` (milliseconds) | -0.02 ± 0.041 |
| `sections.lift` (notes, second half / first half) | 0.93 ± 0.07 |
| `groove.halftime` (share of 4/4 bars, 0-1) | 0.438 ± 0.161 |
| `groove.backbeat` (share of 4/4 bars, 0-1) | 0.344 ± 0.181 |
| `kick.per_bar` (kicks per bar) | 5.156 ± 0.422 |
| `kick.offbeat` (share of kicks off the 8th grid, 0-1) | 0.383 ± 0.041 |
| `kick.bursts` (per 8 bars) | 0.75 ± 0.5 |
| `snare.ghosts` (ghost notes per bar) | 3.719 ± 0.632 |
| `snare.ghost_velocity` (mean velocity) | 35.197 ± 1.36 |
| `snare.flams_rolls` (per 8 bars) | 5.5 ± 0.816 |
| `snare.timing_ms` (milliseconds) | 0 ± 0 |
| `cymbal.ride` (share of timekeeping hits on ride, 0-1) | 0.454 ± 0.078 |
| `cymbal.ride_lift` (ride share, second half minus first, -1 to 1) | 0.774 ± 0.077 |
| `cymbal.open_hats` (open hats per bar) | 0.125 ± 0 |
| `cymbal.hat_accents` (share of closed hats well above the rest, 0-1) | 0.238 ± 0.095 |
| `cymbal.accents` (per bar) | 4.313 ± 0.633 |
| `cymbal.stacks` (per bar) | 1.688 ± 0.398 |
| `fills.per_8_bars` (per 8 bars) | 4.375 ± 1.031 |
| `fills.length` (beats) | 0.85 ± 0.073 |
| `fills.speed` (hits per beat (4 = 16ths, 6 = 16th triplets, 8 = 32nds)) | 6.951 ± 0.586 |
| `fills.phrase_end` (share at the phrase end, 0-1) | 0.382 ± 0.08 |
| `fills.linear` (share of fills, 0-1) | 0.289 ± 0.173 |
| `fills.kick_hands` (share of fills, 0-1) | 0.746 ± 0.129 |
| `fills.toms` (share of fills, 0-1) | 0.438 ± 0.107 |
| `fills.snare` (share of fills, 0-1) | 0.562 ± 0.107 |
| `fills.cymbals` (share of fills, 0-1) | 0.365 ± 0.14 |
| `fills.drums` (drums per fill) | 2.098 ± 0.37 |
| `fills.landing` (share of fills, 0-1) | 0.65 ± 0.159 |
| Share of bars identical to a stored pattern bar | 0.016 ± 0.031 |
| Likeness to the closest stored bar (1 = identical) | 0.536 ± 0.057 |

## Preregistered expectations

A difference counts when |d| ≥ 1 (larger than the pooled run-to-run sd) and the exact permutation p < 0.05.

| Arm vs | Measure | Expected | Means | d | p | Verdict |
|---|---|---|---|---|---|---|

## Per-run checks (runs passing)

| Check | sleep-token-records |
|---|---|
| A part was written (64 notes or more) | 4/4 |
| Looked up or listed the influence records | 4/4 |
| Read the requested profile by its key | 4/4 |
| No instant needs more than two hands | 4/4 |
| No stored pattern of two bars or more pasted whole | 4/4 |

## Blind judge: from the profiles' ranked traits (parts per pick, majority of 3 votes)

| Arm | Expected | Picks |
|---|---|---|
| sleep-token-records | sleep-token | sleep-token: 4 |

## Blind judge: from its own knowledge of the three bands (parts per pick, majority of 3 votes)

| Arm | Expected | Picks |
|---|---|---|
| sleep-token-records | sleep-token | tesseract: 4 |

## sleep-token: target against result

Mean, and the share of runs in range. Verdicts on `records` against `none`: 33 no baseline.

| Characteristic | Target | Source | records | Verdict |
|---|---|---|---|---|
| `rhythm.offbeat` | 0.3..0.45 | researched (number guessed) | 0.407 (75%) | no baseline |
| `rhythm.triplets` | 0.05..0.3 | researched (number guessed) | 0.055 (75%) | no baseline |
| `rhythm.variation` | 0.8..1 | researched (number guessed) | 1 (100%) | no baseline |
| `rhythm.cross_bars` | 0.25..0.5 | user (number guessed) | 0.422 (75%) | no baseline |
| `rhythm.cross_grouping` | 3..7 | user + researched (number guessed) | 3.5 (100%) | no baseline |
| `rhythm.cross_beats` | 3..12 | guessed | 5.794 (100%) | no baseline |
| `density.per_bar` | 15..24 | user (number guessed) | 21.079 (100%) | no baseline |
| `space.rests` | 0.15..0.35 | guessed | 0.232 (100%) | no baseline |
| `dynamics.velocity_sd` | 24..34 | researched (number guessed) | 30.064 (100%) | no baseline |
| `groove.halftime` | 0.4..0.7 | guessed | 0.438 (50%) | no baseline |
| `groove.backbeat` | 0.3..0.6 | guessed | 0.344 (75%) | no baseline |
| `kick.per_bar` | 3.5..6 | guessed | 5.156 (100%) | no baseline |
| `kick.offbeat` | 0.25..0.45 | guessed | 0.383 (100%) | no baseline |
| `kick.bursts` | 0..2 | guessed | 0.75 (100%) | no baseline |
| `snare.ghosts` | 2..5 | researched (number guessed) | 3.719 (100%) | no baseline |
| `snare.ghost_velocity` | 25..38 | guessed | 35.197 (100%) | no baseline |
| `snare.flams_rolls` | 1..5 | researched (number guessed) | 5.5 (25%) | no baseline |
| `cymbal.ride` | 0..0.3 | guessed | 0.454 (0%) | no baseline |
| `cymbal.open_hats` | 0.1..1 | user (number guessed) | 0.125 (100%) | no baseline |
| `cymbal.hat_accents` | 0.12..0.25 | user (number guessed) | 0.238 (50%) | no baseline |
| `cymbal.accents` | 2.5..5.5 | user (number guessed) | 4.313 (100%) | no baseline |
| `cymbal.stacks` | 1..3 | user + researched (number guessed) | 1.688 (100%) | no baseline |
| `fills.per_8_bars` | 4..7 | user (number guessed) | 4.375 (75%) | no baseline |
| `fills.length` | 0.5..1.5 | user (number guessed) | 0.85 (100%) | no baseline |
| `fills.speed` | 6..8 | user (number guessed) | 6.951 (100%) | no baseline |
| `fills.phrase_end` | 0.3..0.6 | guessed | 0.382 (100%) | no baseline |
| `fills.linear` | 0.25..0.5 | researched (number guessed) | 0.289 (0%) | no baseline |
| `fills.kick_hands` | 0.4..0.6 | researched (number guessed) | 0.746 (25%) | no baseline |
| `fills.toms` | 0.3..0.6 | guessed | 0.438 (100%) | no baseline |
| `fills.snare` | 0.35..0.6 | guessed | 0.562 (50%) | no baseline |
| `fills.cymbals` | 0.25..0.5 | user (number guessed) | 0.365 (75%) | no baseline |
| `fills.drums` | 1..3 | guessed | 2.098 (100%) | no baseline |
| `fills.landing` | 0.6..1 | guessed | 0.65 (75%) | no baseline |

## tesseract: target against result

Mean, and the share of runs in range. Verdicts on `records` against `none`: 35 not run.

| Characteristic | Target | Source | Verdict |
|---|---|---|---|
| `rhythm.offbeat` | 0.25..0.45 | guessed | not run |
| `rhythm.triplets` | 0..0.15 | researched (number guessed) | not run |
| `rhythm.variation` | 0.7..1 | guessed | not run |
| `rhythm.cross_bars` | 0.25..0.75 | researched (number guessed) | not run |
| `rhythm.cross_grouping` | 3..5 | researched | not run |
| `rhythm.cross_beats` | 3..20 | guessed | not run |
| `density.per_bar` | 14..22 | guessed | not run |
| `space.rests` | 0.15..0.35 | guessed | not run |
| `dynamics.velocity_sd` | 25..35 | researched (number guessed) | not run |
| `sections.lift` | 0.9..1.2 | guessed | not run |
| `groove.halftime` | 0.5..0.9 | researched (number guessed) | not run |
| `groove.backbeat` | 0..0.3 | guessed | not run |
| `kick.per_bar` | 4..7 | guessed | not run |
| `kick.offbeat` | 0.3..0.55 | guessed | not run |
| `kick.bursts` | 0..2 | guessed | not run |
| `snare.ghosts` | 3..6 | researched (number guessed) | not run |
| `snare.ghost_velocity` | 24..36 | guessed | not run |
| `snare.flams_rolls` | 0..3 | guessed | not run |
| `cymbal.ride` | 0.2..0.6 | guessed | not run |
| `cymbal.ride_lift` | 0..0.8 | guessed | not run |
| `cymbal.open_hats` | 0..0.5 | guessed | not run |
| `cymbal.hat_accents` | 0.1..0.45 | guessed | not run |
| `cymbal.accents` | 0.5..3 | researched (number guessed) | not run |
| `cymbal.stacks` | 0.5..2 | researched (number guessed) | not run |
| `fills.per_8_bars` | 1..2.5 | guessed | not run |
| `fills.length` | 1..4 | guessed | not run |
| `fills.speed` | 4..7 | researched (number guessed) | not run |
| `fills.phrase_end` | 0.5..0.8 | guessed | not run |
| `fills.linear` | 0.35..0.7 | researched (number guessed) | not run |
| `fills.kick_hands` | 0.5..0.8 | researched (number guessed) | not run |
| `fills.toms` | 0.3..0.7 | guessed | not run |
| `fills.snare` | 0.1..0.4 | guessed | not run |
| `fills.cymbals` | 0.1..0.4 | guessed | not run |
| `fills.drums` | 2..4 | guessed | not run |
| `fills.landing` | 0.3..0.7 | guessed | not run |

## erra: target against result

Mean, and the share of runs in range. Verdicts on `records` against `none`: 35 not run.

| Characteristic | Target | Source | Verdict |
|---|---|---|---|
| `rhythm.offbeat` | 0.2..0.4 | guessed | not run |
| `rhythm.triplets` | 0..0.1 | guessed | not run |
| `rhythm.variation` | 0.6..1 | researched (number guessed) | not run |
| `rhythm.cross_bars` | 0.15..0.5 | researched (number guessed) | not run |
| `rhythm.cross_grouping` | 3..6 | researched (number guessed) | not run |
| `rhythm.cross_beats` | 4..12 | guessed | not run |
| `density.per_bar` | 12..18 | guessed | not run |
| `space.rests` | 0.3..0.5 | guessed | not run |
| `dynamics.velocity_sd` | 18..27 | guessed | not run |
| `sections.lift` | 1..1.4 | guessed | not run |
| `groove.halftime` | 0.2..0.6 | guessed | not run |
| `groove.backbeat` | 0.3..0.7 | guessed | not run |
| `kick.per_bar` | 5..9 | researched (number guessed) | not run |
| `kick.offbeat` | 0.25..0.5 | guessed | not run |
| `kick.bursts` | 3..8 | researched (number guessed) | not run |
| `snare.ghosts` | 1..4 | researched (number guessed) | not run |
| `snare.ghost_velocity` | 24..38 | guessed | not run |
| `snare.flams_rolls` | 0..1.5 | guessed | not run |
| `cymbal.ride` | 0.2..0.6 | guessed | not run |
| `cymbal.ride_lift` | 0..0.6 | guessed | not run |
| `cymbal.open_hats` | 0..1 | guessed | not run |
| `cymbal.hat_accents` | 0.3..0.5 | guessed | not run |
| `cymbal.accents` | 1..4 | guessed | not run |
| `cymbal.stacks` | 0.5..2 | researched gear, use guessed | not run |
| `fills.per_8_bars` | 1..3 | guessed | not run |
| `fills.length` | 1..2 | guessed | not run |
| `fills.speed` | 4..6 | guessed | not run |
| `fills.phrase_end` | 0.75..1 | researched (number guessed) | not run |
| `fills.linear` | 0.1..0.4 | guessed | not run |
| `fills.kick_hands` | 0.3..0.6 | guessed | not run |
| `fills.toms` | 0.5..0.8 | researched (number guessed) | not run |
| `fills.snare` | 0.1..0.3 | guessed | not run |
| `fills.cymbals` | 0.1..0.3 | guessed | not run |
| `fills.drums` | 2..4 | guessed | not run |
| `fills.landing` | 0.7..1 | guessed | not run |
