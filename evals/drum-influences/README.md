# drum-influences

Does a saved drum influence change the MIDI written in REAPER beyond what the drummer's name does, only
when asked for, and can three drummers be told apart?
Numbers: [`results/report.md`](./results/report.md) (52 runs, 5 or 6 per arm, Claude Sonnet 5.6, REAPER on
Linux, General MIDI, 90 BPM, 16 bars). The case asks for 8 runs; it was stopped early to save cost, above
its minimum of 5.

## Arms

| Arm | Records seeded | The prompt asks for |
|-----|----------------|---------------------|
| `none` | none | no influence |
| `saved-not-requested` | Sleep Token, TesseracT, ERRA | no influence |
| `sleep-token-previous` | the earlier Sleep Token records | Sleep Token |
| `<drummer>-name` | none | that drummer |
| `<drummer>-records` | all three | that drummer |

Each profile lists a target range per characteristic of the checklist
(`knowledge/reference/influences.md`, `influences-drums.md`). `match.<drummer>` is the share of that
drummer's targets a part meets, so every arm is scored against every drummer.

After the runs, review changed `fills.landing` to leave out a fill the part ends on, which no crash could
follow. The numbers are recomputed from the same notes; during the runs `drum_grid_to_midi` still counted
that fill.

## What it shows

| Share of the drummer's own targets met | none | name only | saved records |
|---|---|---|---|
| Sleep Token | 0.35 | 0.53 | **0.86** (earlier records: 0.47) |
| TesseracT | 0.52 | 0.75 | 0.79 |
| ERRA | 0.67 | 0.75 | 0.71 |

- **Sleep Token's records shape the part well beyond the name.** 4.9 fills per 8 bars against 1.9, fills
  0.9 beats long against 1.5, 6.6 hits per beat against 5.3, 4.8 accents per bar against 2.2; all pass.
- **A saved influence that isn't asked for is not read** (0 of 6 runs looked).
- **No stored block of two bars or more was pasted**, and at most 2% of bars equal a stored bar.

## What it does not show

- **That ERRA's records add anything.** They score no better than the name alone.
- **That TesseracT's records add much:** 0.79 against 0.75 is within the spread between runs.
- **That no measure moves without a request.** Polyrhythm bars differ between `saved-not-requested` and
  `none` (0.23 against 0.06), although none of those runs read a record. 35 comparisons run without a
  correction for their number.
- **That a part sounds like the real drummer.** Targets come from web research, the user's description and
  guesses, not audio. A match score shows the part follows its profile, and only the records arms see the
  targets.
- **That the judges tell all three apart.** The judge given the profiles' traits picks Sleep Token and
  TesseracT for their records, but picks ERRA for every plain part too. The judge using its own idea of the
  bands hears TesseracT in every ERRA part and in 4 of 6 Sleep Token parts written from the saved records.

## One person's listening

On 2026-12-30 the user heard General MIDI and own-kit renders of the first run of `none`, the three records
arms and `sleep-token-previous`. **TesseracT and the new Sleep Token sounded close to what he expected.** He
gave no verdict on ERRA. This is one listener, not a score.

So the Sleep Token and TesseracT records here are **the versions to beat**: compare a new version against
them and keep these unless it is better. ERRA's records need work.

## History

[`results/round-1/report.md`](./results/round-1/report.md) and
[`results/round-2/report.md`](./results/round-2/report.md) are the earlier rounds: Sleep Token against Phil
Rudd with no numeric targets. There the saved records added little over the name, records saved under
another drummer's name did steer the part, and an early run pasted stored blocks before `/editing` was told
not to. Their raw runs are not kept, to keep the repository small.

## Records

`fixtures/records/` holds what `/add-influence` saved. `--records` re-makes them with web research;
`sleep-token-v1` is the earlier round's Sleep Token, kept as the `sleep-token-previous` arm. The Sleep Token
records include the user's own description of the drummer.

## Reading-rule check

`results/rule-check/`: 4 `sleep-token-records` runs after the rule became "a record adds to what the writer
knows, never replaces it". Share of the Sleep Token profile's targets met: 0.80, against 0.86 in the 6 runs
in `results/` and 0.53 by name alone there. The drop is within run-to-run variation (p = 0.11), so a small
loss is not ruled out. Other things changed between the two sets as well.
