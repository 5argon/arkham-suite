#!/bin/bash
# usage: one.sh <work dir> <video file name, e.g. 01-GpVg5jab0ss>
# Reads <work>/matches.json, windows.json, pool.json, ref/; writes <work>/ext/<name>/ and its report.
HERE="$(cd "$(dirname "$0")" && pwd)"
REPO="$(cd "$HERE/../../.." && pwd)"
W="$1"; n="$2"
PY="$HERE/.venv/bin/python"
xp=$(jq -r --arg n "$n" '.[$n].xp' "$W/matches.json")
mkdir -p "$W/ext"
"$PY" -I "$HERE/extract.py" "$n" "$W/windows.json" "$W/pool.json" "$W/ref" "$W/ext" > "$W/ext/$n.extract.log" 2>&1
"$PY" -I "$HERE/assemble.py" "$W/ext/$n/frames.json" "$W/matches.json" "$REPO/starter/src/lib/data/cards.json" "$REPO/starter/src/lib/data/taboos.json" "$xp" > "$W/ext/$n.report.txt" 2>&1
echo "done $n"
