# dna-influences

Do ERRA's saved composition DNA and instrument records add to what the name alone gets, in a 24-bar passage
with two guitars? Name only is the arm to beat, and both arms get the same four tracks.

It exists because of a listening result on the earlier `composition-influences` runs (see that README): the
clips missed "the ambient/high tapping guitars. They're low in the mix but always there it feels like."

## What it shows

8 runs, 4 per arm: [`results/report.md`](./results/report.md).

| Mean of 4 runs | name only | saved records |
|----------------|-----------|---------------|
| Semitones the second guitar sits above the first | 14.5 (-3, -1, 41, 21) | 41.5 (38 to 46) |
| Second-guitar velocity against the first | -3 | -35 |
| Second-guitar notes that do not double the first | 0.36 | 0.84 |
| Half-time bars (recordings: 0.33-0.77) | 0.13 | 0.61 |
| Backbeat bars (recordings: 0.06-0.33) | 0.84 | 0.28 |
| Crash and china hits per bar | 2.3 | 1.7 |

With records the second guitar is a separate, high, quiet part in every run; by name alone it is that in half of
them. Of the three expectations only "quieter" passes. "Higher" is in the right direction but within
run-to-run variation, and "sounds in more bars" cannot be tested: the prompt asks for all four parts, so both
arms play it throughout.

**The records still dry out the cymbals** (fewer crashes and china, more closed hats), though less than before.
The stored grooves still ride the hats.

## What the earlier records narrowed

Read from the saved runs of `composition-influences` (16 bars, name only against records):

| Per passage | name only, 4 runs | records, the 3 runs that read them |
|---|---|---|
| Guitar notes at D#3 or above | 21 to 34 | 0, 3, 13 |
| Highest guitar note (MIDI) | 68 to 78 | 45 to 61 |
| Closed hats | 0 to 31 | 41 to 43 |
| China | 22 to 42 | 15 to 21 |

The fourth records run read nothing and wrote 50 high notes. The stored examples sat low (a "high melody" at
MIDI 39 to 53), guessed rows set limits, and the reading rule said a record beats the writer's own habits.

## Records

`fixtures/records/` holds the earlier records with these changes, made by hand:

- the second guitar added as the first signature move, in the listener's words, with patterns written high;
- every row marked only as guessed removed from the guitar and drum profiles, and four guitar number limits
  cleared (palm mutes, register, slides, legato). Other ranges with a guessed number remain;
- the lead examples moved up to where a lead sits on the neck.

No ERRA guitar note was measured. What the second guitar plays rests on the listener's ear and on interviews
and reviews.

These 8 runs came before the runner kept runs apart. Their transcripts, checked while they ran, show no read
outside the run's own HOME and no listing of regions or markers.

The second guitar's records changed after these runs (faster lines, at the listener's request), so
`results/` shows the records as they were. `neutral-influences` has the records arm rerun.
