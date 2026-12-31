---
scope: "project::reaper-mcp"
key: "user::influences::progressive-metal/composition"
tags: ["influence","influence::progressive-metal/composition","layer::user"]
source_agent: "add-influence"
trigger: "manual"
created: "2026-12-31T08:36:59.800Z"
updated: "2026-12-31T11:34:06.738Z"
archived_at: null
origin_repo: null
origin_branch: null
origin_commit: null
origin_pr: null
expires_at: null
seen_count: 3
kind: "signal"
host: "mixing"
id: "760fd49f-5339-4b85-9e7a-8e511997632a"
attributes: {}
content_type: null
supersedes: null
version: 3
---
# Progressive metal composition

Inspired by bands like TesseracT, Monuments, Sleep Token, Animals as Leaders, Periphery and Vola.

A style: a shared core plus named directions, described by sound. A part commits to one direction or a deliberate mix; don't average them. It grows through refine-by-ear rounds.

**Directions:** `elastic half-time` (leading, the default) · `bouncing riff, open chorus` · `synth-wide sing-along` · `scream-to-soar whiplash` · `thumped instrumental fusion` · `hushed pop to crushing drop`

**Lead part:** guitar riff, then drums, bass, layers, voice (`hushed pop to crushing drop` starts from the voice) · **Tempo:** by direction · **Meters:** 4/4 pulse, with other groupings over it · **Tuning:** low, from a dropped 6-string to 8-string or baritone

## Shared core

| Trait | Evidence |
|-------|----------|
| Mixes soft ambient parts with hard ones and keeps going back and forth between them | user, by ear |
| A low, percussive, rhythm-first riff (palm mutes, staccato or thumb slaps against open notes) | researched |
| Rhythm is a hook: syncopation or odd groupings over a pulse the listener can still find (usually 4/4) | researched; thinnest for `scream-to-soar whiplash` |
| Heavy against open inside one song | researched; weakest in `thumped instrumental fusion`, where density and texture change more than weight |
| A long, singable or lyrical line (voice or lead) over the busy rhythm, at least in parts | researched |
| Kick and low end locked to the riff | researched for some directions, guessed for others |

Not core (differs by direction): a singer, a bass player, independent bass lines, screams, verse-chorus form, song length, tempo, string count.

## Directions

Unless a direction says otherwise, its frequencies are guessed. A `-` or "unknown" is no limit.

### elastic half-time (leading)

A low syncopated riff restarts on every downbeat over a wide half-time pulse; ghost-laced drums, percussive bass, clean high space against the weight. **Tempo:** 105..130 · **Meters:** 4/4 pulse, odd-length riffs over it, some odd bars · **Tuning:** low 7-string

**Signature moves**

1. A low syncopated riff restarts on every downbeat over a steady half-time pulse, with a turn at the phrase end - usual (a slight preference) - heavy verses, riff sections - user, by ear. Now and then: a riff of odd length that loops over the barline and snaps back at the phrase end - researched
2. Heavy against spacious, back and forth through the song: clean or ambient layers that drop out so a riff hits, then return - section changes, breakdowns, outros - user; researched
3. Clean, soaring vocal lines over the groove; chorus opens up, screams sparing - choruses - researched
4. Funk inside the metal: dead notes, pops and slap reinforcing the riff - some grooves and verses - researched

**How the parts lock together**

| Id | Target | Evidence | Do this |
|----|--------|----------|---------|
| `kick.on_chugs` | 0.7..0.9 | guessed | Kick follows the palm-muted riff; snare and cymbal hold the pulse |
| `bass.follows` | 0.7..0.9 | researched (number guessed) | Bass reinforces the riff, fills gaps with dead notes and pops |
| `stops.per_8_bars` | - | unknown | Stop-start figures occur; no count |
| `technique.changes` | - | unknown | Open and palm-muted staccato mixed |
| `lead.part` | - | researched (chorus guessed) | Riff drives; voice leads choruses |
| `accents.shared` | - | guessed | Kick, bass, guitar hit riff accents together; mark the loop point |
| `space.role` | - | guessed | In soft parts bass or clean guitar carries, others thin |

**How they write songs**

