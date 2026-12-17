# Plugin contributions

Pull requests that share plugin knowledge with everyone land here. The **Contribute** button
in the bridge page's Plugins tab opens one for you, with the plugins you taught the mixer
(your `user::plugins::…` LoreKit records) as one Markdown file in this folder.

What happens next:

1. The **Plugin contributions** workflow checks the file and comments on the PR with what
   would be published, either a new record or one that replaces a built-in record.
2. The maintainer reviews it and adds the `publish-to-lorekit` label.
3. The workflow writes the records into LoreKit's built-in layer (the `reaper-mcp` org) and
   closes the PR. The records live in LoreKit, so nothing is merged into this folder.
4. The **Plugin list** workflow then adds the plugins to the
   [built-in plugin list](../../docs/PLUGINS.md) (`docs/PLUGINS.md`, rebuilt from the built-in
   layer by `node scripts/plugin-list.mjs`). It also runs daily, which picks up records published
   straight from the bridge page.

If the records don't fit in GitHub's URL, the file opens with a paste prompt instead: your
records are on the clipboard, so paste over the prompt (⌘A, ⌘V) and propose the file.

**Maintainers** can validate a PR manually from Actions → **Plugin contributions** →
**Run workflow** by entering its number in `pr_number`
(`gh workflow run plugin-contributions.yml -f pr_number=252`). This always validates without
publishing, even if `dry_run` is unchecked. The validator runs from `main` and downloads only
the PR's contribution data at its current head commit. The result names that commit in the
run summary and PR comment. It does not close the PR or add `publish-to-lorekit`.

To process files committed straight to `main`, leave `pr_number` blank. Manual runs default
to `dry_run`, which checks every contribution file without writing to LoreKit. Explicitly
uncheck `dry_run` to publish them and delete the files in one commit, so git history keeps
the originals. One invalid file stops the run before any write; a failed write keeps the
files, so you can run it again.

A contribution PR may only add files here. The format (one or more records, each after a
`<!-- lorekit-record … -->` header with its `key` and `tags`) is defined and checked by
[`apps/bridge-ui/src/features/plugins/plugin-contributions.mjs`](../../apps/bridge-ui/src/features/plugins/plugin-contributions.mjs).
Keep personal details (names, file paths, client projects) out of records: they become
visible to every reaper-mcp user.
