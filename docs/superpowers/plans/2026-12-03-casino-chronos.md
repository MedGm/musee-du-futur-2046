# Casino Chronos Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Page `#/casino` avec « Vrai ou Bluff » (IA qui bluffe), « Main du Futur » (cartes, combos poker, Une 2046 écrite par l'IA) et 8 références casino, pour le défi CGI.

**Architecture:** Logique de jeu pure et testée (`client/src/lib/cards.js`, `api/lib/bluff.php`) ; IA côté serveur via `llm_chat()` avec repli ; composants React sous `client/src/components/Casino/`.

**Tech Stack:** React 19 + Vitest, PHP 8.4, OpenAI via `api/lib/llm.php`, Web Audio API, `html-to-image` (bundlé, aucun appel tiers).

**Spec:** `docs/superpowers/specs/2026-12-03-casino-chronos-design.md`

## Global Constraints

- Aucun argent réel ; tout jouable au clavier ; résultats en `aria-live` ; `prefers-reduced-motion` respecté ; sons coupés par défaut.
- Données envoyées à l'IA : titres/années/résumés de fiches uniquement.
- Nouvelles clés localStorage `musee.sound`, `musee.konami`, `musee.bluff` déclarées dans `Traceurs.jsx`.
- Jetons : portefeuille existant `client/src/lib/roulette.js` (`getTokens`, `spendToken`) + nouvelle `addTokens(n)`.

## Review Focus

- Donne de bluff falsifiée/expirée renvoyée au serveur → 422, aucun gain (test PHP Task 1).
- Mise supérieure au solde ou main de < 5 cartes → bouton désactivé, aucun jeton perdu (test JS Task 2/3).
- IA indisponible → repli scripté pour croupier, explication et Une (test PHP Task 1).
- Konami rejoué le même jour → aucun jeton (test JS Task 4).
- Réponse IA de la Une non JSON → repli Une scriptée (test PHP Task 3).

---

### Task 1: Vrai ou Bluff — API
**Files:** `api/lib/bluff.php`, `api/bluff.php`, `tests/api/test_bluff.php`
**Produces:** `bluff_rate(int $streak): float` (0 → 1/3, ≥3 → 1/2, ≤-3 → 1/4) ; `deal_sign(array $d, string $secret): string` / `deal_verify(string $tok, string $secret, int $now): ?array` (HMAC-SHA256, champ `exp`) ; `bluff_claim(bool $real, bool $bluff): string` (`'real'|'future'`) ; endpoint décrit dans la spec.
- [ ] Tests : taux par streak ; signature valide → données ; token modifié → null ; expiré → null ; `bluff_claim(true,false)==='real'`, `bluff_claim(true,true)==='future'`.
- [ ] RED → implémenter → GREEN → commit.

### Task 2: Vrai ou Bluff — UI
**Files:** `client/src/components/Casino/BluffTable.jsx`, `client/src/api.js` (+`bluffDeal(streak)`, `bluffResolve(deal, guess)`), `client/src/lib/roulette.js` (+`addTokens(n)`)
- [ ] Test vitest `addTokens` (+n, n≤0 ignoré). Commit.
- [ ] Table : donner, mise 1–3 (≤ solde), « Je te crois » / « Bluff ! », révélation + explication + lien fiche ; streak dans `musee.bluff`. Commit.

### Task 3: Main du Futur
**Files:** `client/src/lib/cards.js` (+test), `api/lib/future.php`, `api/future.php`, `tests/api/test_future.php`, `client/src/components/Casino/{FutureHand,Newspaper}.jsx`
**Produces:** `toCard(exhibit) → {id,title,year,suit:room,rank:decadeIndex 0..4,rarity:'commune'|'rare'|'légendaire'}` ; `evaluateHand(cards[5]) → {name, payout}` ; ordre/payout : Quinte temporelle 8, Couleur 6, Carré 5, Full 4, Brelan 3, Double paire 2, Paire 1, Carte haute 0 ; `future_fallback(array $exhibits, string $combo): array` ; `parse_front_page(string $raw): ?array` (exige `headline`,`body`).
- [ ] Tests JS : chaque combinaison ; ≠5 cartes → erreur. Tests PHP : parse JSON valide/ invalide/ dans ```json```, fallback contient les titres. RED → GREEN → commits (logique, API, UI).

### Task 4: Références casino
**Files:** `client/src/lib/konami.js` (+test), `client/src/lib/sound.js`, `client/src/pages/NotFound.jsx`, `client/src/components/Layout.jsx` (Tapis vert, Konami), renommage Salon VIP, `client/src/pages/Casino.jsx` (page, curseur, avatar, pile animée), route + nav.
**Produces:** `konamiStep(state, key) → {state, done}` ; `claimKonami(today) → boolean` (une fois par jour).
- [ ] Tests konami → commits par référence logique.

### Task 5: Conformité + guide jury + déploiement
- [ ] `Traceurs.jsx` : 3 nouvelles clés ; `docs/cgi/guide-jury.md` ; suites complètes vertes ; push ; `./deploy.sh team4` ; recette en ligne.
