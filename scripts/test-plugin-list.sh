#!/usr/bin/env bash
# Dry-runs the "Open or update the pull request" step of .github/workflows/plugin-list.yml against a
# scratch repo with a bare remote and a stub `gh`: nothing is pushed anywhere real.
# Usage: scripts/test-plugin-list.sh [workflow.yml]
# The step reads GH_TOKEN and HAS_PAT (true|false) from its env, like the workflow sets them.
set -uo pipefail
HERE=$(cd "$(dirname "$0")" && pwd)
WF=$(realpath "${1:-$HERE/../.github/workflows/plugin-list.yml}")
ROOT=$(mktemp -d)
trap 'rm -rf "$ROOT"' EXIT
FAILS=0
ok() { echo "  ok   $1"; }
bad() { echo "  FAIL $1"; FAILS=$((FAILS + 1)); }
check() { if eval "$2"; then ok "$1"; else bad "$1"; fi; }

# The step's script: the `run: |` block (10-space indent) under the step's name
awk '
  /^      - name: Open or update the pull request$/ { step = 1; next }
  step && /^        run: \|$/ { body = 1; next }
  body && (/^          / || /^$/) { sub(/^          /, ""); print; next }
  body { exit }
' "$WF" > "$ROOT/step.sh"
[ -s "$ROOT/step.sh" ] || { echo "HARNESS: step 'Open or update the pull request' not found in $WF"; exit 1; }

mkdir -p "$ROOT/bin"
cat > "$ROOT/bin/gh" <<'STUB'
#!/usr/bin/env bash
echo "gh $*" | tr "\n" " " >> "$GH_LOG"; echo >> "$GH_LOG"
case "$1 $2" in
  "pr list") [ -f "$GH_OPEN_PR" ] && cat "$GH_OPEN_PR"; exit 0 ;;
  "pr create") [ -n "${GH_CREATE_FAIL:-}" ] && { echo "GraphQL: not permitted to create pull requests" >&2; exit 1; }; echo "https://github.com/o/r/pull/1"; exit 0 ;;
esac
exit 0
STUB
chmod +x "$ROOT/bin/gh"
export GIT_CONFIG_GLOBAL="$ROOT/gitconfig" GIT_CONFIG_SYSTEM=/dev/null HOME="$ROOT"
: > "$GIT_CONFIG_GLOBAL"

# scenario <name>: a bare origin whose main holds docs/PLUGINS.md "v1", and a clone `w` on main
scenario() {
  S="$ROOT/$1"; mkdir -p "$S"
  git init -q --bare -b main "$S/origin.git"
  git clone -q "$S/origin.git" "$S/seed" 2>/dev/null
  ( cd "$S/seed" && git config user.name t && git config user.email t@t && mkdir -p docs && echo v1 > docs/PLUGINS.md \
    && git add . && git commit -qm init && git push -q origin HEAD:main )
  git clone -q "$S/origin.git" "$S/w"
  export GH_LOG="$S/gh.log" GH_OPEN_PR="$S/open_pr" GITHUB_STEP_SUMMARY="$S/summary.md" \
    GITHUB_SERVER_URL=https://github.com GITHUB_REPOSITORY=o/r GITHUB_RUN_ID=42 GH_TOKEN=x HAS_PAT=true
  : > "$GH_LOG"; : > "$GITHUB_STEP_SUMMARY"; rm -f "$GH_OPEN_PR"
  O="git --git-dir=$S/origin.git"
}
runstep() { ( cd "$S/w" && PATH="$ROOT/bin:$PATH" bash --noprofile --norc -eo pipefail "$ROOT/step.sh" ) > "$S/out.log" 2>&1; echo $? > "$S/exit"; }
creates() { grep -c '^gh pr create' "$GH_LOG" || true; }
BR=chore/plugin-list

echo "case 1: nothing changed"
scenario c1; runstep
check "exits 0" '[ "$(cat $S/exit)" = 0 ]'
check "no branch pushed" '! $O rev-parse -q --verify refs/heads/$BR >/dev/null'
check "no PR created" '[ "$(creates)" = 0 ]'
check "summary says up to date" 'grep -q "up to date" "$GITHUB_STEP_SUMMARY"'

