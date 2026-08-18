#!/bin/bash
set -euo pipefail

SERVE_DIR="${SERVE_DIR:-/home/container}"

if [ ! -d "$SERVE_DIR" ]; then
  echo "error: serve directory $SERVE_DIR does not exist" >&2
  exit 1
fi

if ! command -v npx >/dev/null 2>&1; then
  echo "error: npx is not installed or not on PATH" >&2
  exit 1
fi

exec npx http-server -p 8000 "$SERVE_DIR" --gzip
