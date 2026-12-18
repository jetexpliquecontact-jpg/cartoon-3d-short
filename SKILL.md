---
name: cartoon-3d-short
description: Faire un Short vertical français de 61 à 70 s en « 3D crayonnée » (personnages 3D au trait crayon, monde 3D coloré avec encre noire, flou d'arrière-plan, caméras qui glissent, voix off, bruitages et musique synthétisés, sous-titres style TikTok), rendu avec three.js dans Remotion, avec un présentateur récurrent. À utiliser quand on demande « une vidéo comme d'habitude », « un short en 3D crayonnée », « une vidéo avec le présentateur », une histoire vraie racontée en cartoon 3D, ou « utilise le skill cartoon short ».
---

# Short « 3D crayonnée » (three.js + Remotion)

Exemple complet et testé : **« Pourquoi gagner à l'EuroMillions serait la pire chose qui puisse t'arriver »** (65 s, 33 plans),
dans `starter/` (code `src/videos/euromillions/`, script `shorts/euromillions/SCRIPT.md`).

Avant toute chose, lire **`CONSIGNES.md`** à la racine du projet (créé depuis `REGLES.md` au premier usage) : ce sont les
règles de la chaîne. Chaque remarque de l'auteur y est ajoutée (la remarque, puis la règle qui l'aurait évitée), et dans la
FICHE de la vidéo. Rien de ce qui y est écrit ne doit lui être redemandé ni oublié.

## 0. Premier usage (une seule fois)
1. Copier `starter/` vers le dossier du projet (ex. `~/Videos/MaChaine/`), puis `npm install` (Node 20+). Il faut aussi
   Python 3 avec `numpy` et `scipy`, `ffmpeg`, et pour le minutage des mots `whisper-cpp` (`brew install whisper-cpp`) avec
   le modèle `ggml-small.bin`.
2. Copier `REGLES.md` vers `CONSIGNES.md` à la racine du projet et le remplir avec l'auteur : nom de la chaîne, langue,
   durée, voix (ElevenLabs ou autre), plateformes.
3. **Le présentateur** : le starter a un présentateur générique (`CAST4`, clé `presenter`, dans
   `src/videos/stylelab/paint2d.tsx`, et `PRESENTER_V2` dans `Crayon3D.tsx` pour le modifier). Avec l'auteur, choisir sa
   coiffure (`hair` : `crew`, `twoblock`, `curtain`, `flow`, `surf`…`surf4`, `fluffy`, `fluffy2`, `minicurl`, `spiky`, `bob`,
   `pony`, `puffs`, `curly`, `bald`), ses lunettes (`rect`, `round`, `oval` ou aucune), sa peau, sa tenue. Vérifier sur les
   compositions `PresenterBody` / `PresenterBust` (une image chacune). Ensuite il ne change **plus jamais** de visage, de
   coiffure ni de lunettes dans une vidéo.
4. Vérifier que tout marche : `npx remotion still src/index.ts EuromillionsShort out/test.jpg --frame=300 --gl=angle --scale 0.5`.

## 1. Un dossier et une FICHE par vidéo
Chaque vidéo vit dans `shorts/<nom>/` : `FICHE.md` (copie de `templates/FICHE.md`), `SCRIPT.md`, `PUBLICATION.md`,
`voice/` (voice.wav, whisper.json, words.json), `word_fixes.json`, `audio/` (mix + pistes), `miniatures/`, `shots.json`,
`export/` (mp4 finaux, hors git). Le code est dans `src/videos/<nom>/` (copie de `src/videos/euromillions/`), la composition
est déclarée dans `src/Root.tsx`. La liste des vidéos est dans `shorts/README.md`.
La FICHE se remplit au fil de l'eau : statut, faits, voix, découpage, textes, mix, rendu + contrôle, titres, et **une ligne
d'historique par version** (chaque retour de l'auteur = une nouvelle version). « Sauvegarder après chaque étape » (commit).

## 2. L'ordre de travail (sans sauter d'étape)
1. **Sujet** : une histoire vraie et visuelle (ou la reprise d'une vidéo virale donnée par l'auteur). Faits + sources en haut
   de SCRIPT.md.
2. **Texte** : l'auteur l'écrit ou on le propose. **On attend son OK sur le texte.**
3. **Découpage plan par plan** dans SCRIPT.md (temps, phrase, décor et lumière, ce qu'on voit, mouvement de caméra,
   étiquettes qui expliquent). **On l'envoie et on attend son OK AVANT de demander la voix.**