echo "case 2: changed, no branch yet"
scenario c2; echo v2 > "$S/w/docs/PLUGINS.md"; MAIN=$($O rev-parse main); runstep
check "exits 0" '[ "$(cat $S/exit)" = 0 ]'
check "main untouched" '[ "$($O rev-parse main)" = "$MAIN" ]'
check "branch holds the new list" '[ "$($O show $BR:docs/PLUGINS.md)" = v2 ]'
check "branch is main plus one commit" '[ "$($O rev-parse $BR~1)" = "$MAIN" ]'
check "commit style" '$O log -1 --format=%s $BR | grep -q "^docs(plugins): "'
check "one PR created into main from the branch" '[ "$(creates)" = 1 ] && grep "^gh pr create" "$GH_LOG" | grep -q -- "--base main" && grep "^gh pr create" "$GH_LOG" | grep -q -- "--head $BR"'
check "no auto-merge" '! grep -qE -- "pr merge|--auto" "$GH_LOG"'
check "summary links the PR" 'grep -q "pull/1" "$GITHUB_STEP_SUMMARY"'

echo "case 3: changed, stale branch and open PR"
scenario c3
( cd "$S/seed" && git checkout -q -b $BR && echo old > docs/PLUGINS.md && git commit -qam stale && git push -q origin $BR && git checkout -q main \
  && echo v1b > docs/PLUGINS.md && git commit -qam "main moves" && git push -q origin HEAD:main )
git -C "$S/w" pull -q origin main; echo v2 > "$S/w/docs/PLUGINS.md"
echo https://github.com/o/r/pull/9 > "$GH_OPEN_PR"; MAIN=$($O rev-parse main); runstep
check "exits 0" '[ "$(cat $S/exit)" = 0 ]'
check "main untouched" '[ "$($O rev-parse main)" = "$MAIN" ]'
check "branch force-updated to main plus the new list" '[ "$($O show $BR:docs/PLUGINS.md)" = v2 ] && [ "$($O rev-parse $BR~1)" = "$MAIN" ]'
check "no second PR" '[ "$(creates)" = 0 ]'
check "summary names the open PR" 'grep -q "pull/9" "$GITHUB_STEP_SUMMARY"'
echo "case 4: same content again (re-run)"
B1=$($O rev-parse $BR); : > "$GITHUB_STEP_SUMMARY"
rm -rf "$S/w" && git clone -q "$S/origin.git" "$S/w" && echo v2 > "$S/w/docs/PLUGINS.md"; runstep
check "exits 0" '[ "$(cat $S/exit)" = 0 ]'
check "branch not rewritten" '[ "$($O rev-parse $BR)" = "$B1" ]'
check "no second PR" '[ "$(creates)" = 0 ]'

echo "case 5: branch already current, PR was closed"
rm -f "$GH_OPEN_PR"; : > "$GH_LOG"; B1=$($O rev-parse $BR)
rm -rf "$S/w" && git clone -q "$S/origin.git" "$S/w" && echo v2 > "$S/w/docs/PLUGINS.md"; runstep
check "exits 0" '[ "$(cat $S/exit)" = 0 ]'
check "branch not rewritten" '[ "$($O rev-parse $BR)" = "$B1" ]'
check "PR opened again" '[ "$(creates)" = 1 ]'

echo "case 6: no GH_PAT"
scenario c6; export HAS_PAT=false; echo v2 > "$S/w/docs/PLUGINS.md"; runstep
check "exits 0" '[ "$(cat $S/exit)" = 0 ]'
check "PR still opened" '[ "$(creates)" = 1 ]'
check "PR body says CI will not start" 'grep "^gh pr create" "$GH_LOG" | grep -q GH_PAT'
check "summary warns" 'grep -q GH_PAT "$GITHUB_STEP_SUMMARY"'

echo "case 7: PR creation refused (token may not open PRs)"
scenario c7; export GH_CREATE_FAIL=1; echo v2 > "$S/w/docs/PLUGINS.md"; runstep
check "run fails" '[ "$(cat $S/exit)" != 0 ]'
check "branch was still pushed" '[ "$($O show $BR:docs/PLUGINS.md)" = v2 ]'
check "summary says how to fix and links compare" 'grep -q "compare/main...$BR" "$GITHUB_STEP_SUMMARY" && grep -q "create and approve pull requests" "$GITHUB_STEP_SUMMARY"'
unset GH_CREATE_FAIL

echo
if [ "$FAILS" = 0 ]; then echo "HARNESS: pass"; else echo "HARNESS: $FAILS failing"; exit 1; fi
