#!/bin/zsh
# image de contrôle vue d'ailleurs : scripts/em_dbg.sh <sortie.jpg> <image> '<json {pos,look,fov}>'
export TMPDIR="$PWD/remotion-tmp/"
npx remotion still $(cat remotion-tmp/em_bundle.txt) EuromillionsShort $1 --frame=$2 --gl=angle --timeout=120000 --jpeg-quality=85 --image-format=jpeg --scale 0.5 --props="{\"noText\":true,\"dbg\":$3}" 2>&1 | grep -iE "error|exception" | head -5