| Habit | Target | How often | Where | Evidence |
|-------|--------|-----------|-------|----------|
| Form: length and order | 4..7 min; not tied to verse-chorus | usual | song | researched |
| Form: growth | loop a short idea until the next section suggests itself; long ambient outros or segues | sometimes | long songs, endings | researched |
| Harmony | low pedal riff on the open strings; near-dissonance against uplifting melodic sections | usual / some | heavy / choruses | guessed / researched |
| Harmony: key, chord movement | unknown | - | - | unknown |
| Tempo and meter | find a pulse you can nod to; write by feel | usual | everywhere | researched |
| Riffs and motifs | ideas reused and reshaped; early melody amplified later; sometimes a loop whose landing point shifts against the drums | often | riff sections, climax | researched |
| Riffs and motifs: restart | lean to the riff that restarts on every downbeat (a slight preference, not a rule); a carried-over loop is still fine | - | riff sections | user |
| Dynamics and contrast | soft ambient parts and hard ones, going back and forth; waves of tension into soaring refrains | usual | section changes | user; researched |
| Texture | glassy clean guitar, synth pads, electronics; textural leads, long solos avoided | usual | soft parts, under riffs | researched |
| Melody | high clean voice, long lines over busy rhythm; harmonies (contour guessed) | usual | choruses | researched |

**Avoid:** long virtuoso solos, counting-first writing as the goal, burying the lead voice (researched).

### bouncing riff, open chorus

A springy, funk-leaning staccato riff with low chugs and higher melodic notes, a stripped verse, then a wide open-chord chorus with a big sung line.

- **Moves:** verse keeps only the riff's low notes, with rests where the rest was (researched, lesson) · chorus opens to strummed open chords and big clean voice (researched, review) · bridge loaded with breakdowns (researched, review) · a hook of 3..4 notes placed in the right rhythm (researched, interview)
- **Form:** deliberately pop-shaped around complex riffs: riff, verse, chorus, breakdown bridge (researched). Lengths unknown
- **Tempo and meter:** about 105 on one older song (single source); odd cycles made to resolve inside 4/4 phrases by altering the last pass (researched, lesson)
- **Tuning and harmony:** low string dropped well down, avoiding extended-range lows (researched, one review; another source disagrees); Phrygian dominant melody on one song
- **Riffs:** complex riff as source, thinned for verses (researched)
- **Dynamics:** space in verses, weight and width in choruses (researched)
- **Texture:** guitar-and-voice forward; orchestration occasional (researched, one song)
- **Melody:** large soaring choruses; some harsh vocals (researched)
- **Parts:** drums hold 4/4 under the cycle (researched, lesson); kick on the riff (guessed); bass slaps often (researched, listener review) and carries the thinned pulse (researched, lesson)

### synth-wide sing-along

Grooving down-tuned riffs under a soft, clean, melancholy-to-grand voice and thick synths; odd on the inside, a plain pop song on the outside.

- **Moves:** guitar and bass in another grouping while the drums keep a near-straight 4/4 (researched, interview) · big "majestic" chorus, synth-laden (researched) · simple melody in a complex setting that would work on acoustic guitar (researched, interview) · heavy riffs used sparingly in the poppier songs (researched, reviews)
- **Form:** intro, verse, chorus (researched). Lengths about 4 min (guessed)
- **Tempo and meter:** tempo unknown; e.g. a 7/8 figure four times with the last pass cut to fit 8 bars of 4/4 (researched, lesson on one song; a reviewer hears that song as 3/4)
- **Tuning and harmony:** 7-string, lower (researched); a chorus key lift on one song
- **Riffs:** built from odd-grouping method; a chorus may carry the main riff (researched, one song)
- **Dynamics:** airy synth passages against djent weight (researched)
- **Texture:** keyboards fill space and sometimes lead quiet parts; electronic percussion and vocal layers (researched)
- **Melody:** clean soaring lead voice, hooks throughout; screams rare (researched)
- **Parts:** one guitar plus keys; drums often programmed at demo stage (researched); bass can lead a groove (researched, one song)

### scream-to-soar whiplash

Dense syncopated low riffing that flips between screams and huge clean choruses, with orchestral and synth colour and long songs that keep turning.

