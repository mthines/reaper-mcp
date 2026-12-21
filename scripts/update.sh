#!/usr/bin/env bash
# Update a reaper-mcp clone and reinstall it:
#
#   ./scripts/update.sh            # latest version: fast-forward from the remote, then install.sh
#   ./scripts/update.sh --rebuild  # developers: build this working tree as it is and install it into REAPER
#
# The default carries uncommitted changes on main across the update (stash, pull, stash apply).
# When they conflict with the new version the update still installs, your changes stay in the
# stash (named below) and nothing is lost. It refuses (and changes nothing) when there are
# uncommitted changes off main (when main is in another worktree the update runs there), or the branch has diverged, so local work is never overwritten. --rebuild never touches git. The bridge
# status page runs this for its "Update" and "Rebuild & reload" buttons; the bridge restarts
# itself once a new script is installed.

set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$REPO_ROOT"

fail() { printf '✗ %s\n' "$*" >&2; exit 1; }

if [ "${1:-}" = "--rebuild" ]; then
  # A rebuild builds this working tree as it is, which is what a developer wants on a branch with
  # work in it. A tree with nothing of its own (clean, every commit already in origin/main) is a
  # leftover: when main is checked out in another worktree, build and install from there instead,
  # so the install never stays pointed at a stale checkout.
  if command -v git >/dev/null 2>&1; then
    rb_branch="$(git rev-parse --abbrev-ref HEAD 2>/dev/null || true)"
    if [ -n "$rb_branch" ] && [ "$rb_branch" != "main" ] \
      && [ -z "$(git status --porcelain --untracked-files=no)" ] \
      && git rev-parse --verify --quiet refs/remotes/origin/main >/dev/null \
      && [ -z "$(git rev-list -1 HEAD --not refs/remotes/origin/main)" ]; then
      rb_main="$(git worktree list --porcelain | awk '
        /^worktree / { path = substr($0, 10) }
        $0 == "branch refs/heads/main" { print path; exit }')"
      if [ -n "$rb_main" ] && [ -d "$rb_main" ] && [ "$rb_main" != "$REPO_ROOT" ]; then
        printf '==> %s has no work of its own; building from main in %s instead\n' "$rb_branch" "$rb_main"
        REPO_ROOT="$rb_main"
        cd "$REPO_ROOT"
      fi
    fi
  fi
  command -v node >/dev/null 2>&1 || fail "Node.js is not on PATH. Run reaper-mcp setup from a terminal once, then try again."
  if command -v pnpm >/dev/null 2>&1; then PNPM=(pnpm); else PNPM=(corepack pnpm); fi
  printf '==> Installing dependencies\n'
  "${PNPM[@]}" install --frozen-lockfile --prefer-offline
  # --skip-nx-cache: the cache misses edits to asset folders (reaper/, knowledge/), which are what you change here
  printf '==> Building %s\n' "$(git rev-parse --abbrev-ref HEAD 2>/dev/null || echo 'working tree')"
  "${PNPM[@]}" nx build reaper-mcp-server --skip-nx-cache
  printf '==> Installing into REAPER\n'
  node dist/apps/reaper-mcp-server/main.js setup
  printf '✓ Rebuilt from your working tree\n'
  exit 0
fi

command -v git >/dev/null 2>&1 || fail "git is not installed."
branch="$(git rev-parse --abbrev-ref HEAD)"

# Releases are cut from main, so an update follows main. On another branch a pull would only
# fast-forward that branch and report "up to date" while the release never arrives. When main is
# checked out in another worktree (git won't check it out twice), the update runs there instead:
# this branch, its worktree and its uncommitted changes are never touched.
if [ "$branch" != "main" ]; then
  main_tree="$(git worktree list --porcelain | awk '
    /^worktree / { path = substr($0, 10) }
    $0 == "branch refs/heads/main" { print path; exit }')"
  if [ -n "$main_tree" ] && [ -d "$main_tree" ] && [ "$main_tree" != "$REPO_ROOT" ]; then
    printf '==> main is checked out in %s, updating and installing from there (%s is left as it is, but the install now points at main)\n' "$main_tree" "$branch"
    REPO_ROOT="$main_tree"
    cd "$REPO_ROOT"
    branch=main
  fi
fi

dirty=0
[ -z "$(git status --porcelain --untracked-files=no)" ] || dirty=1

# Uncommitted changes on a feature branch belong to that branch; carrying them onto main would
# mix the two, so that case stays a refusal.
if [ "$dirty" = 1 ] && [ "$branch" != "main" ]; then
  fail "Your clone has uncommitted changes on $branch, so it wasn't updated. Commit or discard them in $REPO_ROOT, then try again."
fi

if [ "$branch" != "main" ]; then
  printf '==> Switching from %s to main (your branch and its commits are left as they are)\n' "$branch"
  git fetch origin main --tags --quiet || fail "Couldn't reach the remote. Update it by hand in $REPO_ROOT."
  git switch main --quiet 2>/dev/null ||
    fail "Couldn't switch to main. Switch to it in $REPO_ROOT, then try again."
fi

# Tag the stash so it is found again even if another one lands on the stack meanwhile.
stash_tag="reaper-mcp-update-$(date +%s)-$$"
stash_sha=""
if [ "$dirty" = 1 ]; then
  printf '==> Setting your uncommitted changes aside\n'
  git stash push --quiet -m "$stash_tag" || fail "Couldn't stash your changes, so nothing was updated."
  stash_sha="$(git stash list --format='%H %gs' | awk -v t="$stash_tag" 'index($0, t) { print $1; exit }')"
  [ -n "$stash_sha" ] || fail "Stashed your changes but couldn't find the stash again. Look in 'git stash list' for $stash_tag."
fi

drop_stash() {
  local ref
  ref="$(git stash list --format='%gd %gs' | awk -v t="$stash_tag" 'index($0, t) { print $1; exit }')"
  [ -z "$ref" ] || git stash drop --quiet "$ref" >/dev/null
}

before="$(git rev-parse --short HEAD)"
printf '==> Downloading the latest version\n'
if ! git pull --ff-only --quiet; then
  if [ -n "$stash_sha" ]; then
    git stash apply --quiet "$stash_sha" && drop_stash
  fi
  fail "Couldn't fast-forward main (offline, or the branch has diverged). Your changes are back as they were. Update it by hand in $REPO_ROOT."
fi
after="$(git rev-parse --short HEAD)"
[ "$before" = "$after" ] && printf '    Already on the latest commit (%s)\n' "$after" || printf '    %s → %s\n' "$before" "$after"

if [ -n "$stash_sha" ]; then
  printf '==> Putting your changes back\n'
  if git stash apply --quiet "$stash_sha" >/dev/null 2>&1; then
    drop_stash
    printf '    Your changes are applied on top of the new version\n'
  else
    # Conflicts: never install a tree with conflict markers. Go back to the clean new version and
    # leave the work in the stash, which is still there to apply and resolve by hand.
    git reset --hard --quiet HEAD
    printf '! Your changes conflict with the new version, so they were left out of it.\n' >&2
    printf '  They are safe in the stash %s. Apply them when you are ready:\n' "$stash_tag" >&2
    printf '    cd %s && git stash apply %s\n' "$REPO_ROOT" "$stash_sha" >&2
  fi
fi

bash "$REPO_ROOT/scripts/install.sh"