4. **Voix** : l'auteur envoie le mp3. Nombres en toutes lettres dans le texte de la voix ; jamais le tag `[whispers]`.
   Minutage : `ffmpeg -i voice.mp3 -c:a pcm_s16le -ar 48000 voice.wav`, puis whisper-cpp
   (`whisper-cli -m ggml-small.bin -f v16.wav -l fr -ml 1 -sow -oj`) → `whisper.json` → `python3 scripts/words_from_whisper.py voice/whisper.json voice/voice.wav voice/words.json word_fixes.json` → `words.json` (corriger les mots mal
   entendus avec `word_fixes.json`). Tout le montage se cale sur `words.json`.
5. **Montage 3D** calé sur les mots (voir §4).
6. **Contrôles** (voir §6) sur des images fixes, puis **aperçu léger** (`--scale 0.5`, moins de 30 Mo) envoyé à l'auteur.
   Chaque retour → CONSIGNES.md + FICHE → nouvel aperçu. **La 2K seulement après son OK explicite.**
7. **2K** : rendu 1440x2560 CRF 16, son AAC 320 kb/s, `short_qa.py`, copie 1080p pour le téléphone si la 2K dépasse 30 Mo,
   miniatures, PUBLICATION.md, FICHE + README, suppression des aperçus, commit.
8. **Après chaque vidéo** : relire les remarques de l'auteur et ajouter à ce skill (§8) ce qui les aurait évitées.

Ne jamais publier une vidéo à la place de l'auteur. Demander avant de télécharger un fichier.

## 3. Le script
- 61 à 70 s (plus d'une minute pour la rémunération TikTok), 3,6 à 3,8 mots/s, presque pas de pauses.
- **Les 1-3 premières secondes** : une image concrète, déjà en mouvement, qui pose une question sans y répondre. Pas de gros
  texte au début.
- Une relance entre 4 et 12 s, puis un rebondissement toutes les 4 à 8 s (« Mais… Alors… »). La chute ou l'explication à la
  fin ; un objet planté au début revient à la fin, la dernière image peut boucler sur la première.
- Une liste se raconte d'un seul fil (« déjà… ensuite… et la dernière, la plus importante… »), jamais « étape 1, étape 2 ».
- Pas de date si l'auteur n'en écrit pas, pas de cours d'histoire : le contexte passe par l'action.
- Ne jamais décrire à la voix ce que l'image montre déjà.

## 4. Le moteur (starter/src)
| Fichier | Rôle |
|---|---|
| `videos/<nom>/story.ts` | Le temps : `W` (temps des mots), `T` (temps des gestes, relatifs aux mots), `SHOTS` (id, début, décor, lumière), caméras par plan (`camAt` + `fr(centre, azimut, élévation, largeur, fov)`), flou (`dofAt`), fondus (`blackAt`). |
| `videos/<nom>/sets.ts` | Les décors en vraie 3D, construits une fois (rues, intérieurs, véhicules, accessoires), chacun loin des autres dans une seule scène. |
| `videos/<nom>/cast.ts` | Le casting : chaque perso = un `C4` (peau, coiffure, haut, bas, chaussures, accessoires). Varier peau, âge, coiffure, tenue, silhouette. |
| `videos/<nom>/rigs.tsx` | `sceneAt(id, f)` : pour chaque plan, où sont les persos, leur pose (`mk`), leurs mains (`clutch`, `offer`, `under`), leur visage, et les objets (`props`). |
| `videos/<nom>/anim.ts` | Marche (`stride`), regards (`yawTo`, `headTo`), bouche synchronisée sur `words.json`, clignements. |
| `videos/<nom>/world.ts` | Ce qui bouge dans les décors à chaque image (véhicules, portes, confettis, lumières), le soleil et le brouillard par plan. |
| `videos/<nom>/<Nom>.tsx` | La composition : canvas three.js, chaîne d'effets (N8AO → encre → flou → bloom → tone map neutre → étalonnage), sous-titres. |
| `videos/stylelab/Crayon3D.tsx` | Les personnages 3D crayonnés (`buildChar`, `CharRig`), cheveux, visages, expressions, accessoires. |
| `videos/golfcrayon/*` | Encre du monde (`ink.ts`, calque `NOINK` pour les persos qui ont leur propre trait), ombrage deux tons (`shade.ts`), textures peintes (`paint.ts`), flou (`lensblur.ts`), étalonnage (`grade.ts`). |
| `components/CaptionsTikTok.tsx` | Sous-titres style TikTok. |
| `audio/<nom>_audio.py` | Le son : bruitages synthétisés (`sfx_gen.py`), musique originale (`music.py`, `instruments.py`), mix (`mix.py`). |

Outils (`scripts/`, à adapter au nom de la vidéo) :
- `em_bundle.sh` : refait le paquet de rendu ; `SCALE=0.5 zsh scripts/em_stills.sh <dossier> <images…>` : images de contrôle.
- `em_times.sh` : exporte les temps (`times.json`) pour le script audio ; à relancer après tout changement de minutage.
- `python3 scripts/em_sheet.py <vidéo> <dossier>` : 3 images par plan (début, milieu, fin) d'un aperçu.
- `python3 scripts/short_qa.py <vidéo> <dossier> shots.json` : images noires, blanches, figées, sauts, volume.

Rendus :
```
export TMPDIR="$PWD/remotion-tmp/"
npx remotion render $(cat remotion-tmp/em_bundle.txt) <Compo> out/<nom>/apercu.mp4 --gl=angle --scale 0.5 --crf 24 --muted
npx remotion render $(cat remotion-tmp/em_bundle.txt) <Compo> out/<nom>/video_2k.mp4 --gl=angle --scale 1.3333333333333333 --crf 16 --muted
ffmpeg -i video.mp4 -i shorts/<nom>/audio/mix.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 320k -shortest final.mp4
```
Pour corriger **un seul plan** d'un aperçu : `--frames=a-b`, puis recoller avec ffmpeg (`trim` + `concat`, une seule
ré-encodage depuis l'aperçu d'origine) au lieu de tout refaire.