- **Moves:** screamed riff section into a big sung chorus (researched; not fixed, some songs flip it) · orchestral or synth outro (researched, frequent on one album) · a sharp detour, e.g. jazz break with sax, then back over blast beats (researched, one song) · a motif from an earlier song brought back (researched)
- **Form:** about 5..12 min on one album; length checked only after arranging (researched)
- **Tempo and meter:** tempo unknown (one listing 125); polyrhythm and odd time (researched, reviews, no specific figures)
- **Tuning:** often a dropped 6-string; also dropped 7-string, 8-string, and very low baritone doubled by 5-string bass (researched)
- **Harmony:** unknown
- **Riffs:** palm-muted, down-tuned, polyrhythmic (researched)
- **Dynamics:** wide and abrupt, from synth-pop softness to blasting (researched)
- **Texture:** orchestration and synths over a full band (researched)
- **Melody:** voice arranged as an equal part, with room left for it; a section may be chosen as the chorus and rebuilt to be sung on (researched, interviews)
- **Parts:** kick on the riff (guessed); busy drums up to blasts (researched in part); bass doubles (researched only for the baritone album)

### thumped instrumental fusion

No voice: two extended-range guitars thump, slap and pick clean-edged patterns over virtuoso, grooving drums, with jazz-fusion colour and electronics.

- **Moves:** bass-style thumb thumping as riff and percussion (researched) · groupings of five, including quintuplets (researched, drummer interview) · lead lines answered by dense chord melodies (researched) · low gain so every low note reads (researched, one album)
- **Form:** riffs collected, then joined with transitions, cut or extended; about 4..5.5 min (researched)
- **Tempo and meter:** moderate, polyrhythms against the quarter note (researched); about 115..150 on listing sites (unverified); a short bar inserted among 4/4 bars (researched)
- **Tuning and harmony:** 8-string; jazz-fusion harmony (researched); keys unknown
- **Riffs:** the pattern's own accents set the rhythm (researched); drums written around the guitar, now and then the other way round (researched)
- **Dynamics:** mellow interludes and slow atmospheric openings against frantic passages (researched, reviews)
- **Texture:** synths, electronic drums, loops and ambient delays; Latin and dance-pop colours on one album (researched)
- **Melody:** lyrical lead lines in place of a singer; less shred on the later album (researched)
- **Parts:** no bass player, the guitars cover the low end (researched); studio bass exists on some recordings; drums loose and felt, not rigidly quantized (researched, one album)

### hushed pop to crushing drop

A sung pop or R&B line over sparse piano, pads and electronics, growing into a slow, heavy drop where the low end moves as one and the drums chatter with small detail.

- **Moves:** hard soft-to-heavy contrast, often with the heavy part late (researched) · bass follows kick and guitars (user) · synth and real bass combined, soft parts often synth bass (user) · polyrhythms more than you'd expect, many small fast fills, lots of small crashes and hats (user) · pop, R&B or trap delivery against djent-style metal (researched)
- **Form:** soft start, gradual build, late heavy section; sometimes a separate outro; 2.5..8.5 min (researched)
- **Tempo and meter:** about 75..175 as listed, some double or half counts (unverified); mostly 4/4, half-time grooves, occasional 3/4 or 6/4 (researched)
- **Tuning and harmony:** 8-string or baritone; minor and Phrygian centres, short chord loops (researched, single examples)
- **Riffs:** a small soft motif can open and seed the song (researched)
- **Dynamics:** drop to near nothing, then switch (researched)
- **Texture:** synth pads, piano, electronic beats and triggers, layers by section (researched)
- **Melody:** the voice leads; drums accent its syllables and fill between lines (researched); contour unknown
- **Parts:** kick on the chugs (researched, number guessed)

## Still open

- No audio or MIDI measured; no lock number is measured.
- Tempo, keys and meters of the five newer directions are thin or unverified.
- Drum, bass, guitar patterns exist only for `elastic half-time`.

## Sources

Interviews, album reviews, lessons and reference pages about the inspired-by bands (2026), and listening notes. Nothing was measured from recordings or MIDI, and most numbers are guesses.
