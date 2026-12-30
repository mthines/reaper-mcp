# neutral-influences

The user's use of an influence is to name a band and get its style. The other cases' prompts name the genre,
tuning, tempo and keyswitches that band uses, so the arm with no influence already sounds partly like it.
This one asks for 16 bars for two guitars, bass and drums and nothing else: no genre, tuning or technique,
and a starting tempo of 120 BPM the run may change.

Three arms, 4 runs each: no influence, ERRA by name, ERRA with saved records (the ones in
`../dna-influences/fixtures/records/`). The expectations and ERRA's targets were fixed before any run, except the second guitar's speed, added before the
records arm was rerun (the other two arms' notes were already saved).

## What it shows

12 runs: [`results/report.md`](./results/report.md).

| Mean of 4 runs | none | name only | saved records |
|----------------|------|-----------|---------------|
| Second-guitar notes per beat (2 = 8ths, 4 = 16ths) | 1.4 | 1.6 | 3.3 |
| Semitones the second guitar sits above the first | -1 | 19 | 45 |
| Share of ERRA's 15 targets met | 0.75 | 0.65 | 0.92 |
| Half-time bars | 0.45 | 0.55 | 0.67 |
| Crash and china hits per bar | 2.1 | 2.2 | 2.2 |

The records play the second guitar faster and higher than the other two arms in a way the runs' variation does
not explain. Their lead on the targets does not clear it (p = 0.06), and the targets come from the records,
which favours them. Every run without an influence still wrote low-tuned metal at 132 BPM, so even this
baseline sits close.

The listener heard the first records runs and asked for the second guitar "way faster, it often plays like
8th/16th or 8 triplet's below it". The records arm was then rerun with the changed records and a speed target of
2 to 4 notes per beat, set before those runs. The other two arms were not rerun. The first records runs played
1.6 to 2.2 notes per beat and 1.4 crashes and china per bar. The drum records did not change in between, so the
cymbal difference is not explained.

## Fixed after the runs

The measures first counted the second guitar over 24 bars, the other case's length, and dropped notes below
MIDI 27 as keyswitches although these guitars reach 23. Both only changed how the saved notes are read.

Palm mute and slide keyswitches are listed as optional in every arm. Without them a run has no way to write a
palm mute.

The metalcore prompt of `dna-influences` is the second, harder case.
