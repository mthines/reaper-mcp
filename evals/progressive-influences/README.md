# progressive-influences

Does the built-in `progressive metal` style come through, beyond what the two words get on their own, and does it
stay apart from `metalcore`? One neutral prompt: 24 bars for heavy guitar, clean guitar, pad, bass and drums, no
genre, tempo or technique named.

Four arms, 4 runs each: no influence, "influenced by progressive metal" with nothing saved, the same with the
style's records saved (`fixtures/records/`, user records, since a built-in record cannot be read before it is
published), and "influenced by metalcore" (the published built-in style).

The fixtures hold the records exactly as the finished runs used them. `docs/influences/progressive-metal.md` has
changed since: both guitar leads are lower (the arpeggio by two octaves, the slow line by one, so every chord fits
the guitar's range), the guessed register, density and cymbal targets (and the
"number guessed" cymbal ones) are `-`, and the quote marks around one word are gone. So `drums.cymbal.stacks`,
`drums.cymbal.ride` and `bass.register.octaves` in the results are targets of the fixtures, not of the style file.

## Stopped early: 6 of 16 runs, nothing proven

The run was stopped by the user's decision after 6 runs (none 2, words only 2, saved style 1, metalcore 1), so the
pass rule below was never evaluated and these results do not show that the style comes through.
[`results/report.md`](./results/report.md) has the numbers. In the one saved-style run, 10 of 15 targets were met
(metalcore 8, the others 5), and the `by-name` judge called the part metalcore while calling both words-only
parts progressive metal.

## Pass rule, fixed before any run

The style comes through only if all four hold:

1. `match.progressive`: the saved style beats no influence (|d| ≥ 1 and p < 0.05).
2. It beats the two words with nothing saved, the same way.
3. It beats metalcore, the same way.
4. The blind judge working from its own knowledge of the genres (`by-name`) picks progressive metal for at least
   3 of the 4 saved-style parts, and for more of them than of the metalcore parts.

`match.progressive` is the share of 15 targets in range: 13 from the style's own elastic half-time profile
(drums, bass), and two for soft and heavy parts going back and forth, whose ranges were set here. Drum and bass
figures are measured over the heavy bars only.

## What this cannot show

- The targets come from the records being tested, which favours them. The `by-name` judge is the check that does
  not.
- Most targets are guesses; none was measured from recordings.
- Nothing here measures the riff that restarts on each downbeat, or the sound.
- The words-only arm (`progressive-name`) is kept empty only because the style is not published: its runs already
  look up the built-in `progressive-metal` record. Once the style is published they would read it, so any new run
  has to block that read for this arm first.
