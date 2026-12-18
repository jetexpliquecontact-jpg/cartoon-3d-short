#!/bin/zsh
# reconstruit le paquet de rendu utilisé par coree_stills.sh / coree_sheet.sh (un dossier neuf à chaque fois ; macOS bloque parfois la suppression de l'ancien)
export TMPDIR="$PWD/remotion-tmp/"
n=remotion-tmp/em_bundle_$(date +%s)
npx remotion bundle src/index.ts --out-dir $n 2>&1 | grep -iE "error" | head -5
if [ -f $n/index.html ]; then
  for o in remotion-tmp/em_bundle_*(N/); do [ "$o" != "$n" ] && { rm -rf $o 2>/dev/null || rm -rf $o 2>/dev/null; }; done
  echo $n > remotion-tmp/em_bundle.txt; echo "paquet ok : $n"
else echo "ECHEC du paquet"; exit 1; fi
