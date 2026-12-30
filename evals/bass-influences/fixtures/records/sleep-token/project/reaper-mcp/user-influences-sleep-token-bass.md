---
scope: "project::reaper-mcp"
key: "user::influences::sleep-token/bass"
tags: ["influence","influence::sleep-token/bass","layer::user"]
source_agent: "add-influence"
trigger: "manual"
created: "2026-12-30T12:01:07.499Z"
updated: "2026-12-30T12:01:07.499Z"
archived_at: null
origin_repo: null
origin_branch: null
origin_commit: null
origin_pr: null
expires_at: null
seen_count: 1
kind: "signal"
host: "mixing"
id: "086af54d-cb9f-46d6-8f6f-2e6d6269195a"
attributes: {}
content_type: null
supersedes: null
version: 1
---
# Sleep Token bass

**Player:** III (live bassist). Studio bass is credited to George Lever (Sundowning, This Place Will Become Your Tomb) and Vessel (Take Me Back to Eden); no bassist found for Even in Arcadia · **Typical tempo:** unknown (one tab site estimates The Summoning at ~173 BPM, felt half-time) · **Meters:** 4/4 in the patterns (guessed)

**Records:** `riffs` (9) · `fills` (8)

**User's own words:** "it often just follows the kick drum and the guitars. It combines synthesized bass with real bass, and the soft parts are often synth bass."

**Two parts:** write `Bass` and `Synth Bass` as separate grids and tracks. Heavy: Bass plays; Synth Bass may hold a sub layer (layering is guessed). Soft: Synth Bass, often alone (user). Choruses: Bass, optional synth roots underneath (guessed).

## Identifies them most

1. `lock.kick` - in heavy and driving parts the bass often just hits with the kick (user)
2. `lock.guitar` - and with the guitar riff; it doesn't run its own line there (user)
3. `synth.soft` - soft parts are often synth bass: long, sustained, sparse (user)
4. `synth.layered` - synth bass and real bass combined across the song (user); stacking them at once is a reading of "combines" (guessed)

## Characteristics

| Id | Target | Evidence | Do this | Examples |
|----|--------|----------|---------|----------|
| `lock.kick` | 0.75..1.0 | user (number guessed) | "often just follows the kick drum": put onsets on kick hits | riffs: breakdown, chorus |
| `lock.guitar` | 0.8..1.0 | user (number guessed) | follow "the guitars": same accents and stops as the riff | riffs: breakdown, displaced |
| `synth.soft` | 0.6..1.0 | user (number guessed) | "soft parts are often synth bass" | riffs: soft verse, R&B verse |
| `synth.heavy` | 0.2..0.6 | guessed | sub support under the bass guitar, not instead of it | riffs: sub layer |
| `synth.layered` | 0.2..0.5 | user: combines both; simultaneity and number guessed | long synth roots under busier bass | riffs: sub layer, chorus layer |
| `register.low` | 0.3..0.9 heavy | researched (number guessed) | five-string, low tuning; riffs on the lowest root. Sources disagree on the exact tuning | riffs: breakdown |
| `register.octaves` | 0..4 | guessed | mostly at phrase ends and in synth parts | fills: octave slide |
| `length.short` | 0.5..0.9 heavy, 0..0.2 soft | guessed | tight and stopped with the riff; ringing in soft parts | riffs |
| `slides.per_8_bars` | 0..4 | guessed | into phrase ends, synth glides | fills: synth drop |
| `fills.per_8_bars` | 0..1 | guessed | rare; follow the drums and guitar through transitions | fills |
| `fills.length` | 1..4 | guessed | one beat to one bar | fills |
| `notes.root` | 0.8..1.0 | guessed (follows from the user's lock traits) | mostly roots; other notes where the riff moves | riffs |
| `technique.hand` | - | unknown (one transcriber labels The Summoning as picked) | | |
| `technique.ghosts` | 0..2 | guessed | muted chugs only if the guitar has them | riffs: displaced |
| `tone.sound` | - | researched | see Sound | |
| `rhythm.offbeat` | 0.15..0.4 | researched (number guessed) | syncopate with drums and riff | riffs: breakdown |
| `rhythm.triplets` | - | unknown | | |
| `rhythm.variation` | 0.5..1.0 | guessed | follows the riff's variation | |
| `rhythm.cross_bars` | 0..0.5 | guessed | only when the guitar riff does it | riffs: displaced |
| `rhythm.cross_grouping` | - | unknown | take it from the guitar riff | |
| `rhythm.cross_beats` | - | unknown | | |
| `rhythm.feel` | - | guessed | half-time weight in heavy and R&B parts | riffs: R&B verse |
| `density.per_bar` | 1..3 soft, 5..10 heavy | guessed | sparse soft, riff-density heavy | riffs |
| `space.rests` | 0.4..0.9 | guessed | stop when kick and guitar stop | fills: stop before the drop |
| `dynamics.velocity_sd` | 3..12 | guessed | even; large values only with ghost chugs | |
| `timing.ms` | - | unknown | on the grid | |
| `sections.lift` | 1.5..3.0 (soft to heavy) | guessed | jump in density and add bass guitar | riffs |
| `sections.description` | - | user + researched | soft: synth; heavy: locked with kick and guitar | |
| `role.parts` | - | user; researched: "glue between heaviness and lift", sometimes melody-forward (Charvel via No Treble) | support first; melodic moments are occasional | fills: soft ending |
| `signature.moves` | - | user + researched | switching synth and real bass; fretless ending on The Summoning (review) | |
| `signature.avoid` | - | guessed | no busy independent lines or frequent fills against the riff; no default slap | |

## Sound (no note measure checks this)

- Bright, articulate, aggressive for rhythmic parts; clean compressed to overdrive and fuzz (researched, Andertons).
- Live: Neural DSP Quad Cortex, Cali76 compressor, fuzz/overdrive pedals, MXR Bass Synth; Charvel five-string signature (researched; live rig, not necessarily the records).
- Synth bass by song (reviews): Aqua Regia thick synth bass under piano and drums; Granite electronic bass lines lead; Dangerous synth bass (user review). Caramel has a "rolling" drum'n'bass-like bass, instrument not stated.
- Synth patch: unknown (a sine or filtered saw sub is a guess).

## Sources

- User description, 2026-12-30
- https://blog.andertons.co.uk/sound-like/sound-like-sleep-token-guitars-bass-synths-samplers-vocals
- https://www.notreble.com/buzz/2026/08/27/sleep-token-bassist-iii-gets-a-multiscale-charvel-signature-bass/
- https://equipboard.com/pros/iii-sleep-token
- https://wallofsoundau.com/2023/05/15/sleep-token-take-me-back-to-eden-album-review
- https://atthebarrier.com/2025/05/11/sleep-token-even-in-arcadia-album-review/
- https://www.albumoftheyear.org/album/1250235-even-in-arcadia/ (user reviews, search summary)
- https://en.wikipedia.org/wiki/Take_Me_Back_to_Eden
- https://en.wikipedia.org/wiki/Sundowning_(Sleep_Token_album)
- https://www.scribd.com/document/972713614/The-Summoning-Bass-Tab-by-Sleep-Token-Songsterr-Tabs-With-Rhythm
