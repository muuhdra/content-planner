Voici un **PRD prêt à l’emploi** pour ton outil de gestion de contenu, pensé pour un **MVP simple**, clair, et rapide à construire.

---

# PRD — Content Manager

## Version MVP

## Objectif

Créer un outil web simple de gestion de contenu multi-réseaux permettant de gérer plusieurs plateformes sociales, plusieurs profils par plateforme, des sujets/tâches à traiter, un calendrier éditorial, et une base de contenus reliée aux tâches.

---

# 1. Vision du produit

Le produit est un **gestionnaire de contenu multi-réseaux** destiné à une personne ou une petite équipe qui gère plusieurs comptes sociaux sur différentes plateformes.

L’outil doit permettre de :

* visualiser les différents réseaux sociaux gérés
* créer plusieurs profils/comptes par réseau
* gérer les sujets et tâches liés à chaque profil
* planifier ces sujets via un calendrier
* stocker une base de contenus liée aux tâches
* indiquer clairement quand un sujet ou une tâche a été traité

L’objectif est d’avoir un système plus simple, plus rapide et plus adapté qu’un workspace générique comme Notion.

---

# 2. Problème

Aujourd’hui, la gestion de contenu sur plusieurs réseaux devient vite confuse :

* plusieurs réseaux à gérer
* plusieurs comptes par réseau
* idées, tâches, publications et dates dispersées
* difficulté à savoir ce qui est en attente, en cours, traité, programmé ou publié

Les outils génériques sont souvent trop complexes, trop flexibles, ou pas pensés exactement pour ce workflow.

Il faut donc un outil dédié, centré sur ce cas précis.

---

# 3. Objectif principal du MVP

Permettre à l’utilisateur de :

1. voir ses réseaux sociaux dans un tableau principal
2. cliquer sur un réseau pour voir les profils associés
3. cliquer sur un profil pour accéder à :

   * une liste de tâches / sujets
   * un calendrier éditorial lié à ces tâches
   * une base de contenus liée à ces tâches
4. marquer un sujet comme traité

---

# 4. Utilisateur cible

## Utilisateur principal

Créateur de contenu, freelance, social media manager, ou petite structure qui gère plusieurs comptes sociaux.

## Cas typiques

* gérer 2 comptes Instagram
* gérer 4 chaînes YouTube
* gérer un compte LinkedIn personnel et un compte LinkedIn de marque
* suivre des sujets à traiter pour chaque profil
* planifier quoi publier et quand
* garder une vision claire du contenu déjà préparé ou terminé

---

# 5. Scope du MVP

## Inclus dans le MVP

* authentification simple
* dashboard principal
* gestion des réseaux
* gestion des profils
* gestion des tâches / sujets
* calendrier éditorial par profil
* base de contenus par profil
* relations entre tâches et contenus
* statut traité / non traité
* filtrage simple
* interface responsive desktop-first

## Hors scope pour le MVP

* publication automatique vers les réseaux sociaux
* analytics avancés
* collaboration multi-utilisateur avancée
* notifications push
* gestion des assets média lourds
* IA générative intégrée
* workflows d’approbation complexes
* commentaires internes d’équipe
* drag-and-drop avancé type Trello temps réel
* application mobile native

---

# 6. Fonctionnalités principales

## 6.1 Dashboard principal

Page d’entrée de l’application.

### But

Afficher les différents réseaux sociaux gérés.

### Comportement attendu

L’utilisateur voit une liste ou grille des réseaux :

* YouTube
* Instagram
* X
* TikTok
* LinkedIn

Chaque réseau est cliquable.

### Actions

* voir un réseau
* créer un nouveau réseau
* modifier un réseau
* supprimer un réseau

---

## 6.2 Gestion des profils

Chaque réseau contient plusieurs profils.

### Exemples

* Instagram → Compte Fitness
* Instagram → Compte Marque
* YouTube → Chaîne Business
* YouTube → Chaîne Santé

