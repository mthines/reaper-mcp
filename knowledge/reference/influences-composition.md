# Band composition

A band's composition **DNA**, saved next to the instrument records as
`user::influences::<artist>/composition`: the habits that define how the band writes songs, and how the
parts lock together. An instrument profile says how one player plays; some bands are only recognisable in
what they do together (a drum part can be plain on its own and right).

## Loading it

| Writing | Do |
|---------|----|
| A section or a song in the band's style | Read the composition record **first**: take key, tempo, meter, form and texture from it, then read each instrument's profile |
| More than one part | Read it first; write the leading part, then the others against it. A layer it names (a second guitar, synth) gets its own track |
| One part against music that is already there | Use only what fits (lock, this part's role, its moves). **Don't change the key, tempo or form already there** |

**The record adds to what you know of the band** and corrects it; it never replaces it
([`influences.md`](influences.md), "Using an influence").

**Use habits where they fit.** Each move says how often and in which section. A passage takes the moves of
the sections it has; it does not put every move into every section.

## The record

Keep it to one record. Move the song-writing part to `…/composition/songwriting` only when the record
passes about 150 lines.

```markdown
# <Band> composition

**Lead part:** <which; write in that order> · **Tempo:** <range> · **Meters:** <which> · **Tuning:** <which>

## Signature moves

1. <the move, one line> - <how often> - <which section> - <evidence> (<source>)
(three to five, ranked)

## How the parts lock together

| Id | Target | Evidence | Do this | Heard in |
|----|--------|----------|---------|----------|

## How they write songs

| Habit | Target | How often | Where | Evidence |
|-------|--------|-----------|-------|----------|

## What they avoid

## Sources
```

**Signature moves** are what a listener would name the band by. They replace "Identifies them most" in
this record.

### Lock rows

One row per id.

| Id | What it describes | Unit |
|----|-------------------|------|
| `kick.on_chugs` | Kick with the guitar's palm mutes | share of kicks on a muted guitar note |
| `bass.follows` | Bass with the guitar | share of bass notes on a guitar note |
| `stops.per_8_bars` | Stops the whole band takes together | per 8 bars |
| `technique.changes` | How often the guitar switches technique (mute, pick, slide) | changes per bar |
| `lead.part` | Which part leads | not measurable |
| `accents.shared` | What the parts hit together | not measurable |
| `space.role` | Where one part leaves room for another | not measurable |

### Song-writing rows

Cover every heading below; a habit is one row, and a heading may have several.

| Heading | What to say |
|---------|-------------|
| Form | Usual sections and their order, lengths in bars or minutes, intros, breakdowns, endings |
| Harmony | Key and mode, tuning, chord movement, pedal notes, dissonance |
| Tempo and meter | Usual range, half-time switches, odd meters |
| Riffs and motifs | How an idea is introduced, repeated, varied and brought back |
| Dynamics and contrast | How it moves between soft and heavy, builds and drops |
| Texture | Ambient guitars, synths, layers, space; what enters or leaves when |
| Melody | Vocal or lead contour, range, hooks, how it sits over the riff |

A **target** is concrete (`2..4 bars`, `95..135 BPM`, `chorus lifts an octave`); write `unknown` rather
than filling a gap. **Evidence** is as in `influences.md`, with its source. Describe habits, never a
melody or a riff from an actual song.

No pattern records: the examples are the instrument records' grids.
