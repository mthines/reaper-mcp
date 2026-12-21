#!/usr/bin/env bash
# Sandboxed test of scripts/update.sh (the clone update) with a local bare remote and a stubbed
# install.sh. Covers: a clean tree, local changes that apply on top, local changes that conflict
# (the stash keeps them), and uncommitted changes off main (refused), main in another worktree (updated there). Needs only git and bash.
#
#   scripts/test-update-clone.sh        # every case
#   scripts/test-update-clone.sh 2      # one case: 1 applies, 2 conflicts, 3 refuses off main, 4 pull fails, 5 main in another worktree, 6 rebuild from a leftover worktree

set -euo pipefail

SRC="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/update.sh"
SANDBOX="$(cd "$(mktemp -d "${TMPDIR:-/tmp}/reaper-mcp-update-clone.XXXXXX")" && pwd -P)"
trap 'rm -rf "$SANDBOX"' EXIT
export GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_SYSTEM=/dev/null
export GIT_AUTHOR_NAME=t GIT_AUTHOR_EMAIL=t@t GIT_COMMITTER_NAME=t GIT_COMMITTER_EMAIL=t@t

ONLY="${1:-all}"
want() { [ "$ONLY" = all ] || [ "$ONLY" = "$1" ]; }
PASS=0; FAIL=0
check() { if [ "$2" -eq 0 ]; then echo "  ✓ $1"; PASS=$((PASS + 1)); else echo "  ✗ $1"; FAIL=$((FAIL + 1)); fi; }

git init -q --bare -b main "$SANDBOX/remote.git"
git clone -q "$SANDBOX/remote.git" "$SANDBOX/seed" 2>/dev/null
(
  cd "$SANDBOX/seed"
  mkdir scripts
  cp "$SRC" scripts/update.sh
  printf '#!/usr/bin/env bash\necho installed > "$(dirname "$0")/../installed.flag"\n' > scripts/install.sh
  printf 'one\ntwo\nthree\n' > a.txt
  printf 'x\n' > b.txt
  git add -A && git commit -qm init && git push -q origin main
)

# new_clone <name>: a fresh clone one commit behind a release that changes a.txt line 2
new_clone() {
  git clone -q "$SANDBOX/remote.git" "$SANDBOX/$1" 2>/dev/null
}
release() { # release: change line 2 of a.txt on the remote
  (
    cd "$SANDBOX/seed"
    git pull -q origin main
    printf 'one\nTWO-new-%s\nthree\n' "$RANDOM$RANDOM" > a.txt
    git commit -qam release && git push -q origin main
  )
}

want 1 && {
echo "==> 1. changes in another file apply on top of the update"
new_clone c1; release
( cd "$SANDBOX/c1" && printf 'mine\n' > b.txt )
set +e; ( cd "$SANDBOX/c1" && bash scripts/update.sh ) >"$SANDBOX/c1.log" 2>&1; CODE=$?; set -e
check "exits 0" "$([ "$CODE" -eq 0 ]; echo $?)"
check "the release arrived" "$(grep -q TWO-new "$SANDBOX/c1/a.txt"; echo $?)"
check "the local change is back" "$([ "$(cat "$SANDBOX/c1/b.txt")" = mine ]; echo $?)"
check "no stash left behind" "$([ -z "$(git -C "$SANDBOX/c1" stash list)" ]; echo $?)"
check "install ran" "$([ -f "$SANDBOX/c1/installed.flag" ]; echo $?)"

}
want 2 && {
echo "==> 2. changes that conflict stay in the stash, the update still installs"
new_clone c2
( cd "$SANDBOX/c2" && printf 'one\nmine\nthree\n' > a.txt )
( cd "$SANDBOX/seed" && printf 'one\nTWO-newer\nthree\n' > a.txt && git commit -qam release2 && git push -q origin main )
set +e; ( cd "$SANDBOX/c2" && bash scripts/update.sh ) >"$SANDBOX/c2.log" 2>&1; CODE=$?; set -e
check "exits 0" "$([ "$CODE" -eq 0 ]; echo $?)"
check "the tree is the clean new version (no conflict markers)" "$(grep -q TWO-newer "$SANDBOX/c2/a.txt" && ! grep -q '<<<<' "$SANDBOX/c2/a.txt"; echo $?)"
check "the work is kept in a stash" "$([ "$(git -C "$SANDBOX/c2" stash list | wc -l | tr -d ' ')" = 1 ]; echo $?)"
check "the output names the stash and how to apply it" "$(grep -q 'git stash apply' "$SANDBOX/c2.log"; echo $?)"
check "install ran" "$([ -f "$SANDBOX/c2/installed.flag" ]; echo $?)"

}
want 3 && {
echo "==> 3. uncommitted changes off main are refused and untouched"
new_clone c3; release
( cd "$SANDBOX/c3" && git switch -q -c feature && printf 'wip\n' > b.txt )
set +e; ( cd "$SANDBOX/c3" && bash scripts/update.sh ) >"$SANDBOX/c3.log" 2>&1; CODE=$?; set -e
check "exits non-zero" "$([ "$CODE" -ne 0 ]; echo $?)"
check "still on feature with the change" "$([ "$(git -C "$SANDBOX/c3" rev-parse --abbrev-ref HEAD)" = feature ] && [ "$(cat "$SANDBOX/c3/b.txt")" = wip ]; echo $?)"
}
want 4 && {
echo "==> 4. a pull that cannot fast-forward gives the changes back"
new_clone c4
( cd "$SANDBOX/c4" && printf 'local\n' > c.txt && git add c.txt && git commit -qm local && printf 'mine\n' > b.txt )
release
set +e; ( cd "$SANDBOX/c4" && bash scripts/update.sh ) >"$SANDBOX/c4.log" 2>&1; CODE=$?; set -e
check "exits non-zero" "$([ "$CODE" -ne 0 ]; echo $?)"
check "the uncommitted change is back" "$([ "$(cat "$SANDBOX/c4/b.txt")" = mine ]; echo $?)"
check "no stash left behind" "$([ -z "$(git -C "$SANDBOX/c4" stash list)" ]; echo $?)"
check "install did not run" "$([ ! -f "$SANDBOX/c4/installed.flag" ]; echo $?)"
}

