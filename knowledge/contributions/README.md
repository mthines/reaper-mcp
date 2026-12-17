# Plugin contributions

Pull requests that share plugin knowledge with everyone land here. The **Contribute** button
in the bridge page's Plugins tab opens one for you, with the plugins you taught the mixer
(your `user::plugins::…` LoreKit records) as one Markdown file in this folder.

What happens next:

1. The **Plugin contributions** workflow checks the file and comments on the PR with its
   new and unchanged record counts, or the conflicts that need a maintainer's decision.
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

## Maintainer slash command

From a trusted clone, use `/migrating-plugin-pr 252` or
`/migrating-plugin-pr https://github.com/mthines/reaper-mcp/pull/252`.
Both forms default to validation only. The maintainer skill stays in this repository;
`install-skills` and clone skill synchronization exclude it.

The command downloads only contribution data through `gh`, pins it to the PR's head,
validates every file and compares the records with LoreKit. It leaves the PR untouched.
Review the content before publication, including personal data and unsupported claims.
Existing “Unverified” warnings remain: migrating a record does not test the plugin.

Add `--publish` explicitly to publish new records. Publication requires GitHub CLI
authentication and `LOREKIT_PUBLISH_TOKEN`, a private `lk_rw_` token of a write-capable
member of the `reaper-mcp` LoreKit organization. Configure the token securely in the
environment, never in a PR, command argument or chat message. The script equivalent is:

```bash
node scripts/migrate-plugin-pr.mjs 252
node scripts/migrate-plugin-pr.mjs https://github.com/mthines/reaper-mcp/pull/252
# Only after reviewing validation; replace VALIDATED_SHA with its exact head:
node scripts/migrate-plugin-pr.mjs 252 --publish --expected-head VALIDATED_SHA
```

Publication targets scope `project::reaper-mcp`, organization `reaper-mcp`, plugin keys
`plugins::<vendor>/<plugin>` and tag `layer::built-in`. The original body remains intact.
A credit section links to the PR author's GitHub profile, the PR and its first commit in
the contributor's fork. Structured metadata retains `origin_repo`, `origin_pr` and
`origin_commit` (the validated head), plus attributes `contribution.author`,
`contribution.author.url` and `contribution.original.commit`, for later attribution.

The shared publisher refuses differing existing records rather than replacing them.
It checks the whole batch for conflicts before writing, uses create-only writes,
paces publication, reconciles uncertain replies and reads each stored record back.
Rerunning skips exact verified records, so a partially completed batch can resume.
If the head changes, validate again and review the new revision before publishing.
A failed read-back stops the run; do not infer success from an interrupted command.

The slash command never comments on, labels, closes or merges the source PR. Those
actions are separate from migration. The label-driven Actions workflow above still
comments and closes after publication. Both paths use the shared publisher; the slash
command additionally resolves and verifies contributor attribution. The scheduled
**Plugin list** workflow refreshes the generated list without a manual docs edit.

A contribution PR may only add files here. The format (one or more records, each after a
`<!-- lorekit-record … -->` header with its `key` and `tags`) is defined and checked by
[`apps/bridge-ui/src/features/plugins/plugin-contributions.mjs`](../../apps/bridge-ui/src/features/plugins/plugin-contributions.mjs).
Keep personal details (names, file paths, client projects) out of records: they become
visible to every reaper-mcp user.
