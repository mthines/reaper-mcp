---
name: add-influence
description: >
  Researches how a player plays and saves it as a musical influence in LoreKit: a profile with one row per
  playing characteristic, each with a target and its source (measured, user, researched, guessed or
  unknown), the traits that identify the player most, and grid patterns. Takes the user's own description
  of the player, and optionally audio or MIDI. /editing then writes parts in that style when asked. Drums,
  bass, guitar, piano and synth (patterns for drums and bass so far). Can also refine one by ear: it writes
  two options into REAPER, asks which the user prefers, saves the answer and repeats. Use when asked to "add
  an influence", "learn how <player> plays", "save <band>'s drum style", "learn how <band> writes songs",
  "refine <band> by ear", or "/add-influence <artist> <instrument|composition> [refine]".
argument-hint: '<artist or band> <drums|bass|guitar|piano|synth|composition> [your own description] [audio or MIDI file] [refine]'
license: MIT
metadata:
  author: mthines
  version: '2.5.0'
  workflow_type: applied
  tags:
    - influences
    - drums
    - bass
    - guitar
    - piano
    - synth
    - midi
    - reaper
---

# /add-influence

Save how one player plays, so a later part "influenced by X" is strongly shaped by it. Read
`~/.claude/knowledge/reference/influences.md` (in a clone: `knowledge/reference/influences.md`) for the
record layout, the profile format, the shared checklist and the evidence marks, then the instrument's
checklist next to it (`influences-drums.md`, `influences-bass.md`, ...). Drum patterns use
`drum-grid.md`, bass patterns `note-grid.md`.

The records go to the user's LoreKit layer. No `memory.*` tools: read
`reference/lorekit-setup.md`, offer to set it up, and stop if the user declines.

**Preview:** when `list_tool_categories` returns `previewFeatures` with `influence-styles`, also follow
`reference/influence-styles.md` (next to `influences.md`) for the user's own style built on other influences,
for refining that style by ear, for `origin::mine`, and for contributing an influence.

**Refining by ear** ("which do you prefer", "make it sound more like them", or a
trailing `refine`): follow `reference/influence-refine.md` (next to `influences.md`), a loop of options,
choice and save.

## 1. What to add

Artist (or band) and instrument from the arguments; ask only for what is missing. The id is
`<artist-slug>/<instrument>` (`metalcore/drums`).

A **style** (`metalcore`, `progressive metal`) goes where the artist would: research the bands that define it,
rank the traits they share, and put `Inspired by bands like …` under the title, listing only bands the profile
draws on. Name no band, player or song anywhere else in its records.

**Don't average a style's bands.** What they all do is the core. What sets them apart becomes a few named
**directions**, each described by how it sounds (`elastic half-time`), never by a band. In the composition
profile, add `## Directions`: for each, its name, what you hear, what it does to each instrument and its
tempo, meter and texture, with evidence marks; say which one leads by default. Label each stored pattern with
its direction, or `core`. A part commits to one direction or a deliberate mix. Saved records of a band are a
source: use them before researching that band again. Build it up as far as the user asks: one direction first
and the others later is fine.

`memory.read` of `user::influences::<id>`: when it exists, this is an update. Read its pattern records,
keep what is there, and add or correct; never drop the user's own notes.

When the user has none, try `get_builtin_knowledge` `influences::<id>` (and its `/<type>` records). A record of
theirs replaces a built-in one as a whole, so when there is one, start from it and add to it.

**The user's own description** of the player, given with the request or later, is the strongest source
there is after measurement. Mark each trait it names **user**, keep their words recognisable in "Do
this", turn it into targets (mark the number guessed unless they gave one), and let it win over research
and guesses that disagree. Rank what they stress under "Identifies them most".

## 2. Research

`WebSearch` / `WebFetch`, several searches: the player's name and gear interviews, lessons and
breakdowns of their playing, playthroughs, tabs and transcriptions, reviews that describe the parts. Look
song by song: which songs and sections show each trait, and who played on the record (a live member is not
always the studio player). Go through the checklist row by row. Note the song and URL behind each claim;
take traits from a tab, never its note sequences into a shared pattern. A claim no source
supports is **guessed**, however sure you feel; a row you have nothing for is **unknown**.

