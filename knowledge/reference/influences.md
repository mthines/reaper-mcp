# Musical influences

An influence is how one player plays one instrument, saved so a part can be written in that style.
`/add-influence <artist> <instrument>` writes it; `/editing` uses it **only when the request asks for it**.

| Instrument | Checklist | Patterns and measures |
|------------|-----------|-----------------------|
| `drums` | [`influences-drums.md`](influences-drums.md) | drum grids, measured, tested on a live REAPER (`evals/drum-influences`) |
| `bass` | [`influences-bass.md`](influences-bass.md) | note grids and measures; previewed on a live REAPER, no full eval run yet (`evals/bass-influences`) |
| `guitar` | [`influences-guitar.md`](influences-guitar.md) | note grids; no measures or eval of its own yet |
| `piano` | [`influences-piano.md`](influences-piano.md) | checklist only |
| `synth` | [`influences-synth.md`](influences-synth.md) | checklist only |
| `composition` | [`influences-composition.md`](influences-composition.md) | a band's DNA: how it writes songs and how its parts lock |

A request that names a band but no instrument ("make it metalcore") means the record for the
instrument of the part being written. **A section or a song, more than one part, or a part written against
existing ones:** read the band's `composition` record first and follow it, then each instrument's.

## Records

Scope `project::reaper-mcp`, through the `memory.*` tools, like the rest of the user layer
(`memory-protocol.md`). `<id>` is `<artist-slug>/<instrument>`, e.g. `metalcore/drums`.

| Key | Holds |
|-----|-------|
| `user::influences::<id>` | The **profile**: the ranked traits and one row per characteristic |
| `user::influences::<id>/<type>` | Many example patterns of one type. The instrument's checklist names the types |

Every record counts against the LoreKit quota, so add patterns to an existing record instead of
creating one per pattern. All records of an influence carry the same tags:
`influence`, `influence::<id>`, `layer::user`, and on pattern records one origin:

| Tag | Meaning |
|-----|---------|
| `origin::original` | Written by the skill in the player's style. Shareable |
| `origin::transcribed` | Taken from a real song, a recording or MIDI the user supplied. **Stays in the user layer: never publish it, never paste it into a pull request** |

A record mixes no origins: transcribed patterns go in their own record (`…/grooves-transcribed`).
### Built-in influences

Read-only styles that ship for everyone, with or without a LoreKit account.

| Layer | Key | Read with |
|-------|-----|-----------|
| Yours | `user::influences::<id>` (and `/<type>`) | `memory.read` |
| Built-in | `influences::<id>` (and `/<type>`) | `get_builtin_knowledge` |

A built-in influence is a style (`metalcore`), never a band or a player: no band name in its id or title.
Under the title, its profile says `Inspired by bands like …`, listing only bands the profile draws on.

- **Yours first.** No record of yours under that id, or no LoreKit connection: read the built-in one, and say
  you did. Yours replaces the built-in one as a whole.
