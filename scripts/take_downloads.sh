#!/usr/bin/env bash
# Copy the newest "Generated Image ..." downloads into images/sNN.jpg, oldest first.
# Download shots in shot order, then run with the same shot numbers:
#   scripts/take_downloads.sh ~/Downloads examples/chamadevi/images 19 20 21
# Check the result with a contact sheet before rendering: the file names are download times, not shots.
# Works with macOS bash 3.2.
set -euo pipefail
src="$1"; dst="$2"; shift 2; n=$#
mkdir -p "$dst"
list=$(mktemp)
ls -t "$src"/Generated*.jpg | head -n "$n" > "$list"
rev=$(mktemp); (tail -r "$list" 2>/dev/null || tac "$list") > "$rev"
i=1
for s in "$@"; do
  f=$(sed -n "${i}p" "$rev"); name=$(printf 's%02d.jpg' "$s")
  cp "$f" "$dst/$name"; echo "$s <- $(basename "$f")"; i=$((i+1))
done
