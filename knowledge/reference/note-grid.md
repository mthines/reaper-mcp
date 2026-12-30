# Note grids

The text form pitched patterns are written and stored in, for bass and guitar. `note_grid_to_midi` turns a
grid and a chord progression into a `.mid`; `import_midi_file { path, trackIndex, position }` places it.
Pass `instrument: "guitar"` for guitar (default bass).

A step names a **degree of the chord under it**, never a note, so a stored riff moves to any
progression.

```note-grid
name: verse, root with a push into the next bar
meter: 4/4
step: 1/16
chords: Em C
velocity: x=92-108 g=26-38
bass | 1 - . 1 . . x . 1 - - . b7, . 1 . | 1 - . 1 . . x . 1 - - . 5, . 3:slide - |
```

## Settings

`meter:`, `step:`, `repeat:`, `velocity:`, `timing:`, `name:` and `#` comments work as in
[drum grids](drum-grid.md). `chords: Em C G D` gives one chord per bar for this block, repeated as needed;
the tool's `chords` parameter replaces it for the whole part.

Chords: `Em`, `C`, `G7`, `Am9`, `F#m7b5`, `Dsus4`, `E5`, `D/F#`. A power chord (`E5`) reads as minor.

## The lane

One lane per block (`bass |`, `guitar |`). Each bar between `|` holds **one token per step, separated by
spaces** (4/4 in 16ths = 16 tokens).

| Token | Plays |
|-------|-------|
| `.` | rest |
| `-` | holds the note before for one more step (also across a bar line) |
| `1`..`7` | that degree of the chord's scale: `3` is minor on `Em`, major on `C` |
| `b3`, `#4` | a fixed interval, counted from the major scale whatever the chord |
| `'` / `,` after the degree | an octave up / down (`1'`, `5,`) |
| `X` `o` `g` after that | accent, medium, ghost (default: normal) |
| `:mute` `:slide` `:hammer` `:slap` `:pop` `:tap` `:harmonic` | articulation, last (`3'X:slide`) |
| `x` | muted dead note, ghost velocity |
| `1+5+1'` | degrees joined by `+` sound together; a shape no hand can hold on the strings is refused |

`1` sits at the lowest place above the instrument's lowest note (`low`, default E1). Each `'` is one octave
from there, so on a guitar a line high up the neck is `''` or `'''`. A note that would fall
outside `low`..`high` moves by octaves and the answer says how many did.

## Playing it on a real instrument

- `low` / `high`: what the instrument and tuning allow (five-string `low: 23`). `low` tunes every string by
  the same amount; `strings` gives any tuning, e.g. seven-string drop A `[33,40,45,50,55,59,64]`.
- `keyswitches`: the plugin's own, from its plugin record, e.g. `{"mute": 24, "slide": 26}`. Each one is
  written just before its note. If they latch, add `normal`, the switch back to plain notes. Without it
  `:mute` only shortens the note, `:slide` and `:hammer` only
  overlap the note before, and the answer says which were not mapped.
