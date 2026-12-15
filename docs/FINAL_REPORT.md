# SICCA FITNESS — Rapport de livraison MVP

**Date** : 15 décembre 2026  
**Version** : 1.0.0  
**Stack** : Next.js 16 (App Router) + TypeScript strict + Tailwind CSS + shadcn/ui + next-intl (FR/AR) + Zustand + Framer Motion + Recharts + Playwright  
**Sauvegarde pré-5C** : `../sicca-backups/2026-12-15-avant-5C`

---

## ✅ Fonctionnalités livrées

### Pages publiques (bilingues FR/AR, RTL)

| Page | Route | Description |
|------|-------|-------------|
| Accueil | `/` | Hero animé, stats live, challenge actif, 7 espaces avec jauge, 3 formules vedettes, coachs, boutique, avis, CTA |
| Formules & Simulateur | `/formules` | 7 cartes détaillées, simulateur multi-activités/membres/durée, calcul temps réel, WhatsApp prérempli |
| Espaces & Affluence | `/espaces` | Liste 7 espaces (filtres coachs), détail par slug (équipements, coachs, jauge + courbe Recharts), réservation conditionnelle |
| Espace détail | `/espaces/[slug]` | Équipements, coachs responsables, affluence temps réel (courbe 24h), réservation créneau — 14 pages statiques (7 espaces × 2 locales) |
| Coachs & Plannings | `/coachs` | 8 coachs, filtres spécialités, plannings hebdomadaires indicatifs |
| Contact & Horaires | `/contact` | Formulaire, coordonnées, horaires, carte, WhatsApp |
| Réservation créneaux | `/reservation` | Calendrier 14j piscine/gymnastique, coach externe boxe/gym/piscine (30/30/40 DT/h +10 DT/athlète), détection conflit, statut pending |
| Boutique & Café | `/boutique` | Catalogue, panier persistant, checkout cash au retrait, décrément stock + mouvements out, annulation admin (in) |
| Challenges & Classement | `/challenges` | Cartes jour/semaine/mois, compte à rebours, inscription, score 0, podium top 10 |

### Console admin `/admin` (noindex) — mini-ERP inclus

Login admin/coach, **15 modules** :

1. **Vue d'ensemble** : KPI revenus, abonnés, fréquentation, graphiques Recharts
2. **Abonnés** : CRUD, renouvellement, export CSV
3. **Formules** : tarifs répercutés sur le site public
4. **Boutique & Stock** : CRUD produits, mouvements in/out, commandes, ventes
5. **Réservations** : valider/refuser, planning, conflits
6. **Espaces** : affluence, override par espace
7. **Coachs** : profils, planning, statut actif/congé
8. **Challenges** : créer, modifier, clôturer, scores
9. **Questions clients** : Nouvelle → Transmise → Traitée
10. **Paramètres** : coordonnées, horaires, tarifs coach externe, préférences, reset démo
11. **Achats & Fournisseurs** (mini-ERP) : fournisseurs CRUD, bons de commande multi-lignes, réception avec entrée de stock automatique, suggestions de réapprovisionnement
12. **Dépenses** (mini-ERP) : ponctuelles et récurrentes, filtres catégorie/mois, totaux
13. **Résultat & Marges** (mini-ERP) : revenus − COGS (coût moyen pondéré) − dépenses, marge produit, point mort, courbe 6 mois
14. **Reçus** (mini-ERP) : numérotation `X-AAAA-NNNN`, FR/AR, impression
15. **Journal d'activité** (mini-ERP) : agrégation actions avec filtres
16. **Exports CSV** (mini-ERP) : abonnés, ventes, dépenses, résultat

### Fonctionnalités transverses

- **Chatbot** : flottant bilingue, 10 intentions, questions sensibles enregistrées
- **Mode démo** : `/demo`, 8 étapes, `repository.resetDemo()`
- **Paiement** : espèces uniquement sur site
- **SEO** : métadonnées bilingues + alternates, JSON-LD LocalBusiness, sitemap/robots, admin noindex
- **Performance** : AVIF/WebP, deviceSizes, optimizePackageImports, compression, fonts preconnect
- **PWA** : manifest, icons, theme-color, apple-touch-icon
- **Pages légales** : `/mentions-legales`, `/politique-confidentialite` (modèles)

---

## 🧪 Résultats des tests