### Comportement attendu

Quand l’utilisateur clique sur un réseau, il arrive sur une page qui affiche tous les profils liés à ce réseau.

### Actions

* créer un profil
* modifier un profil
* supprimer un profil
* voir les détails d’un profil

### Données minimales d’un profil

* nom du profil
* handle / username
* réseau associé
* description optionnelle
* statut actif / inactif

---

## 6.3 Gestion des tâches / sujets

Chaque profil possède une liste de sujets ou tâches à traiter.

### Exemples

* idée de vidéo
* sujet de Reel
* préparer script
* monter vidéo
* rédiger post LinkedIn
* programmer publication

### Comportement attendu

Dans la page d’un profil, l’utilisateur doit voir une liste des tâches/sujets liés à ce profil.

### Champs minimum

* titre
* description
* statut
* traité ou non
* date prévue
* priorité
* type
* profil lié

### Statuts recommandés

* À faire
* En cours
* En attente
* Traité
* Publié

### Actions

* créer une tâche
* modifier une tâche
* supprimer une tâche
* marquer une tâche comme traitée
* changer le statut
* filtrer par statut
* filtrer par date
* filtrer par traité / non traité

### Point clé

L’utilisateur doit pouvoir indiquer facilement qu’un sujet a été traité, via :

* un bouton
* une checkbox
* ou un changement de statut

---

## 6.4 Calendrier éditorial

Les tâches doivent pouvoir être visualisées dans un calendrier.

### Comportement attendu

Dans la page d’un profil, l’utilisateur doit avoir une vue calendrier liée aux tâches ayant une date.

### Actions

* voir les tâches planifiées par jour/semaine/mois
* cliquer sur une date pour créer une tâche
* cliquer sur une tâche depuis le calendrier pour l’éditer
* déplacer une tâche sur une autre date si possible dans une version ultérieure

### Règle

Seules les tâches avec une date apparaissent dans le calendrier.

---

## 6.5 Base de contenus

Chaque profil doit avoir une base de contenus.

### Rôle

Stocker les contenus créés, en préparation, programmés ou publiés.

### Exemples

* vidéo YouTube
* Reel Instagram
* TikTok
* post LinkedIn
* thread X

### Champs minimum

* titre du contenu
* type de contenu
* statut publication
* date de publication
* lien
* description / caption
* profil associé
* tâche liée

### Statuts recommandés

* Brouillon
* Prêt
* Programmé
* Publié

### Actions

* créer un contenu
* modifier un contenu
* supprimer un contenu
* lier un contenu à une tâche
* filtrer les contenus par statut
* filtrer les contenus par type

---

# 7. Navigation produit

## Structure de navigation

### Niveau 1

**Dashboard**

* liste des réseaux

### Niveau 2

**Page réseau**

* liste des profils liés à ce réseau

### Niveau 3

**Page profil**
Contient 3 zones principales :

* vue liste des tâches / sujets
* vue calendrier
* vue base de contenus

---

# 8. User flow principal

## Flow 1 — Création d’un profil

1. L’utilisateur ouvre le dashboard
2. Il clique sur un réseau
3. Il clique sur “Ajouter un profil”
4. Il remplit le formulaire
5. Le profil apparaît dans la page réseau

## Flow 2 — Création d’une tâche

1. L’utilisateur ouvre un profil
2. Il va dans la section tâches
3. Il clique sur “Ajouter une tâche”
4. Il remplit :

   * titre
   * date
   * statut
   * priorité
5. La tâche apparaît dans la liste
6. Si elle a une date, elle apparaît dans le calendrier

## Flow 3 — Sujet traité

1. L’utilisateur ouvre un profil
2. Il repère une tâche
3. Il clique sur “Traité” ou coche une case
4. Le système met à jour l’état

## Flow 4 — Création d’un contenu

1. L’utilisateur ouvre un profil
2. Il va dans la section contenus
3. Il crée un contenu
4. Il peut relier ce contenu à une tâche existante

