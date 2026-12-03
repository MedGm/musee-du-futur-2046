# Conforme by design — Dossier de rendu (TryCatch)

> Source du PDF (4 pages max). Exporter : `pandoc docs/conforme/rendu.md -o conforme-trycatch.pdf` (ou impression navigateur).
> TODO(C/D) avant dépôt : remplacer `~team4`, l'email de contact, ajouter les captures, vérifier la garantie du transfert vers OpenAI.

## 1. Accès pour le jury

- **Site** : https://nuit-info.univ-brest.fr/~team4/
- **Statistiques (lecture publique, sans compte)** : https://nuit-info.univ-brest.fr/~team4/#/stats
- **Page proposée pour la visite témoin** : https://nuit-info.univ-brest.fr/~team4/#/fiche/base-lunaire-2041
  → elle apparaît dans « Dernières pages vues » de `/stats` dès la visite (bouton « actualisez cette liste »).
- **Documents** : `#/legal/mentions`, `#/legal/confidentialite`, `#/legal/traceurs`
- **Code source** : https://github.com/MedGm/musee-du-futur-2046 (fichiers cités entre parenthèses ci-dessous)

## 2. Registre des traitements (art. 30 RGPD)

Responsable : équipe TryCatch (étudiants UBO), contact : `<email équipe>`. Hébergement : UBO, Brest (France).

| # | Traitement | Données | Finalité | Base légale | Durée | Destinataires | Code |
|---|---|---|---|---|---|---|---|
| 1 | Mesure d'audience | page (`#/…`), date-heure, `visit_hash` = SHA-256(IP + user-agent + sel aléatoire du jour) | Compter visites et fiches les plus vues | Intérêt légitime 6.1.f | 30 j, purge auto | Équipe ; agrégats publics | `api/hit.php`, `api/lib/visit.php` |
| 2 | Livre d'or | pseudo facultatif, message, date, origine (web/MCP) | Exposer les messages des visiteurs | Consentement 6.1.a (publication volontaire) | 12 mois max | Public | `api/guestbook.php` |
| 3 | Journal Data Detective | décision, motif, classements avant/après, date | Traçabilité des corrections | Intérêt légitime 6.1.f | 12 mois max | Public | `api/decisions.php` |
| 4 | Questions IA (Chrono, croupier) | texte de la question, salle/fiche | Générer une réponse | Intérêt légitime 6.1.f | Non conservé | OpenAI (USA), sous-traitant | `api/chrono.php`, `api/croupier.php` |
| 5 | Anti-abus | compteur de requêtes par `visit_hash` | Limiter spam / abus IA | Intérêt légitime 6.1.f | ≤ 10 min | — | `api/lib/visit.php` |

Stockage local navigateur (art. 82, exemption « service expressément demandé ») : `musee.tokens`, `musee.secret`, `musee.chrono` — jamais envoyés au serveur, effaçables depuis `#/legal/traceurs`.

## 3. Choix et justifications

### Mesure d'audience → exemptée, sans consentement

- **Rien n'est lu ni écrit sur le terminal** (aucun cookie, aucun `localStorage` pour l'audience) : l'article 82 ne s'applique pas ; on reste dans le cadre de la recommandation CNIL sur la mesure d'audience exemptée (finalité strictement limitée à la mesure, données non recoupées, pas de suivi inter-sites).
- **L'IP n'est jamais stockée** : seul un hash salé est conservé ; le sel est aléatoire, régénéré chaque jour, et le sel de la veille est détruit → impossible de relier deux journées ou de retrouver une IP.
- Conservation 30 jours (purge automatique), statistiques **publiques** : le visiteur voit exactement ce qui est mesuré.

### Partage → simples liens, sans consentement

- Mastodon, Bluesky, LinkedIn : liens `<a href>` vers leurs pages de partage. **Aucun script, iframe, image ou bouton tiers** n'est chargé : aucun traceur, le réseau n'est contacté que si l'utilisateur clique. + « Copier le lien » et partage natif du système.

### Privacy by design (art. 25)

- Police, images et scripts auto-hébergés (pas de Google Fonts / CDN / YouTube).
- Appels IA faits **depuis le serveur** : le navigateur ne contacte jamais le fournisseur d'IA ; clé API hors `public_html`.
- Minimisation : pas de compte, pas d'email demandé, pseudo facultatif, avertissement avant toute saisie envoyée à l'IA.

## 4. Preuves

- **Capture 1** — onglet Réseau des DevTools sur le hall, la frise et une fiche : toutes les requêtes vers `nuit-info.univ-brest.fr` (aucun autre domaine).
- **Capture 2** — Application → Cookies : vide. Local Storage : uniquement les 3 clés déclarées.
- **Capture 3** — `/stats` après la visite témoin : la page apparaît dans « Dernières pages vues ».
- **Capture 4** — table `hits` dans phpMyAdmin : colonnes `day, path, visit_hash, created_at`, aucune IP.
