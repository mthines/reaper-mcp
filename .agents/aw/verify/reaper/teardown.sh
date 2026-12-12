#!/bin/sh
# Stops and deletes the instance "aw-verify", whatever state a run left it in. Safe when nothing was started.
# Asks REAPER to quit first; a scratch project is dirty by design, so REAPER would wait on a save dialog: after a few
# seconds the instance's own process (matched by its private app path, never the person's REAPER) is ended.
M=dist/apps/reaper-mcp-server/main.js
NAME=aw-verify
# The same folder the server and probe.mjs use.
ROOT="${REAPER_MCP_INSTANCES_DIR:-$HOME/.reaper-mcp/instances}"
APP="$ROOT/$NAME/REAPER.app/Contents/MacOS/REAPER"
[ -d "$ROOT/$NAME" ] || exit 0
# Anchored: only a process whose command line starts with the private app path, never one that merely carries it in an argument.
ESC=$(printf '%s' "$APP" | sed 's/[.[\*^$()+?{|]/\\&/g')
PAT="^$ESC( |\$)"

# `instance stop` waits for REAPER to exit and a dirty project keeps it open on a save dialog, so it gets a few seconds.
{ node "$M" instance stop "$NAME" >/dev/null 2>&1 & } 2>/dev/null
STOP=$!
i=0
while kill -0 "$STOP" 2>/dev/null && [ "$i" -lt 5 ]; do sleep 1; i=$((i + 1)); done
{ kill "$STOP" 2>/dev/null; wait "$STOP"; } 2>/dev/null || true
i=0
while pgrep -f "$PAT" >/dev/null 2>&1 && [ "$i" -lt 3 ]; do sleep 1; i=$((i + 1)); done
if pgrep -f "$PAT" >/dev/null 2>&1; then
  pkill -TERM -f "$PAT" 2>/dev/null || true
  sleep 2
  pkill -KILL -f "$PAT" 2>/dev/null || true
  sleep 1
fi
# `instance remove` refuses while the bridge heartbeat is fresh, which it still is for a few seconds after the process ended.
i=0
while [ "$i" -lt 10 ]; do
  node "$M" instance remove "$NAME" >/dev/null 2>&1 && { echo "removed $NAME"; exit 0; }
  sleep 1
  i=$((i + 1))
done
node "$M" instance remove "$NAME"
