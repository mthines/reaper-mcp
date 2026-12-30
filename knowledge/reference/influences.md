# Musical influences

An influence is how one player plays one instrument, saved so a part can be written in that style.
`/add-influence <artist> drums` writes it; `/editing` uses it **only when the request asks for it**.
Drums are the only instrument so far.

## Records

Scope `project::reaper-mcp`, through the `memory.*` tools, like the rest of the user layer
(`memory-protocol.md`). `<id>` is `<artist-slug>/drums`, e.g. `sleep-token/drums`.

| Key | Holds |
|-----|-------|
| `user::influences::<id>` | The **profile**: traits a part can follow, and the list of pattern records |
| `user::influences::<id>/grooves` | Many grooves in one record |
| `user::influences::<id>/fills` | Many fills in one record |
| `user::influences::<id>/<other>` | Only when there is enough for one (`intros`, `breakdowns`) |

Every record counts against the LoreKit quota, so add patterns to an existing record instead of
creating one per pattern. All records of an influence carry the same tags:
`influence`, `influence::<id>`, `layer::user`, and on pattern records one origin:

| Tag | Meaning |
|-----|---------|
| `origin::original` | Written by the skill in the player's style. Shareable |
| `origin::transcribed` | Taken from a real song, a recording or MIDI the user supplied. **Stays in the user layer: never publish it, never paste it into a pull request** |

A record mixes no origins: transcribed patterns go in their own record (`…/grooves-transcribed`).
There is no built-in layer for influences yet.

## The profile

```markdown
# <Artist> drums

**Drummer:** <who> · **Typical tempo:** <range> · **Meters:** <which>

**Patterns:** `grooves` (<n>: <names>) · `fills` (<n>: <names>)

## Traits

| Trait | Do this | Evidence |
|-------|---------|----------|
| Kick against the riff | ... | researched |
| Ghost notes | where, how many per bar, velocity | ... |
| Hi-hat and ride | subdivision, open hits, which cymbal in which section | ... |
| Fills | how often, how long in beats, which drums | ... |
| Sections | how verse, chorus and breakdown differ | ... |
| Timing feel | ahead, behind or on the grid, swing | ... |
| Avoid | what this player does not do | ... |

## Sources
```

Every trait is a concrete instruction with numbers where they exist ("2-4 ghost notes per bar on the
16ths before the backbeat, velocity 25-40"), and its evidence is one of:

- **measured** — counted from audio or MIDI the user supplied
- **researched** — a cited source says so
- **guessed** — inferred from the genre or general knowledge; say so

A pattern record is `## <name>` sections, each one line on when to use it and one fenced
`drum-grid` block (`drum-grid.md`).

## Using an influence

Only when the request names one ("influenced by X", "like X would play it", "X-style drums").
A saved influence changes nothing about any other request: don't list, read or mention it.

1. Read the profile: `memory.read { scope: "project::reaper-mcp", key: "user::influences::<id>" }`.
   None saved: say so in one line, offer `/add-influence`, and write from general knowledge.
2. Read only the pattern records the job needs (a groove: `grooves`; a part with a fill: both).
3. Write a **new** part in grid form from the traits. Stored patterns show the player's habits; they are not
   bars to reuse. Never paste a stored block, and write each fill fresh from the profile's length and drums.
   **Before converting, compare your part with the stored grooves two bars at a time:** if any two bars in a row
   equal two bars in a row of a stored block (same drums on the same steps), move, add or drop a kick, hat or
   crash in one of them, within the traits. A plain style still has room for that. A copy of a transcribed
   pattern would be a copy of the song.
4. Convert with `drum_grid_to_midi` (the kit's note map, the project tempo when the grid has timing) and
   place with `import_midi_file`.
5. Say which traits shaped the part, and which of them are only guessed.

**How strongly.** Default is **heavy**: every trait applies, including what to avoid, and the influence
beats your own habits (only the user's words in this request beat it). **Light**: write the part you
would have written and take only the two or three most identifying traits; name them.

**Blending two.** Read both profiles. Assign each trait to one of them ("kick and feel from A, cymbals and
fills from B") instead of averaging numbers, honour the user's split if they gave one, and say which came
from which.
