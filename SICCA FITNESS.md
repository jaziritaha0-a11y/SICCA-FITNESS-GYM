# SICCA FITNESS — Brief maître

## Mission

Construire un MVP web premium, bilingue (français + arabe RTL), pour la salle de sport SICCA FITNESS (Tunisie), destiné à être présenté au propriétaire pour obtenir sa décision d'achat. Le résultat doit paraître un produit réel et fini, pas une maquette : chaque bouton fonctionne, chaque chiffre est cohérent, chaque écran est soigné.

## Contexte métier

La salle a 7 espaces : Cardio, Musculation (nombreuses machines), Boxe & Renforcement (crossfit), Gymnastique, Salle d'attente, Boutique & Café (protéines en poudre, compléments, café), Piscine. Coachs spécialisés par espace, entraîneurs, accueil. Adhérents de 17 à 45 ans (collégiens, lycéens, étudiants, adultes, familles). Paiement en ESPÈCES uniquement, sur place : aucun paiement en ligne.

Tarifs mensuels : Musculation 70 DT ; Boxe & Crossfit 60 DT ; Piscine 120 DT ; Gymnastique 50 DT ; Pack Musculation+Boxe 110 DT ; Pack Musculation+Piscine 160 DT ; Full Access 220 DT. Famille : -10 DT par membre dès 2 membres. 3 mois -10 %, 12 mois -20 %. Séance à l'unité : 10 DT (musculation), 15 DT (piscine). Coach externe avec son athlète : 30 DT/h (boxe, gym), 40 DT/h (piscine), +10 DT par athlète supplémentaire.

Seuls Musculation 70, Boxe 60, Piscine 120 et Pack Musculation+Piscine 160 sont les tarifs réels de la salle ; les autres sont indicatifs (afficher « tarifs indicatifs »).

## Stack imposée

Next.js (App Router, dernière version stable) + TypeScript strict + Tailwind CSS + shadcn/ui + next-intl (fr, ar) + Recharts + Zustand + Framer Motion + lucide-react + Playwright (captures et tests). Gestionnaire de paquets : npm. Pas de backend pour le MVP : couche de données abstraite (voir Prompt 1).

## Identité visuelle

Logo SICCA FITNESS (casque de spartiate noir et rouge avec haltères ailés) dans /public/brand/. Thème sombre premium : fond #0A0A0B, surfaces #121214 et #1A1A1D, bordures #26262B, accent rouge #E10600 (survol #FF2A1F), texte #F5F5F5, texte secondaire #A1A1AA. Titres en majuscules, très gras, police condensée (Barlow Condensed ou Oswald) ; texte en Inter ; arabe en Cairo. Coins arrondis de 16 px, légères lueurs rouges sur les éléments actifs, animations douces (Framer Motion), jamais gadget.

Personnes : AUCUNE photo. Avatar générique (icône utilisateur dans un cercle) pour coachs, membres et classement. Ambiances : composant <Photo slot=...> qui affiche /public/photos/<slot>.jpg si le fichier est déclaré dans photos.config.ts, sinon un fond premium (dégradé noir/rouge, texture, grande icône).

## Règles de qualité (non négociables)

1. Tout texte vient de messages/fr.json et messages/ar.json (zéro texte en dur). Arabe standard clair. Chiffres occidentaux (0-9) dans les deux langues.

2. RTL parfait : propriétés CSS logiques (ms-, me-, ps-, pe-, start, end), icônes directionnelles inversées, graphiques lisibles, tableaux bien alignés.

3. Mobile first : tout est impeccable à 390 px, 768 px et 1440 px.

4. Données cohérentes : tous les chiffres du dashboard sont CALCULÉS depuis les données de démonstration (abonnés × formules, commandes, réservations), jamais écrits en dur. L'admin affiche « Données de démonstration ».

5. Chaque écran a ses états : chargement (skeleton), vide, erreur, succès. Accessibilité : contrastes AA, focus visibles, labels, navigation au clavier.

6. Code propre : TypeScript strict, composants réutilisables, pas de code mort, dossiers clairs (app/, components/, lib/, messages/, data/).

7. Après chaque étape : npm run build et npm run lint sans erreur ; captures Playwright (390 et 1440 px, fr et ar) ; correction de tout défaut visible avant de continuer.

8. Aucun paiement en ligne. Aucun secret dans le code.

## Modèle de données

Plan, Member, Space, Slot, Booking (type : slot ou external_coach ; statut : pending, confirmed, refused), Coach, Product, StockMovement, Order (statut : to_pickup, picked_up, cancelled), Challenge, ChallengeEntry, ChatQuestion (statut : new, forwarded, handled), AppSettings (numéro WhatsApp, horaires, adresse, tarifs coach externe).

## Définition de « terminé »

Un propriétaire non technique peut : parcourir le site, réserver, passer une commande, participer à un challenge, poser une question au chatbot, puis se connecter à l'admin et voir ces actions apparaître en direct dans un dashboard clair avec revenus, formule la plus rentable, stock et planning.

## Contraintes de l'agent (contexte limité)

- Le contexte est limité (200 000 jetons) et la sortie par réponse aussi (32 000 jetons) : écris les gros fichiers en plusieurs fois, 300 lignes maximum par fichier, et découpe les composants et les fichiers de traduction par page.

- Ne relis pas tout le dépôt : utilise la recherche (grep, glob) et n'ouvre que les fichiers utiles.

- Commence chaque tâche par un plan court, puis exécute. Fais un commit Git à la fin de chaque étape, avec un message clair.

- Après chaque modification importante : npm run build, npm run lint, puis captures d'écran.

- Captures : installe Playwright (npm i -D @playwright/test, puis npx playwright install chromium), écris scripts/screens.mjs qui lance le site, ouvre chaque page en 390 px et en 1440 px, en /fr et en /ar, et enregistre les PNG dans docs/screens. Examine les images quand tu le peux et corrige les défauts visibles (débordements, texte coupé, RTL cassé).

- Si une commande échoue deux fois de suite, change d'approche au lieu de recommencer la même.

- À la fin de chaque étape, mets à jour docs/PROGRESS.md (fait, reste à faire, problèmes connus) : ce fichier permet de reprendre le travail dans une nouvelle session.
