#!/usr/bin/env python3
"""Met un projet existant au niveau du skill, sans toucher à ton travail.
usage : python3 mettre_a_jour.py <dossier du projet> [--ecrire]     (sans --ecrire : montre seulement ce qui changerait)
- fichier absent du projet : ajouté ; fichier jamais modifié depuis une version du skill : remplacé ;
- fichier que tu as modifié : gardé, la nouvelle version est posée à côté en « .nouveau » (Claude les fusionne). Rien n'est supprimé."""
import os, shutil, subprocess, sys
ICI = os.path.dirname(os.path.abspath(__file__)); BASE = os.path.join(ICI, "starter")
args = [a for a in sys.argv[1:] if a != "--ecrire"]; ECRIRE = "--ecrire" in sys.argv
if len(args) != 1 or not os.path.exists(os.path.join(args[0], "package.json")): sys.exit(__doc__)
DEST = os.path.abspath(args[0])


def git(*a, **k): return subprocess.run(["git", "-C", ICI, *a], capture_output=True, text=True, encoding="utf8", check=True, **k).stdout


if git("rev-parse", "--is-shallow-repository").strip() == "true": sys.exit("Historique incomplet : lance d'abord « git fetch --unshallow » dans " + ICI)
CONNUS = {l.split()[0] for l in git("rev-list", "--objects", "--all").splitlines()}  # toutes les versions publiées de chaque fichier
ajoutes, remplaces, gardes = [], [], []
for f in git("ls-files", "-z", "starter").split("\0"):
    if not f: continue
    rel = f[len("starter/"):]; src, dst = os.path.join(BASE, rel), os.path.join(DEST, rel)
    if not os.path.exists(dst): ajoutes.append(rel); cible = dst
    else:
        a, b = (git("hash-object", "--no-filters", p).strip() for p in (src, dst))
        if a == b: continue
        if b in CONNUS: remplaces.append(rel); cible = dst
        else: gardes.append(rel); cible = dst + ".nouveau"
    if ECRIRE: os.makedirs(os.path.dirname(cible), exist_ok=True); shutil.copyfile(src, cible)
for titre, L in (("ajoutés", ajoutes), ("remplacés (jamais modifiés par toi)", remplaces), ("modifiés par toi, gardés ; nouvelle version en .nouveau", gardes)):
    print(f"{len(L)} fichiers {titre}" + (" :" if L else "")); [print("  ", x) for x in L]
print("Fait. Ensuite : npm install, puis npx tsc --noEmit dans le projet." if ECRIRE else "Rien n'a été écrit. Relance avec --ecrire pour appliquer.")
