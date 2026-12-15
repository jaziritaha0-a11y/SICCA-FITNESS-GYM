# SICCA FITNESS — MVP bilingue

Application web premium pour la salle de sport **SICCA FITNESS** (Tunisie).
Site public bilingue français / arabe (RTL), thème sombre rouge, données de
démonstration déterministes et couche de données abstraite prête pour Supabase.

## Stack

- Next.js 16 (App Router) + TypeScript strict
- Tailwind CSS 3 + tokens CSS, composants shadcn/ui (Radix UI)
- next-intl (`/fr`, `/ar`, français par défaut)
- Zustand + persistance localStorage
- Recharts, Framer Motion, lucide-react
- Playwright (captures d'écran et parcours e2e)

## Installation

```bash
npm install
npx playwright install chromium
npm run dev
```

Le site est disponible sur `http://localhost:3000` et redirige vers `/fr`.
Le choix de langue est mémorisé dans le cookie `NEXT_LOCALE` et dans
`localStorage` (`sicca-locale`).

## Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Serveur de développement |
| `npm run build` | Build de production |
| `npm run start` | Serveur de production |
| `npm run lint` | ESLint |
| `npm run typecheck` | Vérification TypeScript |
| `npm run smoke` | Build requis puis test Playwright des routes, du RTL, du formulaire contact et du SEO |
| `npm run e2e` | Build requis puis parcours complet FR/AR : réservation, coach externe, boutique, challenge, chatbot, admin et affluence |
| `npm run screens` | Build implicite requis puis 60 captures Playwright (pages + parcours) |

### Captures

```bash
npm run build
npm run screens
```

Les PNG sont écrits dans `docs/screens/` pour chaque page, chaque langue et
chaque largeur :

- Pages : `home`, `formules`, `espaces`, `espace-musculation`, `coachs`,
  `contact`, `reservation`, `boutique`, `challenges`, `admin`
- Parcours : `chatbot`, `boutique-panier`, `reservation-confirmation`,
  `challenge-inscription`, `admin-affluence`
- `fr` et `ar`, largeurs `390` et `1440` : 60 captures au total

Exemple : `docs/screens/reservation-confirmation-ar-1440.png`.

## Architecture

```
app/[locale]/            Layout localisé (html lang/dir), accueil, pages publiques
  formules/              Tarifs, séances unité, simulateur
  espaces/[slug]/        Détail d’un espace, jauge et courbe d’affluence
  coachs/                Coachs, filtres et plannings
  contact/               Formulaire, coordonnées, horaires et carte
  reservation/           Créneaux piscine/gym et demande de coach externe
  boutique/              Catalogue, recherche, panier et retrait sur place
  challenges/            Défis, compte à rebours, classement et inscription
  admin/                 Console de démonstration (noindex)
components/
  layout/                Header fixe, footer, navigation, sélecteur FR | عربي
  home/                  Sections de la page d’accueil
  plans/                 Cartes de formules et simulateur
  spaces/                Cartes, détail, jauge et courbe d’affluence
  coaches/               Grille coachs et plannings
  contact/               Page contact
  booking/               Réservation de créneaux et coach externe
  shop/                  Cartes produit, fiche, panier et checkout
  challenges/            Cartes challenge, compte à rebours, classement
  chatbot/               Assistant flottant à règles bilingue
  admin/                 Vue d’ensemble, listes, annulation et affluence
  seo/                   JSON-LD LocalBusiness
  motion/                Wrapper Framer Motion
  sections/              En-têtes et gabarits de pages
  ui/                    Kit shadcn/ui : Button, Card, Badge, Input, Select,
                         Dialog, Sheet, Tabs, Table, Toast, Skeleton, Avatar,
                         SectionTitle, StatCard
i18n/                    Routing next-intl, navigation, request config
lib/
  data/                  Types, seed déterministe, metrics, Repository + impl. locale
  hooks/                 useDemoData, heure courante, tick d’affluence
  store/                 Données démo (`sicca-demo-v3`) + panier (`sicca-cart-v1`)
  occupancy.ts           Calcul d’affluence déterministe et overrides
  booking.ts             Téléphone, dates, créneaux, conflits et tarifs coach
  shop.ts                Stock, checkout, annulation et mouvements
  challenges.ts          Inscription, classement et score initial
  chatbot.ts             Détection d’intention FR/AR
  coach-schedule.ts      Planning hebdomadaire indicatif
  whatsapp.ts            Liens WhatsApp préremplis
messages/                fr.json / ar.json structurés par page
public/brand/            Logo SICCA (complet + marque)
docs/screens/            Captures de toutes les pages (FR/AR, 390/1440)
proxy.ts                 Middleware next-intl (Next.js 16)
app/sitemap.ts           Sitemap bilingue
app/robots.ts            Robots
tailwind.config.ts       Tokens du thème (couleurs, rayons, ombres, lueurs)
```

## Couche de données

Les écrans ne connaissent que l’interface `Repository` définie dans
`lib/data/repo.ts` :

```ts
import {repository} from '@/lib/data';

const members = await repository.members.list();
const snapshot = await repository.snapshot();
await repository.members.update('mem-001', {status: 'expired'});
const unsubscribe = repository.subscribe(() => {
  // rafraîchir un écran après une modification (ou un autre onglet)
});
await repository.resetDemo();
```

L’implémentation actuelle (`lib/data/local-repository.ts`) lit et écrit dans un
store Zustand persisté sous la clé versionnée **`sicca-demo-v3`**. Le panier
utilise une clé séparée, **`sicca-cart-v1`**, et se réhydrate dans
`AppProviders`.

- **Synchronisation inter-onglets** : l’événement natif `storage` réhydrate le
  store dans les autres onglets ; `repository.subscribe()` permet aux écrans de
  se rafraîchir sans connaître Zustand.
- **`resetDemo()`** : restaure le seed complet.
- Pour brancher Supabase plus tard, il suffira de créer une nouvelle
  implémentation de `Repository` et de changer l’export dans
  `lib/data/index.ts`, sans toucher aux écrans.

### Seed de démonstration

`lib/data/seed.ts` génère de façon déterministe (PRNG à graine fixe,
`0x51cca2026`, date de référence `2026-12-15`). Le catalogue éditorial
(formules, espaces, coachs) vit dans `lib/data/seed-catalog.ts` :

- 320 abonnés actifs répartis sur les 7 formules, dates sur 6 mois
- 7 espaces avec équipements bilingues et 8 coachs
- tarifs famille, remises 3/12 mois, séances à l’unité et overrides d’affluence
  dans `AppSettings`
- 18 produits avec stock et seuil d’alerte
- 60 commandes et 62 réservations, dont 2 créneaux complets de démonstration
- 336 créneaux piscine/gymnastique sur 14 jours (capacités 12 et 10)
- 4 challenges (jour, semaine, mois, terminé) et 48 participations
- 25 questions chatbot
- noms, téléphones et e-mails tunisiens variés

### Modifier les données

1. **En développement** : modifier `lib/data/seed.ts`, puis vider le
   localStorage ou appeler `repository.resetDemo()`.
2. **Sans toucher au code** : utiliser l’onglet DevTools > Application >
   Local Storage et supprimer la clé `sicca-demo-v3`, puis recharger.
3. **Réinitialiser depuis l’interface** : brancher un bouton sur
   `repository.resetDemo()` (déjà exposé).
4. **Tarifs, horaires, adresse, réseaux sociaux** : modifier
   `lib/data/default-settings.ts` (type `AppSettings`).
5. **Textes** : toutes les chaînes d’interface vivent dans
   `messages/fr.json` et `messages/ar.json`, structurées par page.

## Identité visuelle

- Fond `#0A0A0B`, surfaces `#121214` / `#1A1A1D`, bordures `#26262B`
- Accent rouge `#E10600` (survol `#FF2A1F`), lueurs rouges
- Titres Barlow Condensed, texte Inter, arabe Cairo (via `next/font`)
- Rayon de base 16 px, animations douces Framer Motion
- Aucune photo de personne : avatar générique et visuels de marque

## SEO

- Métadonnées bilingues et `alternates` sur les pages Formules, Espaces,
  détail d’espace, Coachs, Contact, Réservation, Boutique et Challenges
- Console admin en `noindex, nofollow`
- JSON-LD `HealthClub` / LocalBusiness sur l’accueil
- `app/sitemap.ts` et `app/robots.ts` générés dynamiquement
- Configurer `NEXT_PUBLIC_SITE_URL` en production pour les URLs absolues

## Qualité

- TypeScript strict, ESLint, build de production vérifiés
- `npm run e2e` couvre les parcours FR et AR de bout en bout : créneau, coach
  externe, conflit, panier, stock, challenge, chatbot, admin, annulation et
  override d’affluence
- RTL via propriétés logiques (`ms-`, `me-`, `ps-`, `pe-`, `start`, `end`)
- Chiffres occidentaux dans les deux langues
- Paiement en espèces uniquement, aucun paiement en ligne
- Données de démonstration signalées dans l’interface

## Déploiement

### Vercel (recommandé)

1. Connecter le dépôt à Vercel
2. Configurer les variables d'environnement :
   - `NEXT_PUBLIC_SITE_URL` : URL de production (ex: `https://siccafitness.tn`)
3. Déployer — Vercel détecte Next.js automatiquement

Le build utilise `next.config.ts` avec optimisations :
- Images AVIF/WebP, tailles responsives
- `optimizePackageImports` pour shadcn/ui, lucide-react, recharts
- Compression gzip/brotli
- Fonts préchargées via `next/font`

### Netlify

1. Connecter le dépôt à Netlify
2. Build command : `npm run build`
3. Output directory : `.next`
4. Installer le plugin `@netlify/plugin-nextjs` pour le support Next.js complet
5. Variables d'environnement :
   - `NEXT_PUBLIC_SITE_URL` : URL de production
6. Déployer

### Docker (auto-hébergé)

```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
EXPOSE 3000
CMD ["node", "server.js"]
```

Dans `next.config.ts`, ajouter `output: 'standalone'` pour l'image Docker.

### Variables d'environnement

| Variable | Requis | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Oui (prod) | URL canonique pour SEO, sitemap, OG |
| `NEXT_TELEMETRY_DISABLED` | Non | Désactiver la télémétrie Next.js (`1`) |

### Checklist pré-production

- [ ] `NEXT_PUBLIC_SITE_URL` configuré
- [ ] `npm run build` passe sans erreur
- [ ] `npm run lint` passe sans avertissement
- [ ] `npm run typecheck` passe
- [ ] `npm run smoke` OK (routes, RTL, contact, SEO)
- [ ] Favicon, OG image (1200×630), manifest.json présents
- [ ] Pages légales : `/mentions-legales`, `/politique-confidentialite`
- [ ] Page de démo `/demo` accessible (hors menu)
- [ ] Console admin `/admin` en `noindex, nofollow`
- [ ] Test Lighthouse mobile ≥ 90 (Performance, Accessibilité, Bonnes pratiques, SEO)
