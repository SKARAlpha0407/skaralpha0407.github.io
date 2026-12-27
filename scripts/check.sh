#!/bin/bash
# Type check plus lint for the given paths. One run at a time.
cd "$(dirname "$0")/.." || exit 1
mkdir -p .shots
for _ in $(seq 1 300); do mkdir .shots/.checklock 2>/dev/null && break; find .shots/.checklock -maxdepth 0 -mmin +3 -exec rmdir {} \; 2>/dev/null; sleep 1; done
trap 'rmdir .shots/.checklock 2>/dev/null' EXIT
npx tsc --noEmit | { if [ $# -gt 0 ]; then grep -E "$(printf '%s|' "$@" | sed 's/|$//')" || echo "types: clean for your paths"; else cat; fi; }
npx eslint "${@:-.}" && echo "lint: clean"
