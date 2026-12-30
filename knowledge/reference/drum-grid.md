# Drum grids

The text form drum patterns are written and stored in. `drum_grid_to_midi` turns a grid into a
`.mid` on the kit's own note map; `import_midi_file { path, trackIndex, position }` places it.

```drum-grid
name: verse, ghosted halftime
meter: 4/4
step: 1/16
velocity: x=92-108 g=24-38
velocity.hat_closed: x=58-78
timing.snare: +6..+14
hat_closed | x.x. x.x. x.x. x.x. | x.x. x.x. x.x. x.x. |
snare      | ..g. ...g X..g .g.. | ..g. ...g X..g .rg. |
kick       | X..x ..x. .... .x.. | X..x .... ..x. .... |
```

## Settings

| Line | Meaning |
|------|---------|
| `meter: 7/8` | Time signature of every bar in the block (required) |
| `step: 1/16` | What one symbol lasts (required): `1/4` `1/8` `1/16` `1/32`, and `1/4t` `1/8t` `1/16t` `1/32t` for triplets (`1/8t` = three per quarter) |
| `repeat: 4` | Play the block this many times |
| `velocity: x=92-108 g=24-38` | Range per symbol; `velocity.<drum>:` overrides it for one lane. A hit's value is drawn from its range |
| `timing.<drum>: +6..+14` | Offset in milliseconds, late is `+` (`timing:` alone applies to every lane). Needs `bpm` in the tool call |
| `name:` | A label, ignored |
| `# ...` | A comment |

## Lanes

`<drum> | bar | bar |`. Every bar holds exactly `meter ÷ step` symbols (4/4 in 16ths = 16, 7/8 in 16ths = 14,
4/4 in 8th triplets = 12). Spaces inside a bar are ignored; group by beat. All lanes of a block have the
same number of bars.

| Symbol | Hit |
|--------|-----|
| `.` or `-` | rest |
| `X` | accent (112-127) |
| `x` | normal (90-106) |
| `o` | medium (62-80) |
| `g` | ghost (22-40) |
| `f` | flam: a ghost grace note just before a normal hit |
| `r` | two normal hits in one step (a 32nd pair in a 16th grid) |

A part that changes meter or subdivision is several blocks, played in order (a 16th groove for three
bars, then a `1/16t` block for the fill bar).

## Drum names

`kick`, `snare`, `snare_rim`, `side_stick`, `clap`, `hat_closed`, `hat_pedal`, `hat_open`, `ride`,
`ride_bell`, `crash`, `crash_2`, `china`, `splash`, `cowbell`, `tom_high`, `tom_mid`, `tom_low`, `tom_floor`.

Stored patterns use these names, never MIDI note numbers. Without `noteMap` the tool uses General MIDI.
Sampled kits differ: pass the map from the kit's plugin record (`/learn-plugin`), for example
`{"kick": [24, 23], "snare": 26, "hat_closed": 43, ...}`. A list alternates on consecutive fast hits (two
feet). The map must name every drum the grid uses, so nothing lands on the wrong sample silently.
