# Drum influences

The drum checklist, on top of the shared core in [`influences.md`](influences.md). Every profile has a row
for each of these.

| Id | What it describes | Unit |
|----|-------------------|------|
| `groove.halftime` | Bars with the backbeat on 3 | share of 4/4 bars, 0-1 |
| `groove.backbeat` | Bars with the snare on 2 and 4 | share of 4/4 bars, 0-1 |
| `kick.per_bar` | How much kick | kicks per bar |
| `kick.offbeat` | Off-beat kick placement | share of kicks off the 8th grid, 0-1 |
| `kick.bursts` | Double-kick bursts: three or more kicks in 16ths or faster | per 8 bars |
| `kick.riff` | How the kick relates to the riff | not measurable |
| `snare.ghosts` | Ghost note density | ghost notes per bar |
| `snare.ghost_velocity` | How soft the ghost notes are | mean velocity |
| `snare.flams_rolls` | Flams and rolls | per 8 bars |
| `snare.timing_ms` | Backbeat behind (+) or ahead (-) | milliseconds |
| `cymbal.ride` | What keeps time: ride and bell against hats | share of timekeeping hits on ride, 0-1 |
| `cymbal.ride_lift` | The timekeeper changing in the second section | ride share, second half minus first, -1 to 1 |
| `cymbal.open_hats` | Hat openness | open hats per bar |
| `cymbal.hat_accents` | Accents inside the hat pattern | share of closed hats well above the rest, 0-1 |
| `cymbal.accents` | Small accents: crashes, splashes, chinas, bell, open hats, accented hats | per bar |
| `cymbal.stacks` | Chinas, splashes and stacks | per bar |
| `cymbal.timekeeper` | Which cymbal in which section, and how | not measurable |
| `fills.per_8_bars` | How often: a fill is three or more snare or tom hits in 16ths, triplets or faster | per 8 bars |
| `fills.length` | Fill length | beats |
| `fills.speed` | Fill speed | hits per beat (4 = 16ths, 6 = 16th triplets, 8 = 32nds) |
| `fills.phrase_end` | Where in the phrase: at the end of four bars, or inside | share at the phrase end, 0-1 |
| `fills.linear` | Linear fills: kick and hands, never together | share of fills, 0-1 |
| `fills.kick_hands` | Fills with the kick in them | share of fills, 0-1 |
| `fills.toms` | Tom runs | share of fills, 0-1 |
| `fills.snare` | Snare bursts | share of fills, 0-1 |
| `fills.cymbals` | Cymbal accents inside the fill | share of fills, 0-1 |
| `fills.drums` | How many drums a fill moves across | drums per fill |
| `fills.landing` | Landing on a crash, china or splash (a fill the part ends on is left out) | share of fills, 0-1 |
| `rhythm.cross_limb` | Which limb carries a polyrhythm, over which pulse | not measurable |
| `meter.odd` | Odd meters | not measurable |

`drum_grid_to_midi` returns every measurable id (these and the core's) for the grid it converts.

## Pattern records

| Record | Holds | Labels in each `## ` heading |
|--------|-------|------------------------------|
| `<id>/grooves` | Grooves by section | section, feel |
| `<id>/fills` | Fills | type (linear, tom run, snare burst, kick-and-hands, cymbal accents), length in beats, speed, where used |
| `<id>/polyrhythms` | Figures that cross the beat or bar line, several bars each so they can resolve | grouping, limb, length |
| `<id>/cymbals` | Cymbal work: accent patterns, hat openness, stacks | section |

All are drum grids ([`drum-grid.md`](drum-grid.md)), in drum names, never MIDI note numbers.

## Playable

Two hands and two feet. At any instant at most two of snare, toms and cymbals (hats count as one hand,
unless only the foot plays them), plus kick and pedal hat. A hand playing a fill is not also keeping time.