## 5. La mise en scène (les remarques qui reviennent le plus)
**Montrer les actions, littéralement.** Chaque action dite est une petite scène (« il change le prix » : il tient l'ancienne
étiquette et la nouvelle et les échange ; « un mois passe » : un accéléré). Un objet nommé par la voix est en main dans tous
les plans où il s'applique. Suivre le découpage validé ligne par ligne : chaque action de « Ce qu'on voit » est à l'écran.

**Objets.** Les objets importants sont en vraie 3D et **vraiment tenus** (dans la main, suivent le perso). Jamais d'objet qui
flotte. Un papier ou une pancarte tenu est entier à l'écran. Jamais un perso entre la caméra et l'objet dont on parle. Un
perso ne traverse jamais un meuble ni un objet. Un objet posé commence exactement sur la surface (sinon il scintille).

**Personnages.** Le présentateur est dans chaque vidéo, joyeux et expressif (jamais sévère, jamais un œil à moitié fermé) ;
il peut jouer un rôle (tenue complète du rôle), mais garde son visage, sa coiffure et ses lunettes. Il n'est pas forcément le
héros. **Exactement 2 mains par perso.** Un perso n'apparaît jamais d'un coup : il entre (porte, bord de l'image, derrière un
meuble). Un perso qui tire ou pousse un objet fait face à la poignée et marche à côté (sinon on ne voit que son dos).
**Lèvres** : elles bougent seulement quand le perso parle à quelqu'un ou au spectateur (plusieurs formes de bouche calées sur
les lettres) ; en voix off, bouche fermée. Yeux fermés (rire, sourire) moins de 0,6 s.

**Caméra.** Elle bouge tout le temps (lente poussée, petit panoramique, petit zoom sur les mots forts). Elle glisse quand on
reste au même endroit, coupe quand on change de lieu ou de moment (ou fondu au noir). Jamais trop serré : un geste, un état,
une action de groupe = plan moyen ou large, corps entiers. Le format 9:16 ne fait que ~27° de large : pour avoir un perso ET
son objet, mettre l'objectif dans leur alignement ; pour plusieurs véhicules, une plongée (~22°) et un véhicule de profil au
fond. Le flou est sur le sujet et le suit. La vidéo coupe net ~1 s après l'arrivée sur l'affiche « LIKE et ABONNE-TOI ! ».

**Lumière et effets.** Toute lumière vient d'une source visible. Couleurs vives, contre-jours colorés, halos, reflets, mais
**effets légers et propres**, jamais chargés. Pas d'objet qui s'emballe sans raison (horloge seulement dans un accéléré).

