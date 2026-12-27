---
name: cartoon-3d-short
description: Faire un Short vertical français de 61 à 70 s en « 3D crayonnée » (personnages 3D au trait crayon, monde 3D coloré avec encre noire, flou d'arrière-plan, caméras qui glissent, voix off, bruitages et musique synthétisés, sous-titres style TikTok), rendu avec three.js dans Remotion, avec un présentateur récurrent. À utiliser quand on demande « une vidéo comme d'habitude », « un short en 3D crayonnée », « une vidéo avec le présentateur », une histoire vraie racontée en cartoon 3D, ou « utilise le skill cartoon short ».
---

# Short 3D crayonné (three.js + Remotion)

1. Lire **`CONSIGNES.md`** à la racine du projet : les règles de la chaîne (ordre de travail, script, mise en scène, son, économie de tokens).
   Il est créé depuis `REGLES.md` au premier usage. Ce skill ne contient que la technique.
2. Lire **`scripts/README.md`** : les outils communs. Ne pas réécrire de script par vidéo.
3. En cours de vidéo : lire `shorts/<nom>/FICHE.md` pour savoir où on en est.
4. Avant de construire un décor : lire **`DECORS.md`** (dans ce dossier). **C'est le niveau attendu pour toutes les vidéos.**

Modèle de qualité : **« L'homme qui volait un euro »** (`starter/src/videos/uneuro/`, 2 min 18, 80 vues). Second exemple, aux décors plus simples :
« Pourquoi gagner à l'EuroMillions… » (`starter/src/videos/euromillions/`, 65 s).

## Premier usage (une seule fois)
1. Copier `starter/` vers le dossier du projet, puis `npm install` (Node 20+). Il faut aussi Python 3 avec `numpy`, `scipy` et `pillow`,
   `ffmpeg`, et pour le minutage des mots `whisper-cpp` avec le modèle `~/.cache/whisper/ggml-small.bin`. Demander avant de télécharger.
2. Copier `REGLES.md` vers `CONSIGNES.md` à la racine du projet et remplir les `<…>` avec l'auteur.
3. **Le présentateur** : celui du starter est générique. Régler avec l'auteur `PRESENTER_V2` dans `src/videos/stylelab/Crayon3D.tsx`
   (coiffure `hair` : `crew`, `twoblock`, `curtain`, `flow`, `surf`…`surf4`, `fluffy`, `fluffy2`, `minicurl`, `spiky`, `bob`, `pony`, `puffs`, `curly`,
   `bald` ; lunettes `glasses` : `rect`, `round`, `oval` ou aucune ; peau, tenue ; `loose`, `washed`, `matte` = jean large, délavé, coton mat).
   Planches : compositions `PresenterBody` et `PresenterBust`. Ensuite son visage ne change plus.
4. Vérifier : `python3 scripts/short.py planche uneuro out/test.jpg 100 1100 1855`, puis regarder l'image.

## Mise à jour d'un projet existant
Si l'auteur dit « mets à jour mon projet » : `git -C <dossier du skill> pull`, puis `python3 <dossier du skill>/mettre_a_jour.py <projet>` (sans rien écrire),
lui montrer la liste, puis la même commande avec `--ecrire`. Ses fichiers modifiés ne sont jamais remplacés : la nouvelle version est posée à côté en
`.nouveau`. Les fusionner un par un en gardant son présentateur et ses compositions (`Crayon3D.tsx`, `paint2d.tsx`, `Root.tsx`), supprimer les `.nouveau`,
relire `REGLES.md` pour compléter son `CONSIGNES.md`, puis `npm install` et `npx tsc --noEmit`.

## Étapes et outils
| Étape | Commande / fichier |
|---|---|
| Créer la vidéo | `python3 scripts/short.py nouveau <nom> <Nom>` : dossier `shorts/<nom>/`, fiche, code copié de `uneuro` |
| Texte, puis découpage | `SCRIPT.md`. **Attendre l'OK de l'auteur à chacun**, puis demander la voix |
| Voix | `voice/montage.json` puis `python3 scripts/voice.py <nom>` |
| Minutage des mots | `voice/texte.txt` puis `python3 scripts/words.py <nom>` |
| Retrouver un décor, un objet, un geste | `python3 scripts/short.py cherche <mot>` |
| **6 à 8 images fixes** | `python3 scripts/short.py planche <nom> <sortie.jpg> <images…>` : attendre l'OK avant d'animer |
| Temps pour le son | `python3 scripts/short.py temps <nom>` puis `python3 audio/<nom>_audio.py` |
| Aperçu + contrôle | `python3 scripts/short.py apercu <nom> v1`, puis `python3 scripts/short.py controle <nom> <video>` |
| **Retours de l'auteur** | `python3 scripts/short.py corrige <nom> v2 <plans…>` : seulement ces plans, remis à leur place |
| 2K (après OK explicite) | `python3 scripts/short.py final <nom> <Titre_du_fichier>`, puis `menage <nom>` |

Faits vérifiés avec leur source en haut de SCRIPT.md. Ne jamais publier une vidéo à la place de l'auteur.

## Le moteur
| Fichier | Rôle |
|---|---|
| `src/videos/<nom>/story.ts` | Le temps : `W` (mots), `T` (gestes, relatifs aux mots), `SHOTS`, caméras (`camAt`, `fr(centre, azimut, élévation, largeur, fov)`), flou (`dofAt`), fondus (`blackAt`) |
| `sets.ts` | Décors 3D construits une fois, loin les uns des autres dans une seule scène |
| `src/videos/decor3d/decor.ts` | Kit de décors réalistes : matières, herbe, arbres à feuilles, ciel, ambiances `MOODS` (voir `DECORS.md`) |
| `src/videos/decor3d/fx.ts` | Effets : ombres douces, reflets, usure, feuillage, peau, rayons, étalonnage (voir `DECORS.md`) |
| `cast.ts` | Casting : chaque perso = un `C4` (peau, coiffure, haut, bas, chaussures). `SC` = tailles |
| `rigs.tsx` | `sceneAt(id, f)` : par plan, place, pose, mains (`clutch`, `offer`, `under`, `carry`), visage, objets |
| `anim.ts` | Marche, regards (`yawTo`, `headTo`), bouche (`mouthAt`), clignements, `ik`, `reach`, `seqA`, `seqV` |
| `world.ts` | Ce qui bouge à chaque image, soleil, brouillard, lumières (`GLOW`) |
| `<Nom>.tsx` | Canvas et effets : N8AO → encre → flou → bloom → tone map neutre → étalonnage ; sous-titres |
| `src/videos/stylelab/Crayon3D.tsx` | Persos (`buildChar`, `CharRig`, `CAST3`), cheveux, visages, accessoires (gros fichier : chercher, ne pas tout lire) |
| `src/videos/golfcrayon/*` | Encre (`ink.ts`, calque `NOINK`), ombrage (`shade.ts`), textures (`paint.ts`), flou, étalonnage |
| `src/components/CaptionsTikTok.tsx` | Sous-titres |
| `audio/<nom>_audio.py` | Bruitages + musique + mix (musique +3 dB, bruitages -6 dB, -15 LUFS, crête ≤ -1 dBTP) |

## Pièges techniques
**Caméra**
- 9:16 = ~27-36° de large : placer la caméra d'après la **largeur de cadre voulue** (~1 m autour d'une tête), pas une distance. Perso + objet :
  l'objectif dans leur alignement. Deux persos de front dans un petit décor ne tiennent pas.
