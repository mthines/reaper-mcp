# drum-influences

Does a saved drum influence change the MIDI written in REAPER, and only when asked for?
Numbers: [`results/report.md`](./results/report.md) (8 runs per arm, Claude Sonnet 5.6, REAPER 7.86 on Linux,
General MIDI names, 90 BPM, 8 bars).

## Arms

| Arm | Records seeded | The prompt asks for |
|-----|----------------|---------------------|
| `none` | none | no influence |
| `saved-not-requested` | Sleep Token, Phil Rudd | no influence |
| `requested` | both | Sleep Token |
| `contrast` | both | Phil Rudd |
| `name-only` | none | Sleep Token |
| `swapped` | Phil Rudd's, saved under Sleep Token's name | Sleep Token |
| `light`, `blend` | both | Sleep Token lightly; kick from Sleep Token, the rest from Phil Rudd |

## What it shows

- **The request changes the notes.** Asking for Sleep Token moved ghost notes per bar from 0.2 to 2.6, kicks
  on the off 16ths from 10% to 38% and half-time bars from 0% to 88%, far outside the spread between runs.
- **The saved records can override the name.** With Phil Rudd's records under Sleep Token's name, the parts
  had Phil Rudd's backbeat, ghost-note and kick numbers and the blind judge picked Phil Rudd 8 of 8 times.
- **A saved influence that isn't asked for changes no measure clearly.** 7 of 8 such runs did not read it.
  Run 8 listed memory without a filter, which returns every record's body, so that agent saw them. Its part
  looks like the arm's others: no ghost notes, half-time bars or stacks, 6% of kicks on the off 16ths
  (arm: 4–15%), velocity spread 18 (17–21), and the judge picked neither.

## What it does not show

- **That the records add much for a famous band.** For Sleep Token the saved records add little over the
  model's own knowledge: `name-only` matches `requested` on ghost notes, half-time and kick syncopation. Of the
  four expectations written for this comparison only china and splash hits passed (p = 0.03). Hi-hat hits on
  the off 16ths (1.5% with the records, 15% from the name alone, p < 0.001) and velocity spread (29.9 vs 28.7,
  p = 0.004) differ too, but no requested-vs-name-only expectation was written for either beforehand. Kick
  syncopation passed in round 1 and not in round 2.
- **That a part sounds like the real drummer.** Both profiles come from web research and guesses, not audio,
  and the judge's two descriptions were written from those profiles.
- **Much variation for a plain style.** 70% of the bars in `contrast` parts equal a stored bar (11% without
  any influence: a plain rock beat repeats by nature). No run pasted a stored block of two bars or more.
- **Anything about** supplied audio or MIDI, odd meters or triplets in an agent's part, other models, or other kits.

Failed expectations, unchanged since they were written: fill length is not longer than without an influence
(the default part already fills about 3 beats), and two "Phil Rudd has less than none" measures were already
0 without an influence. `light` has fewer ghost notes and a narrower velocity spread than heavy, but not less
kick syncopation.

## History

[`results/round-1/report.md`](./results/round-1/report.md) is the run before `/editing` was told not to reuse
two stored bars in a row: 4 of its 16 parts written from Phil Rudd's records pasted a two-bar block. Its raw
runs are not kept, to keep the repository small.

Before round 1, a one-run pilot showed that requested runs never read the records (`/editing` pointed at a
file it could not find, and the agent wrote from memory). The fix, the `swapped` arm and the check that the
profile is read by its key came from that pilot. The measures and the directions already written did not change.

## Records

`fixtures/records/` holds what `/add-influence` saved on 2026-12-30. `--records` re-makes `sleep-token` and
`phil-rudd`; `swapped` is `phil-rudd` with the names replaced, so redo it by hand afterwards.
