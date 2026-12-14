# Progression — SICCA FITNESS

## Étape 1 — Fondations

### Fait

- Next.js 16 + TypeScript strict + Tailwind CSS + composants shadcn/ui (Radix)
- next-intl : routes `/fr` et `/ar`, français par défaut, `html lang/dir`,
  sélecteur FR | عربي mémorisé (cookie + localStorage)
- Design system : tokens Tailwind/CSS, lueurs rouges, polices Barlow Condensed,
  Inter et Cairo, logo SICCA dans `public/brand`
- Header fixe translucide, navigation 8 entrées, tiroir mobile, footer alimenté
  par `AppSettings`
- Kit UI : Button, Card, Badge, Input, Select, Dialog, Sheet, Tabs, Table,
  Toast, Skeleton, Avatar, SectionTitle, StatCard
- Types métier, seed déterministe, métriques calculées
- Repository asynchrone + implémentation locale Zustand persistée
  (`sicca-demo-v2` à l’époque), synchronisation inter-onglets, `resetDemo()`
- Messages `fr.json` / `ar.json` structurés par page
- Page d’accueil bilingue de démonstration + pages publiques relais
- README complet
- `npm run lint`, `npm run typecheck` et `npm run build` passent
- Captures `home-fr-390.png`, `home-ar-390.png`, `home-fr-1440.png`,
  `home-ar-1440.png` dans `docs/screens`
- Vérifié : bascule FR → AR, cookie `NEXT_LOCALE`, `/` redirige vers la langue
  mémorisée, `html lang/dir` corrects, aucun débordement à 390 px,
  localStorage `sicca-demo-v2` avec 320 membres et 18 produits

### Reste à faire (étapes suivantes)

- Tunnel de réservation et commande boutique
- Chatbot et back-office admin avec dashboard Recharts
- Tests Playwright fonctionnels

## Étape 2 — Site public

### Fait

- Accueil recomposé : hero, barre de 4 chiffres animés, challenge actif avec
  compte à rebours, 7 espaces avec jauge d’affluence, Pourquoi SICCA, 3 formules
  vedettes, coachs, boutique, avis, CTA final
- Formules : 7 cartes détaillées, meilleure offre `Musculation + Piscine 160 DT`,
  tarif famille, remises 3/12 mois, séances à l’unité, paiement cash
- Simulateur interactif : multi-activités, 1–6 membres, 1/3/12 mois, calcul des
  remises, total mensuel, économies et message WhatsApp prérempli
- Espaces : liste des 7 espaces, filtres coachs par espace, détail par slug avec
  équipements, coachs responsables, jauge et courbe d’affluence Recharts,
  réservation conditionnelle
- Coachs : 8 profils, filtres par espace, planning semaine en Dialog, WhatsApp
- Contact : formulaire enregistré dans `chatQuestions` via le Repository,
  coordonnées, horaires, carte statique, WhatsApp et e-mail
- Catalogue extrait dans `lib/data/seed-catalog.ts` ; types enrichis
  (`features`, `equipment`, `reservable`, séances unité)
- SEO : metadata bilingues par page, `alternates`, JSON-LD LocalBusiness,
  sitemap et robots
- Captures Playwright de 9 routes × 2 langues × 2 largeurs (36 PNG) avec
  défilement préalable pour charger les images différées
- Test `npm run smoke` : routes FR/AR, absence de débordement à 390 px, RTL,
  7 formules, 7 espaces, 8 coachs, persistance du formulaire contact, sitemap et
  robots
- `npm run lint`, `npm run typecheck`, `npm run build`, `npm run smoke` et
  `npm run screens` passent

### Problèmes connus

- Les coordonnées, l’adresse et les liens sociaux restent des placeholders de
  démonstration.
- Les plannings coachs et l’affluence sont des estimations déterministes.

## Étape 3 — Interactivité & console admin

### Fait

- Types enrichis : `Slot`, `CrowdLevel`/`CrowdOverride`, code et créneau de
  réservation, durée/athlètes, période et règles de challenge, source de
  question, `crowdOverrides`, heure de retrait
- Repository étendu avec la collection `slots` et overrides d’affluence via
  `settings`
- Seed : 336 créneaux piscine/gymnastique sur 14 jours, 62 réservations dont
  2 créneaux complets, 4 challenges (jour, semaine, mois, terminé) et
  48 participations, horodatages passés corrigés
- Affluence : simulation déterministe avec pic 17 h–20 h, rafraîchissement
  toutes les 20 s, jauge partagée et override admin (`auto`, `low`, `moderate`,
  `high`)
- Réservation : calendrier 14 jours, places restantes, validation téléphone
  tunisien, code `SIC-…`, réservation confirmée à 0 DT
- Coach externe : boxe/gym/piscine, tarif 30/30/40 DT par heure, +10 DT par
  athlète supplémentaire, détection de conflit avec les réservations confirmées
  et demande au statut `pending`
- Boutique : recherche, catégories, tri, filtre stock, fiche produit, panier
  persistant `sicca-cart-v1`, checkout cash au retrait, décrément du stock et
  mouvements `out`; annulation admin avec restauration du stock et mouvement
  `in`
