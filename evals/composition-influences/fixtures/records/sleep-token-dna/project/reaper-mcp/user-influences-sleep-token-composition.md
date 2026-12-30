---
scope: "project::reaper-mcp"
key: "user::influences::sleep-token/composition"
tags: ["influence","influence::sleep-token/composition","layer::user"]
source_agent: "add-influence"
trigger: "manual"
created: "2026-12-30T14:14:46.086Z"
updated: "2026-12-30T14:14:46.086Z"
archived_at: null
origin_repo: null
origin_branch: null
origin_commit: null
origin_pr: null
expires_at: null
seen_count: 1
kind: "signal"
host: "mixing"
id: "a3401c79-025c-4949-ad50-28956563a4ca"
attributes: {}
content_type: null
supersedes: null
version: 1
---
# Sleep Token composition

**Lead part:** vocal first, drums built around it (researched: Drumeo interview via MusicRadar); in heavy sections write guitar riff + kick first, then bass (guessed order) · **Tempo:** about 75..175 BPM as listed by trackers, some may be double/half counts (researched, unverified) · **Meters:** mostly 4/4; 6/4 and 3/4 listed for single songs · **Tuning:** low, 8-string and baritone (researched: Andertons; per-song tunings unverified)

## Signature moves

1. Hard contrast in one song: sparse, soft electronic/piano opening, full band later, heavy breakdown late - often, not every song - intro/verse to late section - researched (Caramel, Emergence on Wikipedia; Even in Arcadia reviews)
2. Low end moves as one: the bass often just follows the kick drum and the guitars - often - heavy and full-band sections - user
3. Synth bass and real bass are combined; the soft parts are often synth bass - often - soft sections - user
4. The drummer uses polyrhythms more than you might expect, plays a lot of small fast fills, and adds lots of small crashes, hats and similar accents - throughout; how often per section is unknown - user
5. Pop, R&B, trap or reggaeton rhythm and vocal delivery set against djent-style metal - often - verses/choruses against breakdowns - researched (Wikipedia: Even in Arcadia, Caramel, Emergence)

## How the parts lock together

| Id | Target | Evidence | Do this | Heard in |
|----|--------|----------|---------|----------|
| `kick.on_chugs` | 0.6..0.9 | researched (number guessed): drums lock to syncopated guitar (Drumeo interview) | In riffs and breakdowns put the kick on the palm mutes | no song confirmed |
| `bass.follows` | 0.6..0.9 | user (number guessed) | Heavy sections: bass doubles guitar rhythm and kick; little independent movement | no song confirmed |
| `stops.per_8_bars` | - | unknown | | a reviewer notes instruments dropping out before the chorus of Dangerous |
| `technique.changes` | - | unknown | | |
| `lead.part` | - | researched | Vocal leads; drums accent its key syllables and fill the gaps between lines | Drumeo interview |
| `accents.shared` | - | user + researched | Kick, bass and guitar hit the syncopations together; drums also match electronic elements | Drumeo interview |
| `space.role` | - | user + researched (arrangement guessed) | Soft sections: synth bass holds the low end under vocal and keys; drum detail sits between vocal lines | Granite (synth-led lines, Andertons) |

Synth/real bass split (user): soft = synth bass often; elsewhere the two combine. Which one plays where in a heavy section, and whether they double, is unknown.

## How they write songs

| Habit | Target | How often | Where | Evidence |
|-------|--------|-----------|-------|----------|
| Form: soft start, gradual build, heavy late section; sometimes a distinct outro (jazz sax in Emergence) | songs about 2.5..8.5 min | often | whole song | researched (Wikipedia, reviews) |
| Form: section lengths in bars | unknown | | | unknown |
| Harmony: minor and Phrygian centres | F Phrygian (The Summoning verse), E natural minor (Emergence) | single examples, not a rule | verse | researched (Hooktheory, Wikipedia) |
| Harmony: short repeating loop | 4 chords, e.g. i-vii-II-vii shape | unknown | verse | researched, one song (Hooktheory) |
| Tempo and meter: 4/4 base made odd-feeling by syncopation and shifting phrase lengths | 4/4, occasional 3/4 or 6/4 | often | riffs, grooves | researched (fan article, sheet-music listing) |
| Tempo and meter: half-time grooves | half-time backbeat | unknown | verses/heavy sections | researched, one song (Drumscore, Hypnosis) |
| Riffs and motifs: a small soft motif opens and the song grows from it | unknown length | sometimes | intro | researched (Caramel music-box figure) |
| Dynamics and contrast: quiet verse, heavier chorus; drop to near nothing and switch | soft/heavy contrast large | often | section joins | researched (reviews, Drumscore) |
| Texture: synth pads, piano, electronic beats under and between the band; electronic drums/triggers | layers enter and leave by section | often | soft sections, intros | researched (Andertons, Drumeo interview) |
| Melody: sung pop/R&B line over sparse backing, screams in some heavy parts; contour and range | unknown range | often | verse/chorus | researched (reviews); contour unknown |

## What they avoid

- Independent, busy bass lines in heavy sections (guessed from the user's "often just follows")
- Drums repeating the same phrases and voicings (researched: II in the Drumeo interview)

## Sources

- User's own description (2026-12-30)
- https://www.musicradar.com/news/sleep-token-drummer-II-first-ever-interview-drumeo
- https://www.drumeo.com/beat/sleep-token-drummer-interview/
- https://en.wikipedia.org/wiki/Even_in_Arcadia · /Caramel_(Sleep_Token_song) · /Emergence_(song) · /Take_Me_Back_to_Eden · /This_Place_Will_Become_Your_Tomb · /Sundowning_(Sleep_Token_album)
- https://www.hooktheory.com/theorytab/view/sleep-token/the-summoning
- https://drumscore.com/sheet-music/browse-by-artist/score/12544-sleep-token-hypnosis-drum-sheet-music-tab
- https://blog.andertons.co.uk/sound-like/sound-like-sleep-token-guitars-bass-synths-samplers-vocals
- https://sleeptokenaddiction.substack.com/p/sleep-token-probably-isnt-what-you
- https://medium.com/@revrec2213/even-in-arcadia-by-sleep-token-74419d87c646 (seen as search excerpt)

Studio bass credits (not the live player III): George Lever on Sundowning and This Place Will Become Your Tomb, Vessel on Take Me Back to Eden.

