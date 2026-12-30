# Piano influences

The piano checklist, on top of the shared core in [`influences.md`](influences.md). Checklist only so far:
no pattern converter, no measures and no eval yet, so a profile saves traits without grid patterns. The
unit column is what a measure would count.

| Id | What it describes | Unit |
|----|-------------------|------|
| `voicing.notes` | Voicings: sparse, shell, dense, clusters | notes per chord |
| `voicing.inversions` | Inversions and voice leading | share of chords not in root position |
| `hands.left` | What the left hand does: roots, octaves, stride, arpeggios | not measurable |
| `hands.split` | Balance of the hands | share of notes below middle C |
| `arpeggios.share` | Broken chords against block chords | share of chords broken |
| `runs.per_8_bars` | Runs | per 8 bars |
| `pedal.changes` | Sustain pedal habits | pedal changes per bar (CC 64) |
| `register.range` | Register used | semitones between lowest and highest note |
| `tone.sound` | Instrument, mics, effects | not measurable |

Pattern records: `patterns`, `voicings`, `runs`. Playable: two hands, five fingers each, about a ninth or
tenth of stretch per hand, and jumps a hand can make at the tempo.
