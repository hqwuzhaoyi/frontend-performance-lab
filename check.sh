#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")"
node --check course.js
node --check app.js
for file in index.html style.css classroom.css course.js app.js .nojekyll; do test -e "$file"; done
printf 'Static course files and JavaScript syntax: OK\n'
