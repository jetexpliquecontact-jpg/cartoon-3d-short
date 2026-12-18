#!/bin/zsh
# images de contrôle : scripts/coree_stills.sh <dossier> <image1> <image2> … (paquet : scripts/em_bundle.sh)
export TMPDIR="$PWD/remotion-tmp/"; d=$1; shift; mkdir -p $d
for f in $@; do npx remotion still $(cat remotion-tmp/em_bundle.txt) EuromillionsShort $d/f_$(printf %04d $f).jpg --frame=$f --gl=angle --timeout=120000 --jpeg-quality=85 --image-format=jpeg --scale ${SCALE:-0.5} 2>&1 | grep -iE "error|euromillions:|exception" | head -5; done
