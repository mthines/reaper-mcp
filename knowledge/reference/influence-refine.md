# Refine by ear

Shape an influence by letting the user hear options and choose, for a band they want to match ("more like
ERRA"). It needs REAPER open. **One round asks one thing**, and rounds go on
until the user stops.

## Start

- Read the profile and its pattern records (`memory.read`). A band with no record yet: research and save it
  first (`/add-influence`, steps 2 to 5).
- Read the project: its tracks, their instruments, the tempo and where the last item ends.

## Each round

1. **Pick the question.** First, what the user just said was wrong or missing. Then a trait that stands out in
   the profile but is only guessed or unknown. Then a kind of section with no pattern yet (a quiet verse, a
   breakdown, the way a new riff arrives).
2. **Write two options**, 4 to 8 bars each, that differ in that one thing. A third only when it is clearly
   different. Same chords, tempo, instruments and levels, and every other part identical, so the choice says
   something. A question about one instrument still plays the others under it. New material each round, not the stored patterns.
3. **Put them where the user hears them:** on their instrument tracks, after the last item, a bar apart, each
   under a region named `[MCP] A`, `[MCP] B` (and `C`). Change nothing before that point. No instruments on the tracks:
   say so, and ask which tracks to use. Ask only about options they can play, never from a description.
   To hear the options away from REAPER, or to send them, render them with `/clip`: audio, with the
   same sounds and level. Make videos (`/clip --video`) only when they ask for them.
4. **Ask, then stop.** Say which bar each option starts at and, in one line each, what differs in words a listener
   hears ("A taps without a gap, B rests on the last beat of each bar"). Don't say which you prefer or which
   is closer to the band. Ask: which one, or none, and what to change. Write nothing more until they answer.
5. **Save the answer** before the next round, with `memory.write` as in `/add-influence`:
   - The chosen trait becomes a row with evidence **user**, their words in "Do this". It beats research and
     guesses. Where the row is measured, keep its target and add their words to it; if they contradict it, say so.
   - Save the chosen option as an example (`origin::original`) in the drums, bass or guitar pattern records,
     checked with its grid converter. A composition record, piano and synth keep no patterns.
   - Don't save the other options. Add to what the player avoids only what the user said they don't want.
   - "Neither", or a change ("B but faster"): save what they said, and make that change the next round.
6. **Clear the round:** delete the option items and regions you added, unless they want one kept.

## Stopping

Stop when the user says so or is happy. After about five rounds, say what is decided so far and ask whether to
go on. End with what they decided, in their words, what is still guessed, and one example request.
