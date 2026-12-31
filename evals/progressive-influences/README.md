# progressive-influences

Does the built-in `progressive metal` style come through, beyond what the two words get on their own, and does it
stay apart from `metalcore`? One neutral prompt: 24 bars for heavy guitar, clean guitar, pad, bass and drums, no
genre, tempo or technique named.

Four arms, 4 runs each: no influence, "influenced by progressive metal" with nothing saved, the same with the
style's records saved (`fixtures/records/`, the bodies of `docs/influences/progressive-metal.md` as user records,
since a built-in record cannot be read before it is published), and "influenced by metalcore" (the published
built-in style).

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
