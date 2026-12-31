# Evals

Does a skill or feature change what the agent does in REAPER? Each case runs a real headless agent
(Claude Code) against this checkout's server and a live REAPER, reads the result back from REAPER, and
compares arms over several runs.

| Case | Question |
|------|----------|
| [`drum-influences`](./drum-influences/) | Does a saved drum influence change the MIDI written, only when asked for? [What it shows and what it does not](./drum-influences/README.md) |
| [`bass-influences`](./bass-influences/) | Does a saved bass influence change the line written over a given drum part and chords, only when asked for? |
| [`composition-influences`](./composition-influences/) | Does a saved band influence change how guitar, bass and drums connect? |
| [`dna-influences`](./dna-influences/) | Do a band's saved records add to what its name alone gets, with two guitars? |
| [`neutral-influences`](./neutral-influences/) | The same, on a prompt that names nothing else of the band's |
| [`progressive-influences`](./progressive-influences/) | Does the `progressive metal` built-in style come through, and stay apart from `metalcore`? |
| [`pop-influences`](./pop-influences/) | Does the `pop` built-in style come through? Written, never run to completion |

## Run

Needs REAPER running with this checkout's bridge, the `claude` and `lorekit` CLIs
(`npm i -g @anthropic-ai/claude-code @lorekit/cli`) and `ANTHROPIC_API_KEY`. The case empties the open
project, so use a scratch REAPER (`REAPER_RESOURCE_PATH` picks which one).

```bash
pnpm nx build reaper-mcp-server
node evals/run.mjs drum-influences --out /tmp/try --runs 1 --arms requested   # one run while iterating
node evals/run.mjs drum-influences                                            # all arms; resumes where it stopped
node evals/run.mjs drum-influences --report    # recompute the report from results/raw
node evals/run.mjs drum-influences --verify    # fail unless the committed report follows from the raw runs
node evals/run.mjs drum-influences --records   # re-make the fixtures with the skill under test (web research)
```

A run keeps the files it already has, so delete `results/raw/` to measure a change from scratch.
Every run gets a throwaway `HOME` and a local LoreKit store seeded from the case's fixtures: your
skills, settings and LoreKit records are neither read nor written. A full `drum-influences` run is
48 agent runs (64 with `light` and `blend`), about an hour and $10. Not part of CI; CI only tests the runner and the measures
(`evals/lib/*.test.mjs`).

## Add a case

A case is a folder with a `case.mjs` whose default export takes the folder and returns:

| Field | What it is |
|-------|------------|
| `name`, `description`, `model`, `runs`, `minRuns` | `minRuns` is what `--verify` asks of every arm |
| `arms` | `{ id, prompt, records, disallowedTools }`: `records` are folders under `fixtures/records/` (LoreKit local-store layout); `disallowedTools` (optional) are denied to that arm's agent |
| `setup(reaper)` | Put the project in the same state before every run; `reaper.call(tool, args)` is any server tool |
| `collect(reaper)` | What the run produced, as JSON, read back from REAPER |
| `measures` | `{ id, label, of(output, run) → number }` |
| `expectations` | `{ arm, against, measure, direction }` with `>`, `<` or `same` |
| `checks` | optional `{ id, label, of(output, run) → boolean }`, counted per arm |
| `judges` | optional `[{ id, label, model, votes, question, options: [{ id, description }], expected: { arm: id }, render(output) }]` |
| `targets` | optional `[{ id, baseline, judged, columns: [{ label, arm }], rows: [{ measure, range: [low, high], evidence }] }]`: a table of target against result, one verdict per row (`followed`, `default`, `partly`, `ignored`, `lost`; `not run` or `no baseline` when the judged or baseline arm has no runs) |
| `recordSources` | optional `{ name, prompt }` for `--records` |

The runner and `lib/` need no change. Commit the measures and expected directions before the first run,
so they can't follow the results.

**Verdicts.** `pass` needs the expected direction, a gap of at least one pooled run-to-run standard
deviation (|d| ≥ 1) and an exact permutation p < 0.05. `WEAK` is the right direction without that.
`same` passes when no such gap shows, which is weaker evidence than a pass: it only says none was
found. A report has many comparisons and no correction for that, so read one isolated pass with care.

The layout follows `claude plugin eval`'s `evals/<case>/`, but not its format: that has no custom-code
graders and only compares with and without a plugin.