---

# 9. Exigences fonctionnelles

## 9.1 Réseaux

Le système doit permettre de :

* créer un réseau
* lister les réseaux
* modifier un réseau
* supprimer un réseau

## 9.2 Profils

Le système doit permettre de :

* créer un profil lié à un réseau
* lister les profils d’un réseau
* modifier un profil
* supprimer un profil

## 9.3 Tâches

Le système doit permettre de :

* créer une tâche liée à un profil
* modifier une tâche
* supprimer une tâche
* marquer une tâche comme traitée
* changer son statut
* ajouter une date
* afficher la tâche dans le calendrier si une date existe

## 9.4 Contenus

Le système doit permettre de :

* créer un contenu lié à un profil
* lier un contenu à une tâche
* modifier un contenu
* supprimer un contenu
* filtrer les contenus par statut

## 9.5 Calendrier

Le système doit permettre de :

* afficher les tâches d’un profil dans un calendrier
* cliquer sur une tâche pour voir les détails
* créer une tâche depuis le contexte du profil

---

# 10. Exigences non fonctionnelles

## Simplicité

L’outil doit être simple à comprendre, même pour un utilisateur non technique.

## Rapidité

Les pages principales doivent charger rapidement.

## Clarté

L’interface doit être visuellement propre et orientée productivité.

## Scalabilité légère

Le produit doit supporter :

* plusieurs réseaux
* plusieurs profils par réseau
* beaucoup de tâches
* beaucoup de contenus

## Responsive

Desktop prioritaire, mais utilisable sur tablette et mobile.

---

# 11. Stack recommandée

Pour rester simple, rapide à développer, et facile à maintenir :

## Frontend

* **Next.js**
* **TypeScript**
* **Tailwind CSS**
* **shadcn/ui**

## Backend

Option la plus simple :

* **Supabase**

Supabase te donne :

* base de données PostgreSQL
* auth
* API auto-générée
* stockage si besoin plus tard

## Calendrier

* au départ, une simple vue calendrier custom dans le front
  ou
* une librairie légère comme **FullCalendar** si nécessaire

## Déploiement

* **Vercel** pour le frontend
* **Supabase cloud** pour backend/db

---

# 12. Pourquoi cette stack

Cette stack est bonne pour toi parce qu’elle est :

* simple
* moderne
* très documentée
* rapide à lancer
* adaptée à un MVP
* bonne pour évoluer plus tard

Elle évite de construire un backend lourd inutilement.

---

# 13. Modèle de données

## Table: networks

Champs :

* id
* name
* slug
* icon
* created_at
* updated_at

## Table: profiles

Champs :

* id
* network_id
* name
* handle
* description
* is_active
* created_at
* updated_at

## Table: tasks

Champs :

* id
* profile_id
* title
* description
* status
* is_treated
* priority
* task_type
* due_date
* created_at
* updated_at

## Table: contents

Champs :

* id
* profile_id
* task_id nullable
* title
* description
* content_type
* publication_status
* publication_date
* external_link
* created_at
* updated_at

---

# 14. Relations entre les données

* un **network** possède plusieurs **profiles**
* un **profile** appartient à un **network**
* un **profile** possède plusieurs **tasks**
* un **task** appartient à un **profile**
* un **profile** possède plusieurs **contents**
* un **content** appartient à un **profile**
* un **content** peut être lié à une **task**
* une **task** peut avoir zéro ou plusieurs contenus selon future version

  * pour le MVP, on peut commencer avec un seul `task_id` dans content

---

# 15. Pages à développer

## 15.1 Dashboard

Route :
`/`

Affiche :

* liste des réseaux
* bouton ajouter un réseau

## 15.2 Page réseau

Route :
`/networks/[id]`

Affiche :

* informations du réseau
* liste des profils
* bouton ajouter un profil

## 15.3 Page profil

Route :
`/profiles/[id]`

