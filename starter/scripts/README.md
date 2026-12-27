# Les outils (communs à toutes les vidéos)

`python3 scripts/short.py <commande> <nom> …` — le paquet de rendu se refait tout seul quand le code change.

| Commande | Effet |
|---|---|
| `nouveau <nom> <Nom>` | Crée la vidéo : dossier, fiche, code et son copiés de « L'homme qui volait un euro » (`MODELE`), composition dans `src/Root.tsx` |
| `cherche <mots…>` | Où est déjà construit un décor, un objet, un geste (fichier:ligne). **À faire avant de lire ou de construire.** Les noms du code sont souvent en anglais : donner les deux (`poubelle bin`) |
| `temps <nom>` | `shots.json` + `audio/times.json` (à refaire après tout changement de minutage, avant le son) |
| `planche <nom> <sortie.jpg> <images…>` | **Une seule image** avec toutes les vues. Images : `120`, `100-400x50` (une sur 50), `p14` (début, milieu, fin du plan 14). Options : `--cols 6`, `--dbg '{"pos":[…],"look":[…],"fov":50}'` (vue d'ailleurs), `--props '{…}'` |
| `images <nom> <dossier> <images…>` | Images séparées (`--echelle 1` pour un détail) |
| `apercu <nom> v1` | Aperçu léger avec le son dans `shorts/<nom>/export/`. Rendu par groupes de plans : relancer la même commande après un plantage reprend où il s'est arrêté |
| `corrige <nom> v2 <plans…>` | Après des retours : refait ces plans, vérifie une image de chacun des autres, refait aussi ceux qui ont changé, remet tout à sa place sans perte |
| `controle <nom> <video>` | Volume, images noires ou figées, sauts, planches avec 3 images par plan (`controle <nom> <video> 12 40` = planches de ces plans seulement) |
| `scintille <nom>` | Cherche les textures qui scintillent (rendu complet sans texte : long, avant chaque aperçu envoyé) |
| `plan <nom> <a> <b> <video> [sortie]` | Refait seulement les images a à b et les recolle |
| `final <nom> <Titre>` | 2K + son 320 kb/s + copie téléphone si plus de 30 Mo + contrôle. **Après l'OK de l'auteur** |
| `menage <nom>` | Après la 2K validée : supprime aperçus et rendus bruts |

Voix : `python3 scripts/voice.py <nom>` (réglages : `voice/montage.json`, expliqués en tête du script ; `--silences` pour les voir ; `"souffles": true` enlève les inspirations).
Mots : `python3 scripts/words.py <nom>` (texte dans `voice/texte.txt`, lance Whisper tout seul ; `-v` pour le détail). **Relire les lignes « fix »**.
Rendus longs : en arrière-plan, un seul à la fois (8 Go de mémoire). Une image calculée à la fois sur Mac (`PAGES`) : 5 fois plus rapide que 4 sur
une machine de 8 Go ; sous Windows, réglage normal de Remotion. À mesurer avec `SHORT_PAGES=1`, `2`, `4`.

Windows : remplacer `python3` par `py`, et `setx PYTHONUTF8 1` une fois pour les accents.
