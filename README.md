# Skill Claude : Shorts en « 3D crayonnée »

Un skill pour **Claude Code** qui fabrique des Shorts verticaux de 61 à 70 s (TikTok, YouTube Shorts, Reels) : des
personnages 3D au trait crayon dans un monde 3D coloré avec des lignes d'encre, du flou d'arrière-plan, des caméras qui
glissent, une voix off, des bruitages et une musique synthétisés, et des sous-titres style TikTok. Tout est rendu avec
three.js dans [Remotion](https://www.remotion.dev/), sur ton ordinateur, sans générateur vidéo IA.

Le skill contient tout le workflow (sujet → texte → découpage → voix → montage 3D → contrôles → aperçu → 2K), les règles
apprises vidéo après vidéo, et un projet de départ avec le moteur et une vidéo d'exemple complète (65 s, 33 plans).

## Contenu
| Chemin | Ce que c'est |
|---|---|
| `SKILL.md` | Le skill : l'ordre de travail, les règles de mise en scène, le moteur, les contrôles, les pièges. |
| `REGLES.md` | Le modèle de `CONSIGNES.md` : les règles de ta chaîne, que Claude lit et complète à chaque retour. |
| `templates/FICHE.md` | La fiche d'une vidéo (statut, voix, découpage, mix, rendu, historique des versions). |
| `starter/` | Le projet Remotion de départ : moteur 3D crayonné, effets, sous-titres, son, scripts de contrôle, et l'exemple « Pourquoi gagner à l'EuroMillions serait la pire chose qui puisse t'arriver ». |

## Installation
1. Installe le skill :
   ```bash
   git clone https://github.com/jetexpliquecontact-jpg/cartoon-3d-short.git ~/.claude/skills/cartoon-3d-short
   ```
2. Il te faut aussi : Node 20+, Python 3 avec `numpy` et `scipy`, `ffmpeg`, et pour le minutage des mots `whisper-cpp`.
3. Dans Claude Code, ouvre un dossier vide pour ta chaîne et dis : *« Utilise le skill cartoon-3d-short : installe le projet
   de départ et crée mon présentateur. »* Claude copie `starter/`, lance `npm install`, prépare `CONSIGNES.md` avec toi
   et règle ton présentateur.
4. Ensuite : *« Fais une vidéo sur … »*. Claude suit `SKILL.md` étape par étape et attend ton accord sur le texte, sur le
   découpage, puis sur l'aperçu avant la 2K.

## L'exemple EuroMillions
- Le code est dans `starter/src/videos/euromillions/`, le script et le découpage dans `starter/shorts/euromillions/SCRIPT.md`.
- La voix d'origine n'est pas fournie : l'image se rend sans elle (sous-titres compris, grâce à `words.json`). Pour le son,
  enregistre ta voix dans `shorts/euromillions/voice/voice.wav`, refais `words.json`, puis lance
  `python3 audio/euromillions_audio.py`.
- Le plan des voitures de luxe utilise une McLaren 720S si tu ajoutes le fichier `public/euromillions/cars/mclaren720s.stl`
  (modèle gratuit « McLaren 720s Basic Model » sur CGTrader, à télécharger toi-même) ; sinon il affiche des voitures simples.
- Le présentateur est un personnage générique : crée le tien.

## Notes
- Chaque rendu copie `public/` dans le dossier temporaire : les scripts utilisent `remotion-tmp/` dans le projet.
- Les rendus 3D se font avec `--gl=angle`. Un aperçu à l'échelle 0.5 prend ~15 min pour 65 s, la 2K ~30 min.
- Histoires, personnages et voix : toujours les tiens.

## Licence
MIT (voir `LICENSE`). Ce skill est dérivé du skill gratuit « Claude Animated Shorts » (MIT, © 2026 Mr omi).
