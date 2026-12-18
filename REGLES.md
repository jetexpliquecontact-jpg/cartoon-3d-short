# CONSIGNES — tout ce qu'il faut savoir pour faire une vidéo « <NOM DE LA CHAÎNE> »

> Modèle : copie ce fichier à la racine de ton projet sous le nom `CONSIGNES.md` et remplis les `<…>`.
> Claude le lit **en entier** au début de chaque conversation, avec le skill `cartoon-3d-short`.
> Il regroupe tout ce que l'auteur a déjà demandé une fois : rien de ce qui est écrit ici ne doit lui être redemandé ni oublié.
> On le complète à chaque retour de l'auteur : la remarque, puis la règle qui l'aurait évitée.

---

## 1. La chaîne et le format
- La chaîne s'appelle **« <NOM> »**. Shorts verticaux en **<langue>** : TikTok, YouTube Shorts, Reels.
- **Style** : personnages en 3D crayonnée (trait crayon, ombres douces, reflets) dans un **monde 3D coloré** avec des lignes
  d'encre noires et du flou d'arrière-plan. Moteur : three.js dans Remotion, skill `cartoon-3d-short`.
- Projet : `<chemin du projet>`.
- Chaque vidéo a **son dossier** `shorts/<nom>/` (FICHE.md, SCRIPT.md, PUBLICATION.md, voice/, audio/, miniatures/,
  shots.json, export/). Son code est dans `src/videos/<nom>/`. La liste des vidéos est dans `shorts/README.md`.
- **Durée : 61 à 70 s** (plus d'une minute pour la rémunération TikTok).

## 2. Le présentateur (dans CHAQUE vidéo)
- Look : <coiffure, couleur, lunettes, tenue, peau> (`PRESENTER_V2` dans `Crayon3D.tsx`, planches `PresenterBody` /
  `PresenterBust`). Son visage, sa coiffure et ses lunettes ne changent jamais dans une vidéo.
- Il peut jouer un rôle : on l'habille pour le rôle (tenue complète : un alpiniste a doudoune, sac, baudrier, piolet), sans
  toucher à son visage.
- Il n'est pas forcément le héros : un vrai héros a son propre personnage, le présentateur joue à côté.
- Joyeux et expressif (sourire, rire, choc, nervosité, soulagement). Jamais sévère, jamais un œil à moitié fermé.
- La voix off, c'est lui, sur un seul ton : <outil et nom de la voix>.
- Ses lèvres bougent seulement quand il parle à quelqu'un ou au spectateur ; en voix off, bouche fermée.

## 3. L'ordre de travail (à respecter, sans sauter d'étape)
1. **Sujet** : une histoire vraie et visuelle. Faits et sources dans SCRIPT.md.
2. **Texte** : l'auteur l'écrit ou on le propose. On attend **son OK sur le texte**.
3. **Découpage plan par plan** dans SCRIPT.md, **envoyé à l'auteur ; on attend son OK AVANT de demander la voix.**
4. **Voix** : l'auteur envoie le mp3. Minutage des mots avec Whisper → words.json. Nombres en toutes lettres, jamais `[whispers]`.
5. **Montage 3D** calé sur les mots.
6. **Contrôle** : textures, objets qui traversent, cadrages, mise au point sur le sujet, mains (2 par perso).
7. **Aperçu léger** (`--scale 0.5`, moins de 30 Mo) envoyé à l'auteur. **La 2K seulement après son OK explicite.**
8. **2K** : 1440x2560 CRF 16, `short_qa.py`, miniatures, PUBLICATION.md, FICHE + README, suppression des aperçus, commit.
9. **Après chaque vidéo** : on ajoute ici et dans le skill les remarques de l'auteur.

## 4. Le script
- Les 1-3 premières secondes : une image concrète, déjà en mouvement, qui pose une question.
- Une relance entre 4 et 12 s, puis un rebondissement toutes les 4 à 8 s. La chute à la fin.
- Rythme 3,6 à 3,8 mots/s. Pas de date sauf si l'auteur en écrit une ; le contexte passe par l'action.
- Une liste se raconte d'un seul fil (« déjà… ensuite… et la dernière… »).
- Si l'auteur garde une scène inventée pour la viralité, on la garde (on peut le signaler une fois).

## 5. La mise en scène
- Chaque action dite est **montrée** comme une petite scène. Un objet nommé est en main dans les plans où il s'applique.
- Objets importants en vraie 3D, **vraiment tenus**. Jamais d'objet qui flotte, jamais un perso entre la caméra et l'objet
  dont on parle, jamais un perso qui traverse un meuble.
- Figurants variés : peaux, âges, coiffures, tenues, silhouettes. Personnages importants au look qui ressort.
- Un perso n'apparaît jamais d'un coup. Un perso vu de dos a un vrai dos.
- La caméra bouge tout le temps, glisse plutôt que couper au même endroit, dézoome pour les situations d'ensemble.
- Toute lumière vient d'une source visible. Effets **légers et propres**.
- Fin : coupe nette ~1 s après l'arrivée sur l'affiche « LIKE et ABONNE-TOI ! ».

## 6. Textes à l'écran
- Sous-titres style TikTok dans chaque vidéo (`CaptionsTikTok.tsx`, y = 0,69).
- Pas de gros texte au début, pas de textes d'accentuation. Seulement des étiquettes qui expliquent (faits vérifiés),
  jamais sur un visage, jamais au-dessus de y = 0,16.

## 7. Le son
- Musique originale et bruitages synthétisés. Master -15 LUFS, crête ≤ -1 dBTP. Bruits de foule discrets.
- Le son est refait à chaque changement de minutage de l'image.

## 8. Sécurité et habitudes
- Télécharger un fichier : demander à l'auteur à chaque fois.
- Ne jamais publier une vidéo à sa place.
- Modèles 3D, clips et musiques de tiers : vérifier la licence, créditer si besoin, ne jamais les mettre dans un dépôt public.

---

## Historique des retours
<!-- Une section par vidéo : « Retours sur l'aperçu vN (date) », chaque remarque puis la règle qui en découle. -->
