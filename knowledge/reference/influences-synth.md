# Synth influences

The synth checklist, on top of the shared core in [`influences.md`](influences.md). Checklist only so far:
no pattern converter, no measures and no eval yet, so a profile saves traits without grid patterns. The
unit column is what a measure would count.

| Id | What it describes | Unit |
|----|-------------------|------|
| `role.layer` | Pad, lead, arp or bass, per section | not measurable |
| `arp.rate` | Arpeggio rate and direction | notes per beat |
| `arp.pattern` | Arpeggio shapes and gating | not measurable |
| `voicing.notes` | Voicings | notes per chord |
| `length.held` | Note length: held pads or short plucks | share of notes longer than a beat |
| `register.range` | Register used | semitones between lowest and highest note |
| `movement.cc` | Filter or modulation movement written as automation or CC | changes per bar |
| `tone.sound` | Sound design: oscillators, filter, effects. Notes can't carry it | not measurable |

Pattern records: `patterns`, `arps`, `voicings`. Playable: what the patch can sound (its polyphony) and,
when it is meant to be played by hand, two hands. Sound is description only: keep it under "Sound" in the
profile and never claim a note eval shows it.