## 3. Supplied audio or MIDI (optional)

Only when the user gave a file. Label everything from it **measured**, name the song and section it came
from (`measured (Caramel, verse)`), and every pattern copied from MIDI `origin::transcribed`.

- **MIDI:** `add_track` a scratch track named `[MCP] influence <artist>`, `import_midi_file { path, trackIndex }`
  onto it (no `newTracks`: that would add other tracks), read it with `get_midi_notes`, then `delete_track` it.
  Exact notes and velocities: the best source there is.
- **Audio:** `measure_reference_audio { song, path }` (or their stems as `bassPath`, `drumsPath`,
  `guitarPath`), one call per section, with `bpm` when known. It separates, measures and deletes what it
  made. **Never use `separate_stems` for reference audio** (it keeps its stems), never copy the user's file,
  never change or delete it, and put no audio in LoreKit, the project, a report or a pull request. Keep the
  numbers and the song's name only. It measures bass and drums. From a full mix only the drums and the bass
  register are worth keeping; bass note length and locking need their recorded stems. It cannot tell synth
  bass from bass guitar, ghost notes from bleed or a tom from a snare: don't claim those from it. A missing sidecar: say what it
  needs (`reaper-mcp setup-sidecar --with-separation`) and go on with research.

**Never fetch audio yourself** from streaming services or video sites. Without the user's files, say which
songs and sections would help most.

## 4. Write the profile and patterns

The profile: the ranked traits, then one row for every id of the shared checklist and the instrument's,
in the format in `influences.md`. Keep it short.

Patterns are grids, not prose, in the pattern records the instrument's checklist names. Drums:

- `grooves`: 4-8, by section (verse, chorus, heavy section, soft section)
- `fills`: 8-16, each labelled by type, length, speed and where it is used; cover the types this player uses
- `polyrhythms`: the cross-rhythms they use, each over enough bars to show it resolving
- `cymbals`: how they accent: small crashes, splashes, chinas, bell, hat openness

Bass and guitar: the records their checklist describes, as note grids in chord degrees.

`composition` is the band, not a player: its **DNA**, how it writes songs and how the parts lock
together. Follow `influences-composition.md`: research every song-writing heading there, rank three to five
signature moves with how often and in which section each happens, and save one profile record with no
pattern records. Recordings the user supplied settle form, tempo, key, meter and soft/heavy contrast.

**Don't narrow the player.** A later part reads the record on top of what the writer already knows, and a
guess or an example can pull that down. Leave guessed limits (register, density, cymbals, number of parts,
what to avoid) as `-`. Write each example where the player really plays it on the neck or kit: in a note
grid `'` is only one octave above the lowest string's root, so a lead or ambient line high up is `''` or
`'''`. Ask what sits on top of the riff (a second guitar, a synth) and how fast it plays
(8ths, triplets, 16ths), and give it its own rows and patterns.

Make the examples as dense and particular as the player is: a fill record of plain tom runs teaches
nothing. Write them yourself to show the traits (`origin::original`); never reconstruct a specific
song's part from memory. Meters and subdivisions: the ones the player uses.

**Check every grid with its converter** (`drum_grid_to_midi`, `note_grid_to_midi`) before saving it: fix what it refuses, and compare the
`characteristics` it returns with your targets, so the examples show what the profile says. The `.mid` it
writes is only the check; place nothing in the project.

Piano and synth have no grid converter yet: save the profile, say that it has no patterns.

## 5. Save

One `memory.write` for the profile and one per pattern record:

```text
memory.write {
  scope: "project::reaper-mcp",
  key:   "user::influences::<id>",            # /grooves, /fills, /polyrhythms, /cymbals
  value: "<markdown, shapes in influences.md>",
  tags:  ["influence", "influence::<id>", "layer::user"],   # pattern records add origin::original or origin::transcribed
  kind:  "signal",
  host:  "mixing",
  trigger: "manual",
  source_agent: "add-influence"
}
```

No `ttl_days`. A write replaces the record, so read before updating.

## 6. Report

The ranked traits, what came from the user's own description, what is only guessed or unknown and what
audio or MIDI would settle it, how many patterns of each type were saved, and one example request
("a 16-bar verse and chorus influenced by <artist>, heavily").
