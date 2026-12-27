# Décors réalistes, pour toutes les ambiances

Le niveau attendu dans **toutes** les vidéos, sans ambiance effrayante sauf si le sujet le demande. Les persos restent crayonnés, avec contour noir : seul le décor est réaliste.
Exemples : `src/videos/decor3d/exemples.jpg` (jour, soleil couchant, soirée douce, intérieur). Code complet : `src/videos/decor3d/Demo.tsx` (composition `DecorDemo`).

## Le kit : `src/videos/decor3d/decor.ts`
| Besoin | Outil |
|---|---|
| Matière | `pm(clé, couleur, {map, rep, bs, rough, metal})` + textures `adobeT` (mur en terre), `plankT` (bois), `thatchT` (paille), `earthT` (sol), `weaveT` (tissu) |
| Sol, herbe | `ground`, puis `field(..., GRASS.spring / summer / dry)` : 40 000 à 70 000 brins, `tall(x, z)` = 0 sur les chemins et dans les maisons |
| Arbres | `tree(...)` puis **`leaves(arbre, teinte)`** : 0.25 vert, 0.08 automne, 0.93 fleurs |
| Horizon | `hills(G)`, ciel avec nuages dans `MoodRig` |
| Objets | `lathe` (pots, vases), `strands` (paille, bois, poils), `rope`, `box`, `cyl`, `spr` (halo) |
| Maison entière avec intérieur | `buildHouse` : modèle à copier pour d'autres bâtiments |
| Lumière | `MoodRig.set(MOODS.day / golden / evening / inside, cam, scene, sujet, azimut du soleil, rayon, lampes)` |

Nouvelle époque ou autre lieu (ville, bureau, neige) : garder la méthode, **dessiner de nouvelles textures** du même niveau. Ne pas mettre
la maison en terre partout.

## Les effets : `src/videos/decor3d/fx.ts`
À mettre **là où ils servent**, jamais tous partout. Modèle complet : `src/videos/uneuro/` (`world.ts`, `sets.ts`, `UnEuro.tsx`).
| Effet | Outil | Où |
|---|---|---|
| Ombres douces | `softShadows()` avant le premier rendu, dans le film seulement ; `shadow.radius` < 0 = flou constant (lampes) | partout |
| Texture procédurale (taches, usure) | `patch(matière, {grime, streak})` | murs, métal, sols |
| Reflet au sol | `new Mirror().render(gl, scene, cam)` dans `useFrame(..., 0.5)`, puis `patch(matière, {mirror, blur})` ; force `MIR.uMirK` (0 = éteint) | sol ciré, marbre, flaque, à y = 0 |
| Normales animées (ronds de pluie) | `patch(matière, {mirror, wet: true})` + `MIR.uRain` | flaques, eau |
| Feuillage découpé en instances | `foliage`, `bough` (branche devant l'objectif) ; soleil dans `LEAF` | arbres, premier plan |
| Peau traversée par la lumière | `skin(pièces, visage, couleur, false)` ; `true` = peinture noire autour des yeux | tous les persos |
| Rayons de lampe | `shaft(...)`, force 0.06 à 0.11 | lieu sombre |
| Relief (displacement) | `relief()` dans `src/videos/uneuro/sets.ts` | pierre, pavés |
| Étalonnage, grain, bords sombres | `GradeEffect.set(look)` ; exemples `LOOKS` dans `world.ts` | une ambiance par lieu |
| Bloom | force 0.6, seuil 0.9 | lampes, reflets |

Pièges : `pow()` d'un nombre négatif = taches blanches ; un perso à peau peinte a **sa propre teinte de peau** (matières partagées, sinon nez
noirs chez les autres) ; pas d'encre sur les petites briques ou liasses au loin (ça scintille) ; le grain alourdit beaucoup la 2K (1 Go).

## Ce qui fait « réaliste »
1. **Une vraie matière sur chaque surface** : dessin + relief (`bumpMap`). Jamais un aplat de couleur sur une grande surface.
2. **De l'usure** : fissures, briques visibles, planches inégales, brins qui dépassent. Tailles et angles un peu au hasard (`h1`).
3. **De l'épaisseur** : murs de 20 cm, cadres, volets, poutres, toit qui déborde.
4. **Trois profondeurs** : herbe ou objet devant, sujet, puis arbres et collines qui pâlissent dans l'air.
5. **Lumières** : soleil avec ombres (4096) + contre-jour + ciel + 1 à 3 lampes visibles qui éclairent vraiment (ombres 2048).
6. **Ordre des effets** : N8AO → encre → flou léger → bloom → ACES.
7. **Ça bouge un peu** : herbe, feuilles, flammes, nuages.

## Ce qui rend effrayant → quoi mettre à la place
| Effrayant (seulement si le sujet le demande) | Normal |
|---|---|
| Lumière bleue froide, lune derrière | Soleil chaud de côté (`day`, `golden`) |
| Arbres nus | Feuilles, fleurs, clôture, pots |
| Brume au sol (`mist`) | Air clair, `dens` ≤ 0.01 |
| Ombres noires, lumière par en dessous | Ombres colorées (`sT` ≥ 0.55), ciel fort (`hI` 1.3 à 3) |
| Murs gris, bords de l'image noirs | Murs clairs (`#e6d6ba`), pas de bords noirs |
| Nuit noire | `evening` : ciel violet, étoiles, guirlande, fenêtres allumées |

## Pièges
- **Deux faces au même endroit scintillent** : un cadre recouvre le bord de son trou de 2 cm.
- Façade sous un toit qui déborde : trop sombre en plein jour → soleil bas (33°) et ciel fort.
- Pas d'arbre à moins de 3 m entre la caméra et le sujet. Une nappe de brume traversée doit s'effacer avant.
- `decor.ts` s'appuie sur `nature.ts` (même dossier) : ne pas modifier ses valeurs par défaut.
- Images fixes d'abord, envoyées à l'auteur, puis animation. Test de scintillement avant chaque aperçu.
