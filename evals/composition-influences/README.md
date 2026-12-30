# composition-influences

Does a saved band influence change how guitar, bass and drums connect in a passage written in REAPER?
One band so far (ERRA), 16 bars, three parts.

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

`fixtures/records/` holds what `/add-influence` saved, with the measured numbers put in afterwards.
`erra-drums` is the drum case's ERRA record with those numbers; `erra-guitar` is tuned to drop D#, as the
official tab book lists. Guitar technique was not measured: those rows are the user's description.
