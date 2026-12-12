#!/bin/sh
# Starts the witness's own second REAPER (reaper-mcp instance "aw-verify") on an empty scratch project, from this
# checkout's build, so the Lua bridge under test is the checkout's. Never touches the person's REAPER or project:
# the instance has its own resource folder and the project is a file written under $AW_VERIFY_OUT.
set -eu
M=dist/apps/reaper-mcp-server/main.js
NAME=aw-verify
[ -n "${AW_VERIFY_OUT:-}" ] || { echo "AW_VERIFY_OUT is not set: run this through custom-verify.mjs" >&2; exit 2; }

# A leftover from a run that died: the instance this witness owns, nothing else.
sh "$(dirname "$0")/teardown.sh" >/dev/null 2>&1 || true

# Not a new project from REAPER's default template (the person's template can hold a whole session), a file with nothing in it.
mkdir -p "$AW_VERIFY_OUT"
SCRATCH="$AW_VERIFY_OUT/scratch.rpp"
printf '<REAPER_PROJECT 0.1 "7.0" 1700000000\n  RIPPLE 0\n  TEMPO 120 4 4\n>\n' > "$SCRATCH"

node "$M" instance create "$NAME"
node "$M" instance start "$NAME" "$SCRATCH"