- **The request names a band** you have no record of: `list_builtin_knowledge { kind: "influences" }`, use
  the style whose `Inspired by` line lists it, and say so in one line ("I used the built-in metalcore style,
  which draws on that band"). Your own knowledge of the band still applies.
- **The request names the style:** "your own knowledge of them" below means the bands on that line.

## Shared core

Every instrument's profile has a row for each of these, and for each row of its own checklist, so
players can be compared and gaps show. Each checklist also covers fills or embellishments and
phrasing in the instrument's own terms. The unit is what a written part is measured in.

| Id | What it describes | Unit |
|----|-------------------|------|
| `rhythm.offbeat` | Syncopation: notes off the 8th-note grid | share of notes, 0-1 |
| `rhythm.triplets` | Triplet feel or subdivision | share of notes, 0-1 |
| `rhythm.variation` | How varied it is: bars that differ from each other | distinct bars / bars, 0-1 |
| `rhythm.cross_bars` | Polyrhythm: bars holding a figure that crosses the beat or bar line | share of bars, 0-1 |
| `rhythm.cross_grouping` | The grouping of the longest such figure (5 = every five 16ths) | 16ths |
| `rhythm.cross_beats` | How long a figure runs before it resolves | beats |
| `rhythm.feel` | Straight, swung, half-time, double-time, ahead or laid back | not measurable |
| `density.per_bar` | How busy | notes per bar |
| `space.rests` | Where space is left | share of 16th steps with nothing, 0-1 |
| `dynamics.velocity_sd` | Velocity range | standard deviation of velocity |
| `timing.ms` | Behind (+) or ahead (-) of the grid | milliseconds |
| `sections.lift` | How much busier the second section is than the first | notes, second half / first half |
| `sections.description` | How verse, chorus, breakdown and transitions differ | not measurable |
| `role.parts` | Role against the other parts | not measurable |
| `signature.moves` | Things only this player does | not measurable |
| `signature.avoid` | What this player does not do | not measurable |

## The profile

Keep it short: one line per row. Examples go in the pattern records.

```markdown
# <Artist> <instrument>

**Player:** <who> · **Typical tempo:** <range> · **Meters:** <which>

**Records:** `grooves` (<n>) · `fills` (<n>) · ...

## Identifies them most

1. `<id>` - <what to do, in one line>
2. ... (three to five, the most identifying first)

## Characteristics

| Id | Target | Evidence | Do this | Examples |
|----|--------|----------|---------|----------|
| `snare.ghosts` | 2..4 | researched (number guessed) | e and a around the backbeat, velocity 22-40 | grooves: ghosted verse |
| `kick.riff` | - | unknown | | |

## Sound (no note measure checks this)

## Sources
```

- **Guessed limits narrow the part.** Don't write a guessed target for register, density, cymbals, the
  number of parts or anything to avoid; leave `-`.
- **Target** is a range `low..high` in the checklist's unit, or `-` when the row is not measurable or unknown.
- **Do this** is concrete: what, how often, where.
- **Evidence** is one of:
  - **measured** — counted from audio or MIDI the user supplied
  - **user** — the user's own description of the player. It wins over research and guesses; say where they disagree
  - **researched** — a cited source says so. When the source gives no number, write `researched (number guessed)`
  - **guessed** — inferred from the genre or general knowledge
  - **unknown** — nothing to go on. Leave the target `-`; never fill the gap with a guess that reads as fact

A pattern record (drums only so far) is `## <name> · <labels>` sections, each one line on when to use it
and one fenced grid block.

## Using an influence

Only when the request names one ("influenced by X", "like X would play it", "X-style drums"). X may be a
player, a band or a style (`metalcore`). Knowing the genre well doesn't replace reading its records. A plain
genre word with no record behind it (a pop beat) is not an influence: write as usual and say nothing.
A saved influence changes nothing about any other request: don't list, read or mention it.

**A record adds to what you already know about the artist and corrects it. It never replaces it.** Before
reading, decide how you would write the part from your own knowledge of them: its register, the voices or
cymbals, the layers, how sections differ. Then apply the record to that:

- **measured, user and researched** rows correct you where you disagree, also those whose number was
  guessed.
- **guessed** rows, and anything the record leaves unsaid, never limit you.
- A stored pattern shows one habit. Its register, density, cymbals, number of parts and length are not the
  artist's limits; if your own idea of them reaches further, keep it.

1. Read the profile: `memory.read { scope: "project::reaper-mcp", key: "user::influences::<id>" }`.
   None saved: read the built-in one (above). Neither: say so in one line, offer `/add-influence`, and write
   from general knowledge.
2. Read the pattern records the job needs (a whole song section needs all of them).
3. **Start from "Identifies them most".** Those come first and are unmistakable in the part; the other
   rows fill in around them. Don't average everything into a moderate part: a ranked trait at the low end
   of its range is a trait the listener misses.
4. Write a **new** part (drums: in grid form). Stored patterns show the player's habits; they are not bars to
   reuse. Never paste a stored block, and write each fill fresh. **Before converting, compare your part
   with the stored patterns two bars at a time:** if any two bars in a row equal two bars in a row of a
   stored block (same notes on the same steps), change one of them within the traits. A copy of a
   transcribed pattern would be a copy of the song.
   **Drums with a guitar part** (yours, or one already in the project), when the records tie the kick to it
   (`kick.on_chugs`, `kick.riff`): check before converting, bar by bar. Write down the steps where the guitar
   is palm-muted, then the kick's steps. The share of kicks that land on a muted note must meet the target;
   move or drop the ones that stand alone, outside fills and soft sections.
5. Drums, bass and guitar: convert the grid (drums: `drum_grid_to_midi` with the kit's note map; bass and
   guitar: `note_grid_to_midi` with the project's chords, one per bar; both with the project tempo) and **check the
   `characteristics` it returns against the profile's targets** (guitar returns none: check them yourself). Revise and convert again while a ranked
   trait is outside its range, at most twice. Then place with `import_midi_file`. Piano and synth have no
   grid converter: write the notes with `insert_midi_notes` and check them against the targets yourself.
6. Say which traits shaped the part, which are only guessed, and which targets it misses.

**Playable.** Write what the player can physically play (the checklist says what that means), and use the
loaded plugin's own note map and keyswitches from its plugin record (`/learn-plugin`).

**A layer the record calls for** (a second guitar, a synth) is its own part on its own track.

**How strongly.** Default is **heavy**: every measured, user and researched trait applies, including what
to avoid, and beats your own habits (only the user's words in this request beat it). **Light**: write the part you
would have written and take only the two or three most identifying traits; name them.

**Blending two.** Read both profiles. Assign each trait to one of them ("kick and feel from A, cymbals and
fills from B") instead of averaging numbers, honour the user's split if they gave one, and say which came
from which.
