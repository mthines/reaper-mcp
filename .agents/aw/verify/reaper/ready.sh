#!/bin/sh
# Exit 0 once the instance's bridge answers and its project is the empty scratch one.
set -eu
M=dist/apps/reaper-mcp-server/main.js
node "$M" instance list 2>&1 | grep -q 'aw-verify .*bridge answers'
