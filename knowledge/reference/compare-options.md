# Compare options by ear

To try out a musical idea (a transition, a fill, a beat, a bass line, a kit, a tone, a synth sound), put a few
versions in the project side by side and let the user pick. Whole-song versions go in fixed lanes instead
(`/editing`, "A/B-testing"), and mix settings in snapshots.

## When

- The user asks for suggestions, options or a comparison, or is still working out what they want.
- After their first "not quite" on a matter of taste: offer options instead of another single guess.
- A clear fix ("too loud", "on the beat", "one bar shorter") is not an idea to compare: just make it.

## Set up

1. Find where the project ends (last item, region and marker). Options go after that, a bar or more apart, and
   nothing before it changes.
2. Write 3 to 5 options, each differing in one idea you can say in a line. When the song already has a version,
   copy it as option 0, "current".
3. Give each option the context it is heard in: the bar before and after a transition, the other parts under a
   fill. `copy_section` copies a section's items and automation, not its tempo: when the section's tempo or
   time signature differs from the one at the end of the song, add a tempo marker at the start of the area first.
4. Put each option under its own region, numbered and named for what a listener hears: `[MCP] 1 reverse swell`.
5. For sounds (kits, tones, presets), play the same notes or take through each one: give each option a temporary
   track at the end of the track list, or print it to audio on one. The song's instruments and FX stay as they are.
6. Make the options equally loud, on their items or temporary tracks, unless level is what is being chosen. A
   louder option sounds better for the wrong reason.

## Ask, then stop

Say which bar each option starts at and, in one line each, what a listener hears differently. Say which you would
pick only when they ask. Ask which one, or none, and what to change. Render with `/clip` only when they can't
listen in REAPER or ask for audio.

"None", or "2 but softer": write the next round from what they said, in place of this one. A mix of two ("2 and
5, with 5 quieter") is a pick too.

## After the pick

1. Put the pick into the song.
2. Remove the comparison. When the user wants no option kept after the song, delete the temporary tracks and
   any tempo marker you added, then `remove_time` from where the project used to end to the end of the last
   option, which takes items, regions and automation together. `remove_time` would delete a kept option too, so
   then delete only the other options' temporary tracks, items, regions and automation, and leave the tempo
   marker it needs. Check that nothing else is left past the old end.

When `list_tool_categories` returns `previewFeatures` with `influence-styles`, also follow "Keeping picks" in
`influence-styles.md`.