- Filmer un visage à 35° au moins de l'axe de la table ; jamais par-dessus l'épaule (grosse tête) : vue subjective + contrechamp.
- Caméra intérieure sous le plafond, sinon plus d'encre. Un glissé ne traverse ni foule ni véhicule. Chaque plan tenu avance doucement.
- Gros plan de A vers B avec le net déjà sur B : A devient flou → coupe franche. `dofAt` suit un sujet qui bouge.
- Objets et feuilles à moins de 2 m de l'objectif : grosses taches, les cacher.

**Persos**
- Avant-bras levé : l'objet tenu est retourné → rotation `[π,0,0]` (coupe, sucette). Objet tenu : main fermée `pose.grip` + `clutch` / `carry`.
- Objet dans la bouche : seul le bâton sort, bosse dans la joue. Yeux fermés moins de 0,6 s.
- Persos lointains : `UFLOOR.value` ≈ 2,6 px, sinon le contour disparaît.
- Un geste se cale sur un mot (`T.mot + 0.3`) ou le début du plan (`A(28) + 0.2`), jamais sur une seconde absolue.

**Décors**
- Deux surfaces au même endroit scintillent : décaler de 1,5 cm ou plus (sols : 1 m). Intérieur : near 0,1 / far 260.
- Écran : dos avec coque, face vers son utilisateur. Immeuble ou voiture noirs : préférer un ton moyen. Plateau vu de dessus : soleil à 48°.
- Horizon du ciel = couleur du brouillard. `scale` s'applique avant la rotation.
- Lampes : une source visible + halo + flaque au sol ; plafonner l'ajout de lumière sur les visages.
- Modèle chargé après coup (`useEffect` + `delayRender`) : `advance(performance.now())` après 2 rAF avant `continueRender`.
- STL d'impression 3D : séparer pneus et jantes par des cercles autour des essieux, vitres dans le shader. Vérifier la licence ; CC BY = crédit.
- Image figée (pause) : la même scène, avec le casting du plan figé (clés préfixées).

**Rendu**
- `--gl=angle`, `TMPDIR="$PWD/remotion-tmp/"`, 2K = `--scale 1.3333333333333333`, pas de grain. `short.py` s'en occupe.
- `corrige` a besoin de `out/<nom>/apercu/` : ne pas l'effacer avant la 2K.
- Pas de `.ts` de brouillon dans `out/` (casse `tsc`). Extraits et modèles 3D de tiers hors Git.
- `controle` signale aussi les sous-titres et les mouvements de caméra : regarder ses planches avant de corriger.
- Un seul rendu à la fois. **`--concurrency=1`** (réglé dans `short.py`) : environ 5 fois plus
  rapide que 4 images à la fois sur un Mac de 8 Go, et la 2K ne plante plus. Machine plus grosse : mesurer avec `SHORT_PAGES=2`, `4`.

## Après chaque vidéo
Retours : règle générale en une ligne dans `CONSIGNES.md`, détail dans la FICHE. Ne pas modifier ce fichier : il est remplacé à chaque mise à jour.
