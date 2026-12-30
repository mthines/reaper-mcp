# Band composition

How a band's parts relate, saved next to the instrument records as `user::influences::<artist>/composition`.
An instrument profile says how one player plays; some bands are only recognisable in how the parts lock
together (a drum part can be plain on its own and right). A band where this matters little gets a short one.

**Load it** when more than one part is written, or one part is written against parts already there.

## The profile

Start with **which part leads**, and write in that order: the leading riff first, then the other parts
against it. Then the ranked traits, one row per id below, and where the trait was heard (song and section).

| Id | What it describes | Unit |
|----|-------------------|------|
| `kick.on_chugs` | Kick with the guitar's palm mutes | share of kicks on a muted guitar note |
| `bass.follows` | Bass with the guitar | share of bass notes on a guitar note |
| `stops.per_8_bars` | Stops the whole band takes together | per 8 bars |
| `technique.changes` | How often the guitar switches technique (mute, pick, slide) | changes per bar |
| `lead.part` | Which part leads | not measurable |
| `accents.shared` | What the parts hit together | not measurable |
| `space.role` | Where one part leaves room for another | not measurable |
| `riff.development` | How a riff is varied and grows | not measurable |
| `sections.changes` | How one section gives way to the next | not measurable |

No pattern records: the examples are the instrument records' grids.
