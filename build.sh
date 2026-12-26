#!/usr/bin/env bash
# Construit dist/onglets-web.xpi, à installer dans Thunderbird.
set -euo pipefail
cd "$(dirname "$0")/extension"
mkdir -p ../dist
rm -f ../dist/onglets-web.xpi
zip -q -r ../dist/onglets-web.xpi .
echo "Créé : dist/onglets-web.xpi"
