# composition-influences

Does a saved band influence change how guitar, bass and drums connect in a passage written in REAPER?
One band so far (ERRA), 16 bars, three parts.

## What it shows

12 runs, 4 per arm: [`results/report.md`](./results/report.md).

| Mean of 4 runs | none | name only | saved records |
|----------------|------|-----------|---------------|
| Kicks on palm-muted chugs | 0.70 | 0.52 | **0.72** |
| Bass notes on guitar notes | 0.99 | 0.95 | 0.99 |
| Technique changes per bar | 3.8 | 2.7 | 3.2 |
| Whole-band stops per 8 bars (recordings: 0.4-1) | 3.4 | 3.3 | 4.1 |

**It does not show that the records change how the parts connect.** Only one of the six expectations passes
(kicks on chugs, against the name alone). Against no influence nothing passes: without any influence the
writer already locks bass to guitar in 99% of notes and puts 70% of kicks on mutes, so these measures have
little room. Stops miss the measured range in every arm; a written 8th rest counts as a stop here, which a
recording may ring through.

One of the four records runs never got the records: it asked LoreKit for several keys in one call, got
nothing and wrote from general knowledge. It is counted. `/editing` now reads one key per call, which these
runs did not have.

The drum figures taken from the recordings (half-time, kick density and placement, fills) are in range about
as often with no influence as with the records.

## Listening

One run per arm, rendered with the same guitar and drum sounds. The listener's rough impression, kept apart
from the scores:

- Name only and saved records may have sounded about the same.
- No influence also sounded a bit like ERRA.
- Name only and records both missed "the ambient/high tapping guitars. They're low in the mix but always
  there it feels like."

The prompt itself points at ERRA (progressive metalcore, drop D#, G#0 bass, 110 BPM, mute and slide
keyswitches), so the baseline leaves little room to show an effect. `neutral-influences` asks without them.

## Arms

| Arm | Records seeded | The prompt asks for |
|-----|----------------|---------------------|
| `none` | none | no influence |
| `saved-not-requested` | ERRA | no influence |
| `erra-name` | none | ERRA, by name |
| `erra-records` | ERRA composition, guitar, drums, bass | ERRA |

It runs 4 times per arm, the smallest count that can pass the significance rule (3 can't go below
p = 0.1). `saved-not-requested` runs only when asked for.

## What it is judged on

- **Expectations** (records against the name and against no influence, set before any record was
  researched): more kicks on palm-muted chugs, more bass notes on guitar notes, more guitar technique
  changes. ERRA's recordings could not settle these three, so they rest on the user's description.
- **Targets**: the composition record's ranges, and the drum figures measured from ERRA's recordings.

## Changed before the first counted run

The fourth expectation was "more whole-band stops". It was a guess, and the measurements of ERRA's
recordings contradict it: guitar, bass and kick drop out together only 0.4-1 times per 8 bars. Stops are now
a target with that range, and the measure counts a stop only when bass and kick are out too, as the
recordings were measured. A one-run preview, not counted, had been seen at the time (8.5 stops per 8 bars
with no influence, 6.5 with the records, both counted the old way).

One reading bug was fixed after the first counted run: a keyswitch 0.06 beats before its note was read as
none. The report is computed from the saved notes, so every run is read the same way.

## Records

`sleep-token-dna` and `tesseract-dna` are composition records that wait for the listener to check them; no
case runs them yet.

`fixtures/records/` holds what `/add-influence` saved, with the measured numbers put in afterwards.
`erra-drums` is the drum case's ERRA record with those numbers; `erra-guitar` is tuned to drop D#, as the
official tab book lists. Guitar technique was not measured: those rows are the user's description.
