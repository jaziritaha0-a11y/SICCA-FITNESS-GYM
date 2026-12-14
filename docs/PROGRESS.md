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

### Problèmes connus

- La console admin est volontairement sans authentification en mode
  démonstration.
- Le chatbot est à règles déterministes, pas un modèle génératif.
- Les données et overrides restent locaux au navigateur (localStorage).
- Les coordonnées, l’adresse et certains liens restent des placeholders.
