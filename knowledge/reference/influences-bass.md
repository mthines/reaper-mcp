# Bass influences

The bass checklist, on top of the shared core in [`influences.md`](influences.md). Checklist only so far:
no pattern converter, no measures and no eval yet, so a profile saves traits without grid patterns. The
unit column is what a measure would count.

| Id | What it describes | Unit |
|----|-------------------|------|
| `lock.kick` | Locking to the kick | share of notes on a kick hit |
| `lock.guitar` | Following the guitar riff, or leaving it | not measurable without the riff |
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

Pattern records: `riffs`, `fills`. Playable: one note at a time unless a chord is meant, four or five
strings, a range of about B0 to G4, and the position shifts a hand can make at the tempo. Articulations go
through the loaded plugin's keyswitches (its plugin record).
