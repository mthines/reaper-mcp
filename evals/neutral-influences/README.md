# neutral-influences

The user's use of an influence is to name a band and get its style. The other cases' prompts name the genre,
tuning, tempo and keyswitches that band uses, so the arm with no influence already sounds partly like it.
This one asks for 16 bars for two guitars, bass and drums and nothing else: no genre, tuning or technique,
and a starting tempo of 120 BPM the run may change.

Three arms, 4 runs each: no influence, ERRA by name, ERRA with saved records (the ones in
`../dna-influences/fixtures/records/`). The expectations and ERRA's targets were fixed before any run.

## What it shows

12 runs: [`results/report.md`](./results/report.md).

| Mean of 4 runs | none | name only | saved records |
|----------------|------|-----------|---------------|
| Share of ERRA's 14 targets met | 0.80 | 0.68 | 0.88 |
| Semitones the second guitar sits above the first | -1 | 19 | 42 |
| Half-time bars | 0.45 | 0.55 | 0.75 |
| Crash and china hits per bar | 2.1 | 2.2 | 1.4 |

The records put the second guitar higher than the other two arms in a way the runs' variation does not
explain. Their lead on the targets does not clear it (p = 0.09 against the name), and the targets come from
the records, which favours them. **The records still give fewer crashes and china.** Every run without an
influence still wrote low-tuned metal at 132 BPM, so even this baseline sits close.

## Fixed after the runs

The measures first counted the second guitar over 24 bars, the other case's length, and dropped notes below
MIDI 27 as keyswitches although these guitars reach 23. Both only changed how the saved notes are read.

Palm mute and slide keyswitches are listed as optional in every arm. Without them a run has no way to write a
palm mute.

The metalcore prompt of `dna-influences` is the second, harder case.
