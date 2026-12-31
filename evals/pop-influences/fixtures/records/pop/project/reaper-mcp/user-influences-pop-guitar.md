---
scope: "project::reaper-mcp"
key: "user::influences::pop/guitar"
tags: ["influence","influence::pop/guitar","layer::user"]
source_agent: "add-influence"
trigger: "manual"
created: "2026-12-31T12:00:00.000Z"
updated: "2026-12-31T12:00:00.000Z"
archived_at: null
origin_repo: null
origin_branch: null
origin_commit: null
origin_pr: null
expires_at: null
seen_count: 1
kind: "signal"
host: "mixing"
id: "4d62b250-9a1f-59ae-bcf2-1cac55d7fa45"
attributes: {}
content_type: null
---

# Pop guitar

Inspired by bands like Dua Lipa, The Weeknd.

This style is retro disco and synth dance-pop. Ballads, acoustic and trap-leaning pop work differently; write those from your own knowledge.

**Typical tempo:** 100-124 (researched) · **Meters:** 4/4

**Records:** `riffs` (4)

The guitar is a rhythm colour in the disco songs and often absent in the synth-pop ones.

## Identifies them most

1. `signature.moves` - funk rhythm guitar: short, clipped chord stabs off the beat with muted strokes between
2. `chords.voicing` - small three-note chords high on the neck, never full strums
3. `tone.sound` - clean and dry, no heavy drive

## Characteristics

| Id | Target | Evidence | Do this | Examples |
|----|--------|----------|---------|----------|
| `rhythm.offbeat` | - | guessed | stabs on the "and" and "a" | riffs |
| `rhythm.triplets` | 0..0.05 | guessed | | |
| `rhythm.variation` | - | guessed | one bar pattern, repeated | |
| `rhythm.cross_bars` | - | - | | |
| `rhythm.cross_grouping` | - | - | | |
| `rhythm.cross_beats` | - | - | | |
| `rhythm.feel` | - | researched | straight 16ths | |
| `density.per_bar` | - | - | | |
| `space.rests` | - | - | | |
| `dynamics.velocity_sd` | - | unknown | | |
| `timing.ms` | - | unknown | | |
| `sections.lift` | - | researched (partly guessed) | enters in the chorus | |
| `sections.description` | - | guessed | verse: out or single notes; chorus: chord stabs | riffs |
| `role.parts` | - | guessed | answers the bass in its gaps | |
| `signature.moves` | - | researched | "funky guitars" reported on one song; the pattern itself is a guess from the style | riffs |
| `signature.avoid` | - | - | | |
| `riff.shapes` | - | guessed | | |
| `riff.palm_mutes` | - | guessed | many muted strokes | |
| `riff.open_chugs` | 0..0.05 | guessed | | |
| `chords.voicing` | - | guessed | 3 notes, high | riffs |
| `register.low` | - | - | | |
| `picking.style` | - | guessed | strummed 16ths with fretting-hand mutes | |
| `articulation.slides` | - | unknown | | |
| `articulation.bends` | - | unknown | | |
| `articulation.legato` | - | unknown | | |
| `articulation.harmonics` | - | unknown | | |
| `lead.share` | - | guessed | little | |
| `fills.per_8_bars` | - | unknown | | |
| `layer.second_guitar` | - | - | | |
| `layer.speed` | - | - | | |
| `tone.sound` | - | guessed | single-coil clean, compressed | |

## Sound (no note measure checks this)

Clean, bright, compressed; panned to one side.

## Sources

Published song descriptions (read 2026); the playing is mostly inferred from the style. Nothing measured.