Affiche :

* header profil
* section tâches
* section calendrier
* section contenus

## 15.4 Pages modales ou drawers

Pour créer / éditer :

* réseau
* profil
* tâche
* contenu

---

# 16. UI minimale recommandée

## Dashboard

Cartes ou tableau simple pour les réseaux.

## Page réseau

Liste de cartes profils.

## Page profil

Layout en 3 blocs verticaux :

### Bloc 1

Tâches / Sujets

### Bloc 2

Calendrier

### Bloc 3

Contenus

Ou alors :

* gauche : tâches
* droite haut : calendrier
* droite bas : contenus

---

# 17. Permissions MVP

## Version 1

Un seul utilisateur ou un seul workspace personnel.

Pas besoin de rôles complexes pour commencer.

---

# 18. Indicateurs de succès du MVP

Le MVP est réussi si l’utilisateur peut :

* créer ses réseaux
* créer plusieurs profils par réseau
* créer des tâches dans chaque profil
* voir les tâches planifiées dans un calendrier
* créer des contenus liés aux tâches
* marquer un sujet comme traité
* retrouver rapidement l’état du travail par profil

---

# 19. Roadmap après MVP

## Phase 2

* filtres avancés
* vues Kanban
* tags
* recherche
* duplication de tâche
* statistiques simples

## Phase 3

* upload d’assets
* calendrier global multi-profils
* collaboration équipe
* commentaires
* notifications
* publication planifiée

## Phase 4

* IA assistante
* suggestions de contenus
* génération de caption
* génération de calendrier éditorial
* sync API réseaux sociaux

---

# 20. Priorité de build

Construis dans cet ordre :

## Étape 1

Auth + DB + layout global

## Étape 2

CRUD réseaux

## Étape 3

CRUD profils

## Étape 4

CRUD tâches

## Étape 5

Vue calendrier des tâches

## Étape 6

CRUD contenus

## Étape 7

Liaison tâche ↔ contenu

## Étape 8

Filtres et UX polish

---

# 21. MVP ultra résumé

Le produit est un outil de gestion de contenu multi-réseaux où :

* je vois mes réseaux
* je clique sur un réseau
* je vois les profils liés
* je clique sur un profil
* je vois mes sujets/tâches
* je vois le calendrier
* je vois mes contenus
* je peux marquer un sujet comme traité

---

# 22. Prompt de build pour Cursor / agent code

Tu peux utiliser ceci :

```txt
Build a simple content management web app for social media managers.

Tech stack:
- Next.js
- TypeScript
- Tailwind
- shadcn/ui
- Supabase

Core hierarchy:
1. Networks
2. Profiles inside each network
3. Tasks/Topics inside each profile
4. Content database inside each profile

Main workflow:
- Dashboard shows networks: YouTube, Instagram, X, TikTok, LinkedIn
- Clicking a network shows all profiles linked to it
- Clicking a profile opens a detail page with:
  - a task/topic list
  - a calendar linked to tasks
  - a content database linked to tasks

Task requirements:
- title
- description
- status
- treated or not
- due date
- priority
- profile relation

Content requirements:
- title
- content type
- publication status
- publication date
- link
- related task
- related profile

MVP requirements:
- authentication
- CRUD for networks
- CRUD for profiles
- CRUD for tasks
- CRUD for contents
- calendar view by profile
- mark task as treated
- clean and minimal UI
- desktop-first responsive design

Database schema:
networks(id, name, slug, icon, created_at, updated_at)
profiles(id, network_id, name, handle, description, is_active, created_at, updated_at)
tasks(id, profile_id, title, description, status, is_treated, priority, task_type, due_date, created_at, updated_at)
contents(id, profile_id, task_id, title, description, content_type, publication_status, publication_date, external_link, created_at, updated_at)

Generate:
- folder structure
- Supabase SQL schema
- Next.js app router pages
- reusable UI components
- forms and modals
- seed data
```

---