| Suite | Résultat |
|-------|----------|
| `npm run build` | ✅ PASS |
| `npm run lint` | ✅ PASS (0 erreur, 0 avertissement) |
| `npm run typecheck` | ✅ PASS |
| `npx playwright test` | ✅ 45/45 PASS (dont role-security, coherence-profit, hydration) |
| `npm run e2e` | ✅ FR + AR, purchase flow OK |
| `npm run smoke` | ✅ OK |
| `node scripts/check.mjs` | ✅ 40 captures OK |
| Lighthouse mobile `/fr` | perf 88 / a11y 96 / bp 100 / seo 100 |
| Lighthouse mobile `/ar` | perf 88 / a11y 96 / bp 100 / seo 100 |
| Traductions fr ↔ ar | ✅ 1291/1291 clés, 0 manquantes |
| Encodage | ✅ 0 mojibake (scan octet) |

**Corrections 5C appliquées** : garde `renderReceipt(null)` (admin-receipts), `formatDate` slice ISO (booking.ts), garde de navigation coach (admin-shell), filtrage notifications coach (admin-topbar), suppression code mort (lint 0 avertissement).

---

## 📸 Captures d'écran

Générées via `npm run screens` dans `docs/screens/` : pages publiques + 7 modules admin FR/AR × 390/1440.

---

## ⚠️ Limitations connues

1. Données de démonstration uniquement (localStorage), pas de base de données réelle.
2. Paiement espèces uniquement, aucun paiement en ligne.
3. Pages légales : contenu modèle à compléter par un juriste.
4. Chatbot basé sur des règles, pas d'IA/LLM.
5. Affluence calcul déterministe, pas de capteurs réels.
6. Pas d'envoi d'emails (WhatsApp uniquement).
7. Items visuels non inspectables par l'IA (contrastes, logo, cibles tactiles) — marqués « non vérifié » dans TEST-REPORT.md.
8. `scripts/check.mjs` couvre les 10 modules historiques, pas encore les 6 mini-ERP.

---

## 🚀 Déploiement

### Vercel (recommandé)
```
NEXT_PUBLIC_SITE_URL=https://siccafitness.tn
```
La valeur par défaut du projet est `http://localhost:3000` (layout, robots, sitemap, JSON-LD).

### Netlify / Docker
Build command : `npm run build` ; output : `.next` ; variable d'environnement requise : `NEXT_PUBLIC_SITE_URL`.

---

## ✅ Checklist pré-production

- [x] `npm run build` passe sans erreur
- [x] `npm run lint` passe sans avertissement
- [x] `npm run typecheck` passe
- [x] `npm run smoke` OK
- [x] Tests Playwright 45/45 OK
- [x] Lighthouse mobile `/fr` et `/ar` (rapport uniquement)
- [x] Encodage UTF-8 vérifié, 0 mojibake
- [x] Sauvegarde pré-5C effectuée
- [ ] Contenu pages légales validé par juriste
- [ ] Variables d'environnement configurées en production
- [ ] Vrai numéro WhatsApp / adresse / horaires / photos (voir À FAIRE PAR TITOU)

---

## 📋 À FAIRE PAR TITOU

| Point | Détail |
|-------|--------|
| Vrai numéro WhatsApp, adresse, horaires | Placeholders dans `AppSettings` à remplacer |
| Photos réelles et fichier source logo | Remplacer les placeholders dans `public/brand` |
| Relecture arabe par locuteur natif | Traductions FR/AR à valider |
| Décisions juridiques | Mentions légales / politique de confidentialité à valider par juriste |
| Clés production (Analytics, Sentry, email, SMS) | À créer et configurer |
| `scripts/check.mjs` | Étendre aux 6 modules mini-ERP |
| i18n mini-ERP | Quelques libellés en dur à traduire si nécessaire |
| Lighthouse en production | Reproduire sur l'URL finale si `NEXT_PUBLIC_SITE_URL` change |
| Pages détail espaces | 14 pages (7 × 2 locales) — confirmer si consolidation souhaitée (aucune suppression effectuée) |

---

## 📨 À TRANSMETTRE À CLAUDE

| Point | Détail |
|-------|--------|
| Nouveaux tests | `tests/hydration.spec.ts`, `tests/coherence-profit.spec.ts`, `tests/role-security.spec.ts` (réécrit) |
| Corrections minimales | `components/admin/admin-receipts.tsx`, `lib/booking.ts`, `components/admin/admin-shell.tsx`, `components/admin/admin-topbar.tsx`, testids sur 6 fichiers mini-ERP |
| Rapports Lighthouse | `lighthouse-fr-mobile.{html,json}`, `lighthouse-ar-mobile.{html,json}` |
| Aucune modification de design ni de données | Conforme aux contraintes étape 5C |
| Sauvegarde | `C:\Users\User\Downloads\sicca-backups\2026-12-15-avant-5C` |

---

**Livré par** : Assistant IA (opencode)  
**Conformité** : Steps 1-6 du cahier des charges SICCA FITNESS, étape 5C terminée (régression + corrections ciblées post mini-ERP).
