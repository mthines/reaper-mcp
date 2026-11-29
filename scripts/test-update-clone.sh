#!/usr/bin/env bash
# Sandboxed test of scripts/update.sh (the clone update) with a local bare remote and a stubbed
# install.sh. Covers: a clean tree, local changes that apply on top, local changes that conflict
# (the stash keeps them), and uncommitted changes off main (refused). Needs only git and bash.
#
#   scripts/test-update-clone.sh        # every case
#   scripts/test-update-clone.sh 2      # one case: 1 applies, 2 conflicts, 3 refuses off main, 4 pull fails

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

echo
if [ "$FAIL" -eq 0 ]; then echo "clone update test: $PASS checks passed"; else
  echo "clone update test: $FAIL failed, $PASS passed"
  for f in c1 c2 c3 c4; do echo "--- $f.log"; cat "$SANDBOX/$f.log" 2>/dev/null; done; exit 1
fi
