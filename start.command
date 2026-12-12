#!/bin/bash
# Double-click to start the presentation on http://localhost:4173
cd "$(dirname "$0")"
( sleep 1; open "http://localhost:4173" ) &
python3 -m http.server 4173
