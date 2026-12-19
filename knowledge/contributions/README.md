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

A key that is not in the built-in layer yet is created. A key that is, is merged by
`scripts/plugin-record-merge.mjs`, with no AI involved:

- Tags are unioned, and the PR author is added as `contributor::<github-login>`. The
  single-valued tags (`category`, `vendor`, `preference`, `style`) conflict when they differ.
- A section both records have is unioned line by line when it is a bullet list or a table
  (a table row with the same first cell but other text is a conflict). Prose is kept when
  one text contains the other, and two different texts are a conflict.
- Sections only the contribution has are appended, and the credit is added to the record's
  provenance section, so several contributors can sit on one record.

The merged record is written with `expected_version` set to the version just read, so a
concurrent edit makes the write fail instead of being overwritten. Such a key is reported as
`stale` and left alone. A record that already holds everything the contribution brings is
skipped, which makes a rerun safe.

**Conflicts do not stop the batch.** The conflicting record is not written. Every other record
is, and the run writes `conflicts.json` next to the downloaded files (its path is in the result)
with each conflict's `key`, `field`, the stored text and version, and the incoming text. The
command then exits with status 3: done, with conflicts or stale records pending. An agent (or
you) decides each one in a `resolutions.json`:

```json
{ "resolutions": [{ "key": "plugins::fabfilter/pro-q-4", "field": "section:What it does",
  "decision": "merged", "text": "The merged text.", "reason": "Both descriptions are true." }] }
```

`decision` is `keep_existing`, `take_incoming` or `merged` (which needs `text`; for a
`tag:<name>` conflict the text is the tag to keep). Every conflict of a record needs a
decision, and a decision needs a reason. Then:

```bash
node scripts/apply-plugin-resolutions.mjs conflicts.json resolutions.json            # checks only
node scripts/apply-plugin-resolutions.mjs conflicts.json resolutions.json --publish
```

This validates every decision, refuses a record whose stored version moved since
`conflicts.json` was made, writes with the recorded `expected_version`, adds the reasons to the
provenance section and reads each record back. The agent only decides; the script writes.

Publication reads the built-in layer once, writes, and verifies with one more read, waiting
only when LoreKit answers 429. A reply that does not arrive is reconciled by reading the
record before any bounded retry. If the head changes, validate again and review the new
revision before publishing. A failed read-back stops the run; do not infer success from an
interrupted command.

The label-driven workflow uses the same publisher: it writes what merges cleanly, but it keeps
no `conflicts.json`, so a PR with conflicts ends as a failed run after publishing the rest. Resolve
those with `/migrating-plugin-pr`.

### Backfilling contributor tags

Records published before the `contributor::<login>` tag existed carry the credit only in their
provenance section. `scripts/backfill-plugin-contributors.mjs` reads each record's "Contributed
by [@login](…)" lines and adds one `contributor::<login>` tag per login, so the bridge page can
name contributors from a single list call. It guesses nothing: a record with no such line is left
alone, and the value, other tags, attributes and origin fields are written back unchanged.

```bash
node scripts/backfill-plugin-contributors.mjs             # dry run: counts only, no token needed
LOREKIT_PUBLISH_TOKEN=lk_rw_… node scripts/backfill-plugin-contributors.mjs --publish
```

Writes use the version just read as `expected_version`, so a record edited meanwhile is reported
as stale and skipped, and a rerun writes nothing for records already tagged.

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
