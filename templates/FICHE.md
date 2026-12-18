# Fiche vidéo — <TITRE DE TRAVAIL>

| | |
|---|---|
| **Statut** | 📝 Script · 🎙️ Voix · 🎬 Montage · ✅ Terminée · 📤 Publiée |
| **Sujet** | <une phrase : l'histoire vraie, la cause physique, l'effet> |
| **Créée le** | AAAA-MM-JJ |
| **Durée** | — s (— images à 30 i/s) |
| **Format final** | 1440x2560 (2K vertical), H.264 CRF 16, AAC 320 kb/s |
| **Langue** | Français |
| **Composition Remotion** | `<Nom>Short` (code : `src/videos/<nom>/`) |
| **Fichier final** | `shorts/<nom>/export/<Titre>_2K.mp4` |

## 0. Inspiration (vidIQ)
| Date | Recherche | Crédits | Vidéos qui explosent (titre · abonnés · vues · ×) | Ce qu'on en retient |
|---|---|---|---|---|
| | | | | |

## 1. Faits et sources
Faits complets + sources dans [SCRIPT.md](SCRIPT.md). Chiffres utilisés à l'écran : …

## 2. Script
- Texte validé + version ElevenLabs (tags) : [SCRIPT.md](SCRIPT.md) (— mots).
- Phrase signature de la chaîne (si tu en as une) placée à — s.

## 3. Voix
| | |
|---|---|
| Source | ElevenLabs v4, voix « … » — fichier d'origine `…mp3` |
| Fichier de travail | [voice/voice.wav](voice/voice.wav) — 48 kHz mono 16 bits, — s, — LUFS |
| Minutage | [voice/words.json](voice/words.json) (— mots) — Whisper `small` + [word_fixes.json](word_fixes.json) |
| Mots clés | « … » — s · … |

## 4. Découpage
| # | Temps | Décor | Lumière | Ce qu'on voit |
|---|---|---|---|---|
| 1 | | | | |

## 5. Textes à l'écran
**Sous-titres** : style TikTok depuis `voice/words.json` (`src/components/CaptionsTikTok.tsx`), 1-3 mots, mot fort en noir sur cartouche blanc, y = 0,69.
**Textes « boom »** : …
**Étiquettes d'info** : …

## 6. Son
- Script : `audio/<nom>_audio.py` → [audio/](audio/)
- Mix : master -15 LUFS, crête ≤ -1 dBTP.

## 7. Rendu et contrôle qualité
- Commande : `npx remotion render src/index.ts <Nom>Short … --scale 1.3333333333333333`
- Contrôle : …

## 8. Publication
- Titres, descriptions, hashtags, commentaires à épingler (CTA) : [PUBLICATION.md](PUBLICATION.md) · Miniatures : [miniatures/](miniatures/)
- Commentaire épinglé : _à remplir_

| Plateforme | Date | Titre choisi | Miniature | Lien |
|---|---|---|---|---|
| YouTube Shorts | | | | |
| TikTok | | | | |
| Instagram Reels | | | | |

### Tests A/B (titre + miniature)
| Test | Version A | Version B | Ce qui est testé | Dates | CTR A | CTR B | Gagnant |
|---|---|---|---|---|---|---|---|
| 1 | | | | | | | |

## 9. Statistiques
| Plateforme | Vues J+1 | Vues J+7 | Vues J+30 | Rétention moy. | Likes | Commentaires | Abonnés gagnés |
|---|---|---|---|---|---|---|---|
| YouTube | | | | | | | |
| TikTok | | | | | | | |

## 10. Historique des versions
| Version | Date | Changements |
|---|---|---|

## 11. Notes pour les prochaines vidéos
- …
