#!/bin/sh
# Shrinks JPEG photos in src/content to web size: longest side 2400px, quality 75.
# Originals are copied to media-src/ first (gitignored). Photos already shrunk (original in media-src/)
# or already small are skipped, so it's safe to re-run after adding new ones. macOS only (uses sips).
set -e
cd "$(dirname "$0")/.."
find src/content -type f \( -iname '*.jpg' -o -iname '*.jpeg' \) | while read -r f; do
  orig="media-src/${f#src/content/}"
  [ -e "$orig" ] && continue # already shrunk once; never recompress
  long=$(sips -g pixelWidth -g pixelHeight "$f" | awk '/pixel/{ if ($2 > m) m = $2 } END { print m }')
  bytes=$(stat -f%z "$f")
  if [ "$long" -le 2400 ] && [ "$bytes" -le 1000000 ]; then continue; fi
  mkdir -p "$(dirname "$orig")"
  cp "$f" "$orig"
  sips -Z 2400 -s formatOptions 75 "$f" >/dev/null
  echo "shrunk $f: $((bytes / 1024))KB -> $(( $(stat -f%z "$f") / 1024 ))KB"
done