**Textes à l'écran.** Sous-titres style TikTok dans chaque vidéo (blanc contour noir, mot fort en noir sur cartouche blanc,
1 à 3 mots, centrés, y = 0,69). **Pas de textes d'accentuation** (gros mots qui claquent) : l'accent se fait par l'image, la
caméra et le son. On garde les **étiquettes qui expliquent** (un nom, un chiffre vérifié), jamais sur un visage, jamais
au-dessus de y = 0,16 (l'interface des applis les cache). CTA « LIKE et ABONNE-TOI ! » grand, en couleur, dans le décor.

**Son.** Musique originale et bruitages synthétisés par le script audio. Mix : musique +3 dB, bruitages -6 dB, voix telle
quelle ; master -15 LUFS, crête ≤ -1 dBTP. Bruits de foule discrets, pas de bruitage sur une simple réaction. Le son est
refait à chaque changement de minutage de l'image.

## 6. Contrôles avant chaque aperçu
- Des images fixes de chaque plan (début, milieu, fin) relues contre le découpage, action par action.
- **Mains** : un arrêt sur image par accessoire tenu, compter les mains.
- **Mise au point** sur le sujet dans chaque plan ; **objets** dans le bon sens ; rien qui traverse ou qui scintille.
- Persos lointains : épaisseur minimale du trait (`UFLOOR.value` ≈ 2,6 px) pour qu'ils ne perdent pas leur contour.
- Après l'aperçu : `em_sheet.py` et une relecture des planches avant de l'envoyer.

## 7. Pièges techniques
- **Disque** : chaque paquet Remotion copie `public/` dans le dossier temporaire ; toujours `export TMPDIR="$PWD/remotion-tmp/"`
  et supprimer les vieux paquets (`em_bundle.sh` le fait).
- Remotion écrit une piste son muette : mixer avec `-map 0:v:0 -map 1:a:0`.
- 2K : `--scale 1.3333333333333333` (1.3333 donne 2559,94 px, refusé). Rendu 3D : `--gl=angle`. Pas de grain (fichier énorme).
- Les paramètres en pixels du post-traitement suivent la hauteur de sortie / 1920 ; R3F force dpr ≥ 1, donc un aperçu à 0,5
  calcule quand même un tampon 1080x1920.
- Une caméra intérieure plus haute que le plafond voit à travers mais perd l'encre : garder les caméras sous le plafond.
- Ne jamais caler un geste sur une seconde absolue : toujours relatif à un mot (`T.mot + 0.3`) ou au début du plan.
- Deux surfaces dans le même plan (deux volumes qui se touchent au coin d'un mur, deux sols) scintillent : décaler de
  quelques centimètres.
- Un écran vu de dos doit avoir un dos (coque grise, logo), l'écran allumé tourné vers son utilisateur.
- `scale` s'applique avant la rotation : un demi-cylindre couché (rotation z) s'aplatit avec `scale.x`.
- **Film d'une image figée** (effet pause) : il est rendu depuis la même scène ; ajouter le casting du plan figé (clés
  préfixées) dans les plans qui le montrent.
- **Modèle 3D chargé après coup** (`useEffect` + `delayRender`, ex. un STL) : redessiner (`advance(performance.now())` après
  2 rAF) avant `continueRender`, sinon la première image montre l'ancienne scène.
- **STL d'impression 3D** (un seul bloc) : séparer pneus et jantes par des cercles autour des essieux, dessiner les vitres
  dans le shader de la carrosserie (bords lisses). Vérifier la licence : la plupart interdisent de redistribuer le fichier
  (ne pas le mettre dans un dépôt public).
- Fichiers `.ts` de brouillon dans `out/` : ils cassent `tsc` (les nommer `.txt`).
- AAC 160 kb/s ajoute ~1,1 dB de crête ; à 320 kb/s la crête reste celle du wav.

## 8. Leçons (à compléter après chaque vidéo)
- Une pause dans la voix peut précéder un nom (effet), jamais juste après la phrase d'accroche.
- Un perso au lit : la carte debout derrière la couverture, tête sur l'oreiller.
- Une vidéo sur un écran se voit en entier ; son son seulement quand la voix off s'arrête pour elle.
- Boucle : la dernière image égale la première (vérifier l'écart moyen sur la 2K).
- Une histoire vraie trop sombre peut s'arrêter avant la fin si l'auteur le demande.
- Les retours de l'auteur arrivent souvent par petites listes : tout noter d'abord dans CONSIGNES.md, corriger, vérifier
  chaque point sur une image, puis refaire l'aperçu.
