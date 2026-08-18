#!/bin/bash
set -euo pipefail

SERVE_DIR="${SERVE_DIR:-/home/container}"

if ! cd "$SERVE_DIR"; then
  echo "error: cannot change directory to $SERVE_DIR" >&2
  exit 1
fi

exec python3 -m http.server 8000
