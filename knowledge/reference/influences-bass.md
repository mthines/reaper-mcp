# Bass influences

The bass checklist, on top of the shared core in [`influences.md`](influences.md).
`note_grid_to_midi` returns every measurable id (these and the core's) for the grid it converts.

| Id | What it describes | Unit |
|----|-------------------|------|
| `lock.kick` | Locking to the kick | share of notes on a kick hit |
| `lock.guitar` | Following the guitar riff, or leaving it | share of notes on a guitar hit |
| `synth.soft` | Synth bass in soft sections | share of soft bars with synth bass |
| `synth.heavy` | Synth bass in heavy sections | share of heavy bars with synth bass |
| `synth.layered` | Synth bass and bass guitar at once | share of bars with both |
| `register.low` | Register and tuning | share of notes below the open E |
| `register.octaves` | Octave jumps | per 8 bars |
| `length.short` | Note length: short and muted, or ringing | share of notes shorter than an 8th |
| `slides.per_8_bars` | Slides into or between notes | per 8 bars |
| `fills.per_8_bars` | How often | per 8 bars |
| `fills.length` | Fill length | beats |
| `notes.root` | Roots against other chord tones and passing notes | share of notes on the root |
| `technique.hand` | Fingers, pick or slap | not measurable |
| `technique.ghosts` | Muted ghost notes | per bar |
| `tone.sound` | Tone, drive, amp | not measurable |

## Pattern records

All are note grids ([`note-grid.md`](note-grid.md)), in chord degrees, never note names or MIDI numbers.

- `riffs`: 6-10, by section (verse, chorus, heavy section, soft section), each 2-4 bars
- `fills`: 6-12, each labelled by type, length and where it is used

A player who uses both a synth bass and a bass guitar writes them as **two parts** (two grids, two
tracks, e.g. `Bass` and `Synth Bass`), so each can feed its own instrument. Label each riff with the one
that plays it, and say in the profile, per section, which plays and whether they layer. `synth.*` compare
the two parts, so one grid's `characteristics` cannot return them. The sound itself is not in the notes.

`slides.per_8_bars` counts `:slide` tokens; in MIDI it shows only through a plugin's slide keyswitch.
Playable: one note at a time unless a chord is meant, four or five
strings, a range of about B0 to G4, and the position shifts a hand can make at the tempo. Articulations go
through the loaded plugin's keyswitches (its plugin record).
