# Influence styles (preview)

**Use this file only when `list_tool_categories` returns `previewFeatures` containing `influence-styles`.**
Without it, none of what follows exists: don't mention or offer it, and follow `influences.md` alone.

It adds to `influences.md`: your own style built on other influences, contributing yours, and using an
influence when mixing or mastering.

## Your own style

A style is an influence whose profile borrows from others. Its id is `<style-slug>/<instrument>`
(`my-style/drums`), one record per instrument, in the same profile format with one more section:

```markdown
## Built on

| From | Takes |
|------|-------|
| progressive-metal/drums | `fills.*` |
| metalcore/drums | `kick.riff`, `rhythm.cross_bars` |
```

`Takes` lists checklist ids; `fills.*` is every id starting `fills.`, and `*` alone is everything left.
The style's own **Characteristics** rows are only what it says itself. Its "Identifies them most" may
name borrowed traits.

**Resolving it**, for each id of the instrument's checklist, take the first that applies:

1. The style's own row.
2. The first `Built on` line whose `Takes` matches the id **and whose source has a row for it**: that row.
   Never average two sources.
3. Nothing. Write that aspect as you would without an influence.

A composition record (`influences-composition.md`) keeps most habits outside rows with ids. A `composition`
style borrows those by name in `Takes`: a heading (`Signature moves`, `What they avoid`) or a row of "How
they write songs" (`Form`, `Harmony`, `Riffs and motifs`). The same order applies: the style's own, then
the first source that has it.

A source that is itself built on others is resolved first, the same way. Never visit a record twice: on
a cycle, skip the repeat and say so. A source with no record in either layer: say which one, and go on
without it. Borrowed rows are read at the time of writing, so an improved source changes the style.

Then write the part as "Using an influence" in `influences.md` describes, with the resolved rows. A style
is not an artist you know: there, "your own knowledge of them" means the sources, for what is borrowed from
each.
Pattern records come from the style first, then from the sources for the traits they supply. Say which
traits came from which source.

**Saving one** (`/add-influence <style name> <instrument>`, "built on ..."): write only the `Built on`
table and the rows the user states about themselves (evidence **user**). Don't copy borrowed rows in.
No web research for a user's own style.

**As the default.** When the user wants their style used without naming it, save it as a user
preference (`memory-protocol.md`, "User preferences"): "Write parts in my-style unless I name another
influence". It then applies to every part you write, until they name another or ask for none. The preference is their
standing request, so it counts as naming the style even when a request names no influence.

**Refining it by ear** ("help me find my style", or `refine`): follow `influence-refine.md`. A new style needs
only its name and which influences to start from, if any. The choices and example patterns go in the style's
own records, never in a source it is built on.

## Keeping picks

While the user chooses between options (`compare-options.md`), their picks describe their style. After the
first pick, offer once to keep them: "Want me to keep your choices as your own style, and write that way next
time?" Don't offer when the project already names a style (save to it), after they declined, or without
`memory.*` tools.

On yes, ask for a style name (not the song's title) and, when you have been writing with an influence, whether
the style builds on it (then write the `Built on` table). From then on, save each pick and say in one line what
you saved:

- The trait, in their words, as a row with evidence **user** in `user::influences::<style>/<instrument>`. A
  transition or arrangement habit goes under `## Signature moves` in `<style>/composition`; a kit, tone or
  preset goes under `## Sound`.
- For drums, bass and guitar, also a short new example of the trait in the pattern record (`origin::original`),
  checked with its grid converter.
- Options they didn't pick are not saved, except as something to avoid when they say so.

**Nothing about the song goes into a record**: no title, chords, riff, lyrics or structure. When a pick only
makes sense against their own riff (a kick locked to their guitar), save the words and no pattern.

**Name the style in the project:** add the line `Style: <style-slug>` to the project notes
(`get_project_settings`, then `set_project_settings` with the old notes plus that line, because `notes`
replaces them). In a project whose notes name a style, that counts as the request naming it: read its records
before writing. A style the request names wins.

## The user's own playing

Patterns from the user's own playing or songs, which they say are theirs to share, are tagged
`origin::mine` instead of `origin::transcribed`, and may be published. Ask when it isn't clear whose
material it is. A cover, a transcription or a sample of someone else is `origin::transcribed`.

## Contribute

Anyone can propose an influence as a built-in one. Share the profile and its `origin::original` or
`origin::mine` pattern records; **never an `origin::transcribed` record**. A style can only be shared
when every source it is built on is built-in or in the same contribution. The bridge page's Influences view
has a Contribute button on the user's own ones that builds the file below; without the page, do it by hand.

1. **Ask for a style name** when the record is named after a band or a player. The shared id and title use
   the style (`metalcore/drums`, `# Metalcore drums`), with `Inspired by bands like …` under the title. Take
   band names, player names, song titles and the user's quoted words out of the rest of the text.
2. Write one Markdown file, a header and the record's text for each:

   ```markdown
   <!-- lorekit-record
   key: influences::metalcore/drums/fills
   tags: ["influence","influence::metalcore/drums","origin::original"]
   -->
   ## Tom run · 2 beats, verse to chorus
   ...
   ```

   The key drops `user::`, the tags drop `layer::user`, and the text is unchanged.
3. Show it to the user, then give them
   `https://github.com/mthines/reaper-mcp/new/main?filename=knowledge/contributions/<date>-<slug>.md`
   to paste it into. GitHub forks and opens the pull request.

The pull request's automated check fails on an influence while the preview is on by override only ("key must
look like plugins::..."); tell the user that is expected. The maintainer reviews it and publishes it by hand
from a clone with
`REAPER_MCP_FLAGS='{"influence-styles":"on"}' node scripts/publish-plugin-contributions.mjs <file>`
(`--publish` with their publish token).

## Publish (maintainer)

`/mix-memory publish` also takes an influence: the same steps and the same publish token as for a plugin
record, writing `influences::…` with tags `influence`, `influence::<id>`, `layer::built-in` and the
record's origin. Refuse an `origin::transcribed` record, and one whose id or title names a band or a player: ask for a style name.

## Mixing and mastering

Only when the request names an influence ("mix it like metalcore", "master it in my style").

1. Read the profile (yours, then built-in) of the instrument the request names; when it names none, of
   each instrument in the session that has one (`<name>/drums`, `bass`, `guitar`, `piano`, `synth`). Take
   each `## Sound` section for its own instrument; on the mix bus, combine them and say where they
   disagree. A style without one uses the `## Sound` of its `Built on` sources, the first that has one.
2. Use it as the direction for tone, space and dynamics. Measure as usual: the meters and the loudness
   target still decide levels, and a description never outranks what you measure.
3. No Sound section anywhere: say so in one line and mix as usual. Never infer a sound from the playing
   traits.
4. Say which choices came from the influence.
