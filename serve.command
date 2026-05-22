#!/usr/bin/env bash
# CCA-F Study Guide — Local Server
# Double-click this file in Finder to launch the study guide over localhost.
# Requires Python 3 (pre-installed on macOS 12+).

cd "$(dirname "$0")"
PORT=8080
URL="http://localhost:${PORT}/CCA-F_Study_Guide.html"

echo ""
echo "  ╔══════════════════════════════════════════╗"
echo "  ║       CCA-F Study Guide — Server         ║"
echo "  ╚══════════════════════════════════════════╝"
echo ""
echo "  Serving at: $URL"
echo "  Press Ctrl+C to stop."
echo ""

# Open browser after a short delay so the server is ready
(sleep 1 && open "$URL") &

python3 -m http.server $PORT
