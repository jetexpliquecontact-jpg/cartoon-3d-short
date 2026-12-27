# Skill Claude : Shorts en « 3D crayonnée »

Un skill pour **Claude Code** qui fabrique des Shorts verticaux (TikTok, YouTube Shorts, Reels) : des personnages 3D au trait crayon dans des
décors réalistes avec des lignes d'encre, des caméras qui glissent, une voix off, des bruitages et une musique synthétisés, et des sous-titres
style TikTok. Tout est rendu avec three.js dans [Remotion](https://www.remotion.dev/), sur ton ordinateur, sans générateur vidéo IA.

![Quatre ambiances du kit de décors](starter/src/videos/decor3d/exemples.jpg)

## Tu as déjà l'ancienne version ?
1. Mets le skill à jour :
   ```bash
   git -C ~/.claude/skills/cartoon-3d-short pull
   ```
   Si Git refuse parce que des fichiers ont été modifiés, mets tes changements de côté, puis relance la commande du dessus :
   ```bash
   git -C ~/.claude/skills/cartoon-3d-short stash
   ```
   (tes changements restent consultables avec `git -C ~/.claude/skills/cartoon-3d-short stash show -p`)
2. Installe Pillow, nouveau dans cette version :
   ```bash
   python3 -m pip install pillow
   ```
3. Ouvre ton projet de vidéos dans une **nouvelle** conversation Claude Code et dis : *« Mets à jour mon projet avec la nouvelle version du skill
   cartoon-3d-short. »* Claude lance `mettre_a_jour.py`, qui ne touche ni à tes vidéos, ni aux fichiers que tu as modifiés, puis fusionne le reste avec toi.

Pour le faire toi-même (la première commande ne fait que montrer la liste) :
```bash
python3 ~/.claude/skills/cartoon-3d-short/mettre_a_jour.py ~/chemin/de/ton/projet
```
```bash
python3 ~/.claude/skills/cartoon-3d-short/mettre_a_jour.py ~/chemin/de/ton/projet --ecrire
```

### Ce qui change dans la version 2
- **Décors réalistes** : kit `decor3d` (herbe, arbres, matières, ambiances jour, soir, intérieur) et ses effets, expliqués dans `DECORS.md`.
- **Nouvel exemple** : « L'homme qui volait un euro » (2 min 18, 80 vues), qui sert de modèle aux nouvelles vidéos.
- **Un seul outil** : `scripts/short.py` crée une vidéo, fait les images de contrôle, l'aperçu, la 2K. Il remplace les scripts `em_*`.
- **Corrections plan par plan** : `short.py corrige` refait seulement les plans touchés.
- **Rendus plus rapides** sur les Mac de 8 Go, et reprise après un plantage.
- **Voix** : `voice.py` (silences, inspirations) et `words.py` (minutage des mots) remplacent `words_from_whisper.py`.
- **Son** : le script de l'exemple EuroMillions, inutilisable dans la première version (fichiers manquants), est réparé (`audio/bruits.py`).

## Première installation
1. Installe le skill :
   ```bash
   git clone https://github.com/jetexpliquecontact-jpg/cartoon-3d-short.git ~/.claude/skills/cartoon-3d-short
   ```
2. Il te faut aussi : Node 20+, `ffmpeg`, Python 3 avec `numpy`, `scipy` et `pillow`, et pour le minutage des mots `whisper-cpp` avec le modèle
   `~/.cache/whisper/ggml-small.bin`.
3. Dans Claude Code, ouvre un dossier vide pour ta chaîne et dis : *« Utilise le skill cartoon-3d-short : installe le projet de départ et crée mon
   présentateur. »* Claude copie `starter/`, lance `npm install`, prépare `CONSIGNES.md` avec toi et règle ton présentateur.
4. Ensuite : *« Fais une vidéo sur … »*. Claude attend ton accord sur le texte, le découpage, les images fixes, puis l'aperçu avant la 2K.

## Contenu
| Chemin | Ce que c'est |
|---|---|
| `SKILL.md` | Le skill : les étapes, les outils, le moteur, les pièges techniques. |
| `DECORS.md` | Construire des décors réalistes, choisir la lumière et les effets. |
| `REGLES.md` | Le modèle de `CONSIGNES.md` : les règles de ta chaîne, que Claude lit et complète à chaque retour. |
| `mettre_a_jour.py` | Met un projet existant au niveau du skill. |
| `starter/` | Le projet Remotion de départ : moteur, kit de décors, son, outils (`scripts/README.md`) et deux exemples. |

## Notes
- Les voix des exemples ne sont pas fournies : l'image se rend sans elles, sous-titres compris, et l'aperçu est muet. Pour le son, enregistre
  `shorts/<nom>/voice/voice.wav`, puis `python3 scripts/short.py temps <nom>` et `python3 audio/<nom>_audio.py`.
- Le plan des voitures de luxe de l'EuroMillions affiche des voitures simples, sauf si tu ajoutes toi-même `public/euromillions/cars/mclaren720s.stl`
  (« McLaren 720s Basic Model » sur CGTrader).
- Le présentateur est un personnage générique : crée le tien. Histoires, personnages et voix : toujours les tiens.
- L'outil est réglé pour un seul rendu à la fois. Compte plusieurs minutes pour un aperçu, plus pour la 2K.

## Licence
MIT (voir `LICENSE`). Ce skill est dérivé du skill gratuit « Claude Animated Shorts » (MIT, © 2026 Mr omi).
