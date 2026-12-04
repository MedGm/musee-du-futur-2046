# Défi Data Detective (BGH Experts & Conseils)

> Un résultat affiché, un contrôle de confiance : peut-on se fier au **Top 5 des inventions les plus visitées** ?

En ligne : [Statistiques](https://nuit-info.univ-brest.fr/~team4/#/stats) (Top 5 et contrôle) · [Journal des décisions](https://nuit-info.univ-brest.fr/~team4/#/confiance)

## Le résultat choisi

Le **Top 5 des fiches les plus visitées**, affiché sur la page Statistiques du musée, juste sous les chiffres de visite.
Il est calculé par le serveur (`api/stats.php`) à partir de la mesure d'audience maison (table `hits`, sans cookie ni outil tiers).

**Règle de calcul** (affichée telle quelle dans le contrôle) :
> Visites uniques : un visiteur compte une fois par fiche et par jour (recharger la page ne compte pas), sur les 7 derniers jours ;
> les fiches sont triées par nombre de visites, puis par ordre alphabétique en cas d'égalité.

## Le contrôle de confiance

Le bouton **« Peut-on s'y fier ? »**, sous le Top 5, ouvre une boîte de dialogue en 4 parties.

1. **Preuve visible**
   - la règle en une phrase ;
   - le tableau des données sources : une ligne par fiche et par jour, avec affichages, visites et anomalie éventuelle ;
   - un lien vers les données brutes en JSON (`api/stats.php?raw=exhibits`).

   Les identifiants des visiteurs ne quittent jamais le serveur : il n'envoie que des totaux.
2. **Rejouer une incohérence** : 3 scénarios au choix, chacun expliqué en une ligne. La détection tourne aussi sur les vraies données, et le résultat est affiché (« Sur les vraies données : … »).
3. **Comparaison** : le classement initial (comptage naïf) et le classement corrigé (la règle) côte à côte, puis :
   - un tableau fiche par fiche : rang initial, rang corrigé, changement (icône + mot : monte, descend, sort, entre…) ;
   - les changements en clair, par exemple « La fiche « CRISPR-Cas9 » passe de 5e à 2e. ».
4. **Décision tracée** :
   - deux boutons : **Accepter la correction** ou **Laisser à vérifier** ;
   - un motif obligatoire, choisi dans une liste, avec une précision libre de 200 caractères au plus (obligatoire pour « Autre ») ;
   - l'envoi se fait par `POST api/decisions.php`, validé côté serveur et limité à 20 décisions par 10 minutes ;
   - le [journal](https://nuit-info.univ-brest.fr/~team4/#/confiance) liste la date, le scénario, le choix, le motif et le n°1 avant et après.

## Les 3 scénarios

Un scénario ajoute aux vraies lignes des lignes **marquées « rejoué »**. Elles restent dans le navigateur, ne sont jamais enregistrées et ne modifient pas les vraies données.

| Scénario | Explication affichée | Ce qui est rejoué | Correction appliquée |
|---|---|---|---|
| **Doublon** | La même visite est comptée plusieurs fois : un visiteur a rechargé la fiche. | Une fiche hors du Top affichée de nombreuses fois par **un seul** visiteur | On compte les visiteurs distincts, pas les affichages |
| **Donnée manquante** | Des visites pointent vers une fiche sans identifiant ou retirée de la collection. | Une fiche `piece-retiree-2019` absente de `exhibits.json` et une ligne `#/fiche/` sans identifiant | Les lignes sans fiche connue sont écartées |
| **Valeur incohérente** | Un compteur négatif ou une visite datée dans le futur. | Une visite datée dans 30 jours et un compteur négatif sur le n°1 | Les lignes incohérentes sont écartées |

Dans chaque cas, la fausse donnée prend la 1re place du classement naïf, puis disparaît du classement corrigé.

## Parcours du jury, pas à pas

Départ : [la page Statistiques](https://nuit-info.univ-brest.fr/~team4/#/stats), ou le lien « Statistiques » du menu.

1. Cliquer sur **« Peut-on s'y fier ? »** sous le Top 5. La règle et le lien vers les données brutes s'affichent.
2. Cliquer sur **« Rejouer ce scénario »**. « Doublon » est déjà coché ; on peut choisir les deux autres.
3. Lire la partie 3 : les deux classements côte à côte et les phrases « passe de … à … ».
4. Choisir un **motif** dans la liste.
5. Cliquer sur **« Accepter la correction »** ou **« Laisser à vérifier »**.

Pour vérifier : le lien **« Voir le journal des décisions »** affiche la décision et son motif en tête du journal.

**Au clavier seul**, le même parcours fonctionne :
- Tab jusqu'au bouton, puis Entrée ;
- le focus va sur le titre de la boîte de dialogue ;
- flèches pour changer de scénario, Tab et Entrée pour les boutons ;
- Échap ferme la boîte et rend le focus au bouton « Peut-on s'y fier ? ».

## Accessibilité

- **Boîte de dialogue** native (`<dialog>` ouvert en modal) : le focus reste dedans, Échap la ferme, le focus revient au bouton qui l'a ouverte.
- **Tableaux** : `<caption>`, `<th scope="col">` et `<th scope="row">` (données sources, comparaison, journal).
- **Différences signalées autrement que par la couleur** :
  - dans la comparaison : icône et mot (▲ monte, ▼ descend, ✕ sort, ＋ entre, ≈ total corrigé, = inchangé) et phrases en clair ;
  - dans les données sources : colonne « Anomalie » écrite en toutes lettres (⚠ doublon, fiche inconnue, valeur incohérente) et badge « rejoué ».
- **Formulaire** :
  - libellés liés aux champs, compteur de caractères ;
  - une erreur annoncée (`role="alert"`) avec le focus mis sur le champ fautif ;
  - les messages de résultat sont annoncés (`role="status"`).
- Les scénarios sont des boutons radio regroupés dans un `<fieldset>` avec sa `<legend>`.

## Données personnelles (déclaré à A, Conforme by design)

- **Table `decisions`**, inchangée : `id`, `anomaly` (le scénario : « Doublon (rejoué) », « Donnée manquante (données réelles) »…), `action` (`apply` / `defer`), `reason` (libellé du motif + précision libre), `before_json` / `after_json` (deux Top 5 : identifiant de fiche + nombre), `created_at`.
  - Ni identifiant de visiteur ni adresse IP.
  - Le texte libre est nettoyé (balises retirées) et limité à 200 caractères.
- **Conservation : 12 mois.** Le journal n'affiche rien de plus ancien, et la purge automatique (`api/lib/retention.php`) supprime les lignes plus anciennes.
- Déjà déclaré :
  - dans la page [Confidentialité](https://nuit-info.univ-brest.fr/~team4/#/legal/confidentialite), ligne « Journal des décisions (Data Detective) » ;
  - dans `docs/conforme/rendu.md` : intérêt légitime (traçabilité), journal public, 12 mois.
- **Aucune clé `localStorage` ni `sessionStorage` ajoutée** par ce défi. L'envoi d'une décision apparaît dans le reçu de visite existant (« Décision envoyée au journal public », page Mes données).
- Rien de tiers dans le navigateur, aucune clé dans le code.

## Fichiers concernés

| Fichier | Rôle |
|---|---|
| `client/src/components/TrustCheck/TrustCheck.jsx`, `trust.css` | La boîte de dialogue « Peut-on s'y fier ? » |
| `client/src/lib/trust.js` | Règle, classements, détection, 3 scénarios, comparaison et phrases, liste des motifs |
| `client/src/lib/trust.test.js` | Tests : 3 scénarios, détection, comparaison, phrases |
| `client/src/pages/Stats.jsx` | Le Top 5 et le contrôle, dans le musée |
| `client/src/pages/Confiance.jsx` | Le journal des décisions |
| `api/stats.php` | Top 5 officiel et données sources (`?raw=exhibits`) |
| `api/decisions.php`, `api/lib/decisions.php` | Lecture du journal ; validation et enregistrement d'une décision |
| `tests/api/test_decisions.php` | Tests de la validation côté serveur |

## Tester

```bash
cd client && npx vitest run      # trust.test.js : 3 scénarios, détection, comparaison
php tests/api/run.php            # test_decisions.php : validation des décisions
```

Puis faire le parcours du jury au clavier seul, et vérifier que la décision apparaît dans le journal avec son motif.