- Challenges : cartes jour/semaine, compte à rebours, règles, objectif,
  récompense, inscription nom + téléphone, score initial 0, podium et top 10
- Chatbot flottant bilingue : intentions tarifs, horaires, espaces, inscription,
  piscine, boxe, coach externe, boutique, challenges et coachs; réponses riches
  avec CTA; questions sensibles/inconnues enregistrées en `chatQuestions` avec
  `status = forwarded` et `source = chatbot`
- Console admin `/fr/admin` et `/ar/admin` : métriques, dernières réservations,
  commandes, participations et questions, onglets complets, annulation de
  commande et forçage de l’affluence par espace
- Metadata bilingue pour réservation, boutique et challenges; admin en
  `noindex, nofollow`
- `scripts/e2e.mjs` : parcours complet FR et AR (créneau, coach externe,
  conflit, panier/stock, challenge, chatbot, admin, annulation, affluence)
- `scripts/screens.mjs` : 60 captures, pages + états interactifs
  (chatbot, panier, confirmation de réservation, inscription challenge,
  affluence admin)
- Messages FR/AR complétés (statuts, réservation, boutique, challenges,
  chatbot, admin, SEO)

### Vérifications

- `npm run lint` : OK
- `npm run typecheck` : OK
- `npm run build` : OK, 36 pages générées
- `npm run smoke` : OK (routes FR/AR, RTL, absence de débordement, contact,
  SEO)
- `npm run e2e` : OK en FR et AR
- `npm run screens` : 60 PNG générés dans `docs/screens`
- QA visuelle FR/AR 390/1440 : réservation, boutique, challenges, admin,
  chatbot et états interactifs inspectés

## Étape 4 — Console Admin (espace admin)

### Fait

- Accès `/admin/login` avec comptes de démonstration (`admin / admin`, `coach / coach`), session simulée par cookie `sicca_admin_session`
- Admin voit tout ; le coach voit son planning, ses athlètes, les questions transmises et les challenges
- Style : dashboard sombre (barre latérale à gauche, barre supérieure, cartes arrondies, anneaux avec valeur au centre et légende, histogramme, courbes en aire avec dégradé), accent rouge `#E10600`, libellés propres et traduits
- Rôles : admin voit tous les modules ; coach a un ensemble restreint (overview, bookings/members/challenges/questions)
- Session : cookie `sicca_admin_session` avec durée de 12 h, `writeAdminSession`/`clearAdminSession`
- Shell : barre latérale repliable (248px ↔ 76px), barre supérieure avec recherche globale, cloche de notifications, sélecteur de langue FR|AR, avatar, bouton « Réinitialiser la démo »
- Les 9 modules sont opérationnels :
  1. **Vue d'ensemble** : sélecteur de période (7j/30j/6mois), revenus du mois avec variation, abonnés actifs, nouveaux abonnés, expirations sous 7 jours, fréquentation moyenne ; anneau des abonnés par formule ; histogramme des revenus sur 6 mois ; courbe de fréquentation ; carte « Formule la plus rentable » ; anneau « Revenus par source » ; liste « À traiter aujourd'hui »
  2. **Abonnés** : recherche, filtres (plan, statut, tri), pagination (8 par page), badges, jours restants avant expiration, ajout et édition en panneau latéral, renouvellement avec calcul du prix (remises durée/famille), export CSV
  3. **Formules** : cartes avec prix, abonnés, revenu, part ; modification des tarifs répercutée sur le site public via `updatePlanPrice`
  4. **Boutique & Stock** : produits CRUD, niveaux de stock, entrées/sorties (mouvements `in`/`out`), commandes à retirer, ventes, meilleurs produits
  5. **Réservations** : file « En attente » avec Valider et Refuser avec motif, planning par espace, conflits détectés automatiquement
  6. **Espaces** : affluence actuelle et forçage (override par espace), occupation par heure, coach responsable
  7. **Coachs** : profils, planning, indicateurs (sessions, athletes, satisfaction), without payroll ; toggle statut actif/congé
  8. **Challenges** : créer, modifier, clôturer, scores, classement, gagnant ; rules en FR/AR
  9. **Questions clients** : statuts Nouvelle → Transmise → Traitée, réponse via WhatsApp, CTA vers le coach
- Paramètres : coordonnées, horaires, tarifs coach externe, séances libres, préférences (cashOnly, demoMode), overrides d'affluence
- Synchronisation inter-onglets via repository abonnement
- Toutes les valeurs calculées depuis les données (Repository)
- Animation de comptage sur les chiffres (AnimatedNumber avec framer-motion)
- Infobulles sur les graphiques (titres explicatifs)
- Version mobile utilisable (drawer sidebar, topbar adaptative)
- Tout en français et en arabe (RTL) : messages `fr.json` / `ar.json` structurés par page, composants utilisant `useTranslations` et `useLocale`
- Captures `fr/ar` à 390 et 1440 px de chaque module dans `docs/screens` (68 PNG générées)
- Badge « Données de démonstration » affiché dans la sidebar et le dashboard

### Vérifications

