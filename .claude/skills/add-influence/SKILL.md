---
name: add-influence
description: >
  Researches how a player plays and saves it as a musical influence in LoreKit: a profile of traits
  (marked measured, researched or guessed) plus drum grid patterns, optionally measured from audio or
  MIDI the user supplies. /editing then writes parts in that style when asked. Drums only so far. Use
  when asked to "add an influence", "learn how <drummer> plays", "save <band>'s drum style", or
  "/add-influence <artist> drums".
argument-hint: '<artist or band> drums [audio or MIDI file]'
license: MIT
metadata:
  author: mthines
  version: '1.0.0'
  workflow_type: applied
  tags:
    - influences
    - drums
    - midi
    - reaper
---

# /add-influence

Save how one player plays, so a later "drums influenced by X" is strongly shaped by it. Follow
`~/.claude/knowledge/reference/influences.md` (in a clone: `knowledge/reference/influences.md`) for the
record layout, tags and evidence marks, and `reference/drum-grid.md` for the pattern format.

The records go to the user's LoreKit layer. No `memory.*` tools: read
`reference/lorekit-setup.md`, offer to set it up, and stop if the user declines.

## 1. What to add

Artist (or band) and instrument from the arguments; ask only if the artist is missing. The id is
`<artist-slug>/drums` (`sleep-token/drums`). Another instrument: say only drums are supported so far and
stop.

`memory.read` of `user::influences::<id>`: when it exists, this is an update. Read its pattern records,
keep what is there, and add or correct; never drop the user's own notes.

## 2. Research

`WebSearch` / `WebFetch`, several searches: the drummer's name and gear interviews, lessons and
breakdowns of their playing, drum cover or transcription descriptions, reviews that describe the drums.
Look for what a part can follow (the trait table), with numbers where a source gives them. Note the URL
behind each claim. A claim no source supports is **guessed**, however sure you feel.

## 3. Supplied audio or MIDI (optional)

Only when the user gave a file. Label everything from it **measured**, and every pattern copied from it
`origin::transcribed`.

- **MIDI:** `add_track` a scratch track named `[MCP] influence <artist>`, `import_midi_file { path, trackIndex }`
  onto it (no `newTracks`: that would add other tracks), read it with `get_midi_notes`, then `delete_track` it.
  Exact notes and velocities: the best source there is.
- **Audio:** for a full mix, `separate_stems` first and use the drum stem; then `detect_transients`.
  Hits come only as low, mid and high bands, so it can measure kick placement and density, the
  timekeeper's subdivision and how loud hits are relative to each other. It cannot tell a ghost note
  from bleed or a tom from a snare: don't claim those from it. A missing sidecar: say what it needs
  (`reaper-mcp setup-sidecar`) and go on with research.

## 4. Write the patterns

Grids, not prose. Aim for 4-8 grooves (by section: verse, chorus, heavy section, soft section) and 6-12
fills (by length), in the meters and subdivisions the player uses. Write them yourself to show the
traits (`origin::original`); never reconstruct a specific song's part from memory.

**Check every grid with `drum_grid_to_midi`** before saving it; fix what it refuses. The `.mid` it
writes is only the check; place nothing in the project.

## 5. Save

Three `memory.write` calls (profile, grooves, fills), more only for an extra pattern record:

```text
memory.write {
  scope: "project::reaper-mcp",
  key:   "user::influences::<id>",            # /grooves, /fills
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

The trait table with its evidence column, how many grooves and fills were saved, what is only guessed
and what audio or MIDI would settle it, and one example request
("an 8-bar verse groove influenced by <artist>, heavily").
