# Guitar influences

The guitar checklist, on top of the shared core in [`influences.md`](influences.md). Patterns are note
grids; no measures and no eval of its own yet. The unit column is what a measure would count.

| Id | What it describes | Unit |
|----|-------------------|------|
| `riff.shapes` | Riff shapes and how they move | not measurable |
| `riff.palm_mutes` | Palm-muted notes | share of notes |
| `riff.open_chugs` | Open-string chugs | share of notes on the lowest open string |
| `chords.voicing` | Chord voicings: power chords, extended, spread | notes per chord |
| `register.low` | Tuning and register | share of notes below the standard low E |
| `picking.style` | Alternate, down, sweep, fingers, thumping | not measurable |
| `articulation.slides` | Slides | per 8 bars |
| `articulation.bends` | Bends | per 8 bars |
| `articulation.legato` | Hammer-ons and pull-offs | share of notes |
| `articulation.harmonics` | Natural and pinch harmonics | per 8 bars |
| `lead.share` | Lead lines against rhythm playing | share of bars with single-note lines |
| `fills.per_8_bars` | Embellishments between riff statements | per 8 bars |
| `layer.second_guitar` | A second guitar over or under the riff: high, tapped or ambient | share of bars it sounds |
| `layer.speed` | How fast that second guitar plays | notes per beat |
| `tone.sound` | Tone, pickups, amp, effects | not measurable |

## Pattern records

Note grids ([`note-grid.md`](note-grid.md)) with `instrument: "guitar"`: `riffs`, `leads`, `chords`,
`fills`. A second guitar's layer goes in `leads`, as its own patterns, written high (`''`, `'''`). Mark palm mutes `:mute` and slides `:slide`; a note without either is picked.

Playable: six to eight strings, one note per string at a time, chord shapes within a hand's stretch (about
four frets), and position shifts a hand can make at the tempo. Articulations go through the loaded
plugin's keyswitches (its plugin record).
