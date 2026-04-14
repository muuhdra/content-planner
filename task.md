# Content Manager MVP - Task List

- [x] **Phase 1: Initialisation Next.js & UI Components**
  - [x] Créer le projet Next.js (App Router, Tailwind, TypeScript).
  - [x] Installer les dépendances (`next-themes`, `lucide-react`, `shadcn-ui`).
  - [x] Configurer `next-themes` (ThemeProvider) pour supporter la bascule Light / Dark mode.
  - [x] Définir l'esthétique de base "Premium" dans `globals.css` et la configuration des typographies.

- [ ] **Phase 2: Configuration de Supabase en Local**
  - [x] Initialiser le projet Supabase localement (`npx supabase init`).
- [/] **Phase 2: Configuration Backend (Supabase Cloud prévu)**
  - [x] Préparer le schéma SQL exact depuis `MVP.md` (disponible dans `supabase/migrations/`).
  - [x] Configurer le client Supabase SSR dans Next.js (prêt à recevoir vos futures clés Cloud).
  - [ ] Déclarer les types TypeScript manuellement d'après le schéma (en attendant la génération via Cloud).

- [/] **Phase 3: Architecture des Vues & Dashboard**
  - [x] Créer le layout principal (Header minimaliste ou Sidebar, avec un Toggle Theme intégré).
  - [x] Implémenter la page Dashboard `/` : Récupération et affichage stylisé des Réseaux.

- [/] **Phase 4: Gestion des Profils (CRUD)**
  - [x] Créer la page réseau `/networks/[slug]` (ou ID).
  - [x] Ajouter l'interface pour lister les profils d'un réseau.
  - [x] Implémenter la modale / le formulaire d'ajout d'un profil.

- [/] **Phase 5: Cœur de l'application (Tâches, Calendrier, Contenus)**
  - [x] Créer la structure principale de `/profiles/[id]` (division Tâches / Calendrier / Contenus).
  - [x] **Tâches** : Affichage interactif avec bouton "Traité", modale de création avec Date.
  - [x] **Calendrier** : Intégration d'une vue calendrier liant les tâches (via shadcn `Calendar` ou `react-day-picker`).
  - [x] **Contenus** : Table/Liste des contenus, modale de création incluant la sélection d'une tâche parente.

- [x] **Phase 6: UI Polish & Vérification**
  - [x] Peaufiner les espacements, les micro-animations et la lisibilité du "Brutalisme Minimaliste".
  - [x] Vérifier les flows critiques (création profil -> création tâche -> calendrier -> contenu lié).

- [x] **Phase 7: Refonte Visuelle "Notion Style"**
  - [x] Enrichir les données `Network` (couleurs, badges de jours).
  - [x] Redessiner la Sidebar (Navigation Notion avec icônes colorées).
  - [x] Implémenter le Dashboard Gallery (En-têtes colorés, icônes centrées).
  - [x] Ajouter la barre d'outils supérieure (Filtres, Recherche, Bouton "New" bleu).
  - [x] Ajouter la barre de survol interactive (Reposition, Edit, Menu).
  - [x] Implémenter le menu contextuel Notion complet.

- [x] **Phase 8: Calendrier Éditorial Large (Notion Style)**
  - [x] Implémenter le système d'onglets pour la page Profil (Tâches, Calendrier, Contenus).
  - [x] Créer le composant `CalendarToolbar` (Onglets Notion + Actions).
  - [x] Créer le composant `EditorialCalendar` (Grille large, navigation, "+" button).
  - [x] Intégrer les tâches et contenus dans la grille du calendrier.
  - [x] Peaufiner le design (Aujourd'hui en rouge, jours grisés, hover effects).

- [x] **Phase 9: Planification Intelligente & Débordement**
  - [x] Refondre le moteur de planification (`content-planning.ts`) pour gérer des slots dynamiques.
  - [x] Intégrer les "Jours Actifs" du réseau/profil dans le calcul des créneaux.
  - [x] Implémenter la logique de débordement entre les mois dans la vue calendrier.
  - [x] Mettre à jour l'UI des profils pour afficher/éditer les paramètres de planification.

- [x] **Phase 10: Planification Unifiée & Correction des Placeholders**
  - [x] Créer une file d'attente unifiée (Tâches + Contenus) pour le planning dans `ProfileView`.
  - [x] Aligner les créneaux virtuels sur les jours actifs réels du profil.
  - [x] Remplacer les "Sujet à définir" par les titres des tâches en attente.
  - [x] Gérer l'overflow automatique vers les mois futurs pour toutes les tâches.

- [x] **Phase 11: Unification Globale (Dashboard)**
  - [x] Ajouter `getAllTasks` à l'API et mettre à jour le chargement des données dans `DashboardPage`.
  - [x] Refondre `dashboard-planning.ts` pour implémenter la file d'attente unifiée par profil.
  - [x] Supprimer les placeholders infinis dans le calendrier et la semaine globale.
  - [x] Intégrer les Tâches (Topics) dans les vues globales.

- [x] **Phase 12: Consolidation & Correctifs d'Audit**
  - [x] Centraliser la logique de "Unified Queue" dans `content-planning.ts`.
  - [x] Rétablir le "Quick Add" dans le calendrier (création de tâches sur date).
  - [x] Corriger le calcul des statistiques de la semaine (inclusion des tâches).
  - [x] Polissage UI : Fixer les contrastes :hover en thème sombre.
