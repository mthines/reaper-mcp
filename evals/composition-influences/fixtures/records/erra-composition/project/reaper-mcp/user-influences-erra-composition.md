---
scope: "project::reaper-mcp"
key: "user::influences::erra/composition"
tags: ["influence","influence::erra/composition","layer::user"]
source_agent: "add-influence"
trigger: "manual"
created: "2026-12-30T12:20:35.964Z"
updated: "2026-12-30T12:20:35.964Z"
archived_at: null
origin_repo: null
origin_branch: null
origin_commit: null
origin_pr: null
expires_at: null
seen_count: 1
kind: "signal"
host: "mixing"
id: "e9e59c88-85d1-480e-ba47-c6d2034926c9"
attributes: {}
content_type: null
supersedes: null
version: 1
---
# ERRA composition

**Measured** (four songs): after a cut, the guitar comes back on a kick 83-95% of the time in Crawl Backwards and Slow Sour Bleed (chance 17-42%); Gore of Being and Blue Reverie are inconclusive. Heavy sections have a dense, syncopated kick (7-10 a bar), open sections a sparse one (3.5-5). Guitar technique and note-by-note locking could not be measured: those rest on the user's description.

**Band:** ERRA · **Typical tempo:** 135 for "Gore of Being" (one paid fan tab, unverified) · **Meters:** 4/4 drums, riffs sometimes in 5/4, 7/4 or 7/8 (researched)

**Records:** profile only (no patterns; examples belong in erra/drums, erra/bass, erra/guitar, none saved by this run)

**Lead part / writing order:** guitar riff first, then bass locked to it, then drums against both.

The user's own words: "the composition is important for ERRA. The drums are super connected to the bass and guitars, so on their own they are quite plain and simple, but they fit very tight with them. The riffs mix chugs/palm mutes, fast chugs, slides and quick picking, like Gore Of Being by them."

## Identifies them most

1. `accents.shared` - Drums, bass and guitar lock very tightly: the kick and accents come from the riff. The drums stay plain and simple on their own; don't add independent drum interest.
2. `technique.changes` - Riffs mix palm-muted chugs, fast chugs, slides and quick picking, switching inside the riff (reference: "Gore of Being").
3. `bass.follows` - Bass moves with the guitar riff as one part.
4. `lead.part` - The riff leads and everything else is built on it.

## Characteristics

| Id | Target | Evidence | Do this | Heard in |
|----|--------|----------|---------|----------|
| `kick.on_chugs` | 0.75..0.95 | user (number guessed) | Put kicks on the palm-muted chugs, including the fast runs where playable; snare keeps a plain backbeat | user: "Gore of Being" (no section given) |
| `bass.follows` | 0.8..0.95 | user (number guessed) | Bass plays the riff's rhythm; follow slides too | user (general) |
| `stops.per_8_bars` | 0.4..1 | measured (Gore of Being, Crawl Backwards Out Of Heaven, Blue Reverie) | guitar, bass and kick all out together, typically 0.6-0.9 of a beat | |
| `technique.changes` | 1..3 | user (number guessed) | Within a riff move between chug, fast chug (16ths), slide and quick picked notes; not a bar of nothing but one technique | "Gore of Being" |
| `lead.part` | - | researched | Write the guitar first; Cash writes riffs and structure and Ballew writes drums to them | interviews, general |
| `accents.shared` | - | user; researched | Kick, bass and guitar hit riff accents together; a review of "Gore of Being" says guitars, vocals and rhythm often share accents | "Gore of Being" |
| `space.role` | - | researched | When vocals or leads are busy, simplify the other layers; drums leave the detail to the riff | Cure era, general |
| `riff.development` | - | researched | Bring a riff back in a longer meter (5/4, later 7/4) with drums staying in 4/4; a counter-rhythm in the guitar that sounds out of step can set up a breakdown | general (5/4 to 7/4); "Gore of Being" before the breakdown |
| `sections.changes` | - | researched | Driving, direct riffing with short let-ups before the heavy material returns; ends breakdown, last chorus, calm instrumental outro | "Gore of Being" |

## Note on meter

Research shows the drums do not always mirror the riff's meter: Ballew played 4/4 under 7/8 guitar on "Disarray" (Neon). This fits "plain drums"; keep the kick tight to the chugs (user) while cymbal and snare may hold a steady 4/4.

## Sources

- User description (strongest)
- https://v13.net/2021/03/in-conversation-with-erra-jesse-cash-on-progress-over-pride-personal-process-and-what-already-makes-erra-a-success-w-audio/ (search summary only; page refused the fetch)
- https://www.heavyblogisheavy.com/2016/03/08/jesse-cash-of-erra-trent-hafdahlanthony-notarmaso-of-after-the-burial-and-lukas-magyar-of-veil-of-maya-the-heavy-blog-is-heavy-interview/
- https://www.moderndrummer.com/2018/08/on-the-beat-with-alex-ballew-of-erra-and-ghost-atlas-talks-new-album-and-gear/
- https://www.guitarworld.com/features/jesse-cash-erra-cure
- https://geargods.net/playthrough/erra-streams-new-gore-of-being-playthrough/
- https://www.metalepidemic.com/erra-silence-outlives-the-earth/