want 5 && {
echo "==> 5. run from a feature worktree while main is checked out in another one: main is updated there"
new_clone c5; release
git -C "$SANDBOX/c5" worktree add -q -b feature "$SANDBOX/c5-feature"
( cd "$SANDBOX/c5-feature" && printf 'wip\n' > b.txt )
set +e; ( cd "$SANDBOX/c5-feature" && bash scripts/update.sh ) >"$SANDBOX/c5.log" 2>&1; CODE=$?; set -e
check "exits 0" "$([ "$CODE" -eq 0 ]; echo $?)"
check "main's worktree got the release" "$(grep -q TWO-new "$SANDBOX/c5/a.txt"; echo $?)"
check "install ran from main's worktree" "$([ -f "$SANDBOX/c5/installed.flag" ]; echo $?)"
check "the feature worktree keeps its branch and uncommitted change" "$([ "$(git -C "$SANDBOX/c5-feature" rev-parse --abbrev-ref HEAD)" = feature ] && [ "$(cat "$SANDBOX/c5-feature/b.txt")" = wip ]; echo $?)"
}

want 6 && {
echo "==> 6. rebuild from a clean, merged leftover worktree builds from main; a dirty one builds in place"
new_clone c6
git -C "$SANDBOX/c6" worktree add -q -b leftover "$SANDBOX/c6-leftover"
git -C "$SANDBOX/c6" worktree add -q -b wip "$SANDBOX/c6-wip"
mkdir -p "$SANDBOX/bin"
printf '#!/usr/bin/env bash\nexit 0\n' > "$SANDBOX/bin/pnpm"
printf '#!/usr/bin/env bash\necho built > "$PWD/installed.flag"\n' > "$SANDBOX/bin/node"
chmod +x "$SANDBOX/bin/pnpm" "$SANDBOX/bin/node"
set +e; ( cd "$SANDBOX/c6-leftover" && PATH="$SANDBOX/bin:$PATH" bash scripts/update.sh --rebuild ) >"$SANDBOX/c6.log" 2>&1; CODE=$?; set -e
check "exits 0" "$([ "$CODE" -eq 0 ]; echo $?)"
check "built and installed from main's worktree" "$([ -f "$SANDBOX/c6/installed.flag" ]; echo $?)"
check "the leftover worktree was not built" "$([ ! -f "$SANDBOX/c6-leftover/installed.flag" ]; echo $?)"
( cd "$SANDBOX/c6-wip" && printf 'wip\n' > b.txt )
set +e; ( cd "$SANDBOX/c6-wip" && PATH="$SANDBOX/bin:$PATH" bash scripts/update.sh --rebuild ) >"$SANDBOX/c6b.log" 2>&1; CODE=$?; set -e
check "a worktree with uncommitted work builds in place" "$([ "$CODE" -eq 0 ] && [ -f "$SANDBOX/c6-wip/installed.flag" ]; echo $?)"
}

echo
if [ "$FAIL" -eq 0 ]; then echo "clone update test: $PASS checks passed"; else
  echo "clone update test: $FAIL failed, $PASS passed"
  for f in c1 c2 c3 c4 c5 c6 c6b; do echo "--- $f.log"; cat "$SANDBOX/$f.log" 2>/dev/null; done; exit 1
fi
