#!/usr/bin/env bash
# Construit dist/bouton-barre.xpi, à installer dans Thunderbird.
set -euo pipefail
cd "$(dirname "$0")/extension"
mkdir -p ../dist
rm -f ../dist/bouton-barre.xpi
zip -q -r ../dist/bouton-barre.xpi .
echo "Créé : dist/bouton-barre.xpi"
