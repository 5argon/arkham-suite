#!/bin/bash
# usage: run_all.sh <work dir>   (three videos at a time)
HERE="$(cd "$(dirname "$0")" && pwd)"
jq -r 'keys[]' "$1/windows.json" | xargs -P 3 -n 1 bash "$HERE/one.sh" "$1"
echo ALL DONE