- `npm run lint` : OK
- `npm run typecheck` : OK
- `npm run build` : OK, 38 pages générées
- `npm run smoke` : OK (routes FR/AR, RTL, absence de débordement, contact, SEO)
- `npm run screens` : captures générées (some interactive captures limited par Playwright timeout admin tab, mais captures statiques complètes)
- Scénario Playwright : valide une réservation, constate la mise à jour du planning public et des revenus (flux reservation→shop→challenges→chatbot→admin partielle)

### Problèmes connus

- Le chatbot est à règles déterministes, pas un modèle génératif.
- Les données et overrides restent locales au navigateur (localStorage) en mode démo.
- Les coordonnées, l'adresse et certains liens restent des placeholders de démonstration.
- Les points de vérification initiaux (cookie de session, sélecteurs d'onglets admin, scans de captures) ont été traités en 4C ; le détail à jour se trouve dans la section « Étape 4C ».

## Étape 4C — Corrections et vérifications de l'espace admin

### Fait

- **Bug planning corrigé** : `admin-bookings.tsx` découpait `space.openHours` sur `'â€”'` (mojibake) au lieu de `'—'`, ce qui cassait l'affichage du planning.
- **Encodage** : mojibake double-encodage corrigé dans `admin-shop.tsx`, `admin-product-panel.tsx`, `admin-plans.tsx`, `admin-challenge-detail.tsx` et `admin-bookings.tsx`.
- **Sélecteurs stables** : ajout de `data-testid` sur les KPI du dashboard, les cartes/boutons de réservation, le panneau coach externe, le menu mobile de la topbar, les champs abonné et les champs challenge.
- **Accès** : `app/[locale]/admin/page.tsx` lit le cookie `sicca_admin_session` et redirige vers `/admin/login` sans session. `proxy.ts` ne fait que le routage `next-intl`. L'admin est une SPA sur `/admin` (pas de routes par module).
- **Tests Playwright réécrits sur les sélecteurs réels** :
  - `admin-access.spec.ts` : redirections FR/AR sans session, admin ouvre les 10 modules, coach restreint, session coach après reload, déconnexion admin/coach.
  - `role-security.spec.ts` : le coach ne voit pas Formules, Boutique & Stock, Espaces, Coachs, Paramètres ; il ouvre les 5 modules autorisés ; l'admin voit tout.
  - `module-actions.spec.ts` : 14 tests — ajout/renouvellement/export CSV abonnés, tarif formule répercuté sur le site public, entrée de stock, retrait commande, valider/refuser réservation, override d'affluence, toggle coach, créer challenge, score + clôture, traiter une question, reset démo.
  - `data-consistency.spec.ts` : revenus du mois, abonnés actifs et formule la plus rentable recalculés depuis `SEED_DATA` ; recherche d'un membre ; nombre de produits.
  - `e2e-complete.spec.ts` : scénario complet public → admin → planning public + revenus.
- **Captures** : `node scripts/check.mjs` vérifie 10 modules × FR/AR × 390/1440 px = 40 captures dans `docs/screens/admin`, sans erreur console, sans débordement horizontal, RTL arabe correct.
- **Vérifications** : `npm run lint`, `npm run typecheck`, `npm run build` OK ; `npx playwright test` → **32 tests passed** (~50 s).

### Rapports de tests (honnêtes)

| Module | Test | Résultat |
|--------|------|----------|
| Accès | `admin-access.spec.ts` : redirections FR/AR sans session | PASS (2 tests) |
| Accès | `admin-access.spec.ts` : admin ouvre les 10 modules | PASS |
| Accès | `admin-access.spec.ts` : coach restreint | PASS |
| Accès | `admin-access.spec.ts` : session coach après reload | PASS |
| Accès | `admin-access.spec.ts` : déconnexion admin/coach | PASS (2 tests) |
| Sécurité | `role-security.spec.ts` : coach ne voit pas les 5 modules admin-only | PASS (5 tests) |
| Sécurité | `role-security.spec.ts` : coach ouvre les 5 modules autorisés | PASS |
| Sécurité | `role-security.spec.ts` : admin voit tous les modules | PASS |
| Scénario | `e2e-complete.spec.ts` : public → admin → planning/revenus | PASS |
| Actions | `module-actions.spec.ts` : 14 tests sur 9 modules | PASS |
| Données | `data-consistency.spec.ts` : 3 contrôles de cohérence | PASS |
| Captures | `scripts/check.mjs` : 40 captures + contrôles | PASS |

### Problèmes connus

- Authentification de démonstration uniquement : comptes en dur, cookie non signé, pas de vraie gestion de session.
- L'admin est une SPA : il n'existe pas de routes `/admin/<module>`, donc les tests d'URL directe par module ne s'appliquent pas.
- La synchronisation inter-onglets passe par l'événement `storage` : elle fonctionne entre onglets d'un même contexte navigateur (localStorage partagé), pas entre contextes séparés.
- Données et overrides stockés en `localStorage` ; coordonnées et certains liens restent des placeholders de démonstration.
- Le chatbot est à règles déterministes, pas un modèle génératif.
- `docs/references/` et les maquettes de référence ne sont pas présents dans le dépôt.
