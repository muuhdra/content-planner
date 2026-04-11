Oui — voici un **MVP clair, simple, et directement buildable** pour ton outil.

---

# MVP — Content Manager

## Nom du produit

**Content Manager**

## But du MVP

Construire une première version simple de ton outil qui permet de gérer :

* plusieurs **réseaux sociaux**
* plusieurs **profils** par réseau
* des **tâches / sujets** par profil
* un **calendrier éditorial**
* une **base de contenus**
* et la possibilité de marquer un sujet comme **traité**

L’idée n’est pas de faire un outil ultra complet.
L’idée est de faire un outil **fonctionnel, propre, rapide à développer**, et déjà utile au quotidien.

---

# 1. Ce que le MVP doit absolument faire

## A. Dashboard principal

L’utilisateur arrive sur une page qui affiche les réseaux :

* YouTube
* Instagram
* X
* TikTok
* LinkedIn

Chaque réseau est cliquable.

---

## B. Page d’un réseau

Quand l’utilisateur clique sur un réseau, il voit :

* la liste des profils liés à ce réseau
* un bouton pour ajouter un profil

Exemple :

**Instagram**

* Compte Fitness
* Compte Marque
* Compte Perso

---

## C. Page d’un profil

Quand l’utilisateur clique sur un profil, il arrive sur une page avec 3 sections :

### 1. Tâches / sujets

Une liste des sujets ou tâches à traiter.

Exemples :

* idée de Reel
* écrire un script
* monter une vidéo
* préparer un post LinkedIn

### 2. Calendrier

Une vue calendrier des tâches qui ont une date.

### 3. Contenus

Une base simple des contenus créés ou en préparation.

---

## D. Gestion des tâches

L’utilisateur peut :

* créer une tâche
* modifier une tâche
* supprimer une tâche
* lui donner une date
* changer son statut
* cocher qu’elle a été **traitée**

---

## E. Gestion des contenus

L’utilisateur peut :

* créer un contenu
* le relier à un profil
* éventuellement le relier à une tâche
* indiquer son statut :

  * Brouillon
  * Prêt
  * Programmé
  * Publié

---

# 2. Ce qu’on ne met PAS dans le MVP

Pour ne pas perdre du temps, on ne met pas :

* publication automatique vers Instagram / YouTube / TikTok
* analytics
* IA
* collaboration équipe avancée
* notifications
* upload média complexe
* commentaires internes
* drag and drop avancé
* rôles et permissions complexes

---

# 3. Structure du MVP

## Niveau 1 — Réseaux

Exemples :

* YouTube
* Instagram
* X
* TikTok
* LinkedIn

## Niveau 2 — Profils

Chaque profil appartient à un réseau.

Exemples :

* Instagram → Compte Fitness
* Instagram → Compte Marque
* YouTube → Chaîne Business

## Niveau 3 — Tâches

Chaque tâche appartient à un profil.

Exemples :

* créer un Reel
* écrire un post
* préparer le montage

## Niveau 4 — Contenus

Chaque contenu appartient à un profil, et peut être lié à une tâche.

---

# 4. Pages du MVP

## 1. Dashboard

**Route :** `/`

Affiche :

* tous les réseaux
* bouton “Ajouter un réseau”

---

## 2. Page réseau

**Route :** `/networks/[id]`

Affiche :

* le nom du réseau
* la liste des profils
* bouton “Ajouter un profil”

---

## 3. Page profil

**Route :** `/profiles/[id]`

Affiche :

* infos du profil
* section tâches
* section calendrier
* section contenus

---

# 5. Fonctionnalités exactes du MVP

## Réseaux

* voir les réseaux
* ajouter un réseau
* modifier un réseau
* supprimer un réseau

## Profils

* voir les profils d’un réseau
* ajouter un profil
* modifier un profil
* supprimer un profil

## Tâches

* créer
* modifier
* supprimer
* filtrer par statut
* ajouter une date
* marquer comme traité

## Calendrier

* afficher les tâches avec une date
* cliquer sur une tâche pour la voir / modifier

## Contenus

* créer
* modifier
* supprimer
* lier à un profil
* lier à une tâche
* changer le statut de publication

---

# 6. Champs minimum par entité

## Réseau

* id
* nom
* slug

## Profil

* id
* network_id
* nom
* handle
* description
* is_active

## Tâche

* id
* profile_id
* titre
* description
* statut
* is_treated
* priority
* due_date

## Contenu

* id
* profile_id
* task_id nullable
* titre
* description
* content_type
* publication_status
* publication_date
* external_link

---

# 7. Stack simple recommandée

## Frontend

* **Next.js**
* **TypeScript**
* **Tailwind CSS**
* **shadcn/ui**

## Backend / DB

* **Supabase**

## Déploiement

* **Vercel**
* **Supabase Cloud**

---

# 8. UI MVP recommandée

## Dashboard

Des cartes simples pour les réseaux.

## Page réseau

Une liste ou grille de profils.

## Page profil

Layout simple :

### Colonne gauche

* Liste des tâches

### Colonne droite haut

* Calendrier

### Colonne droite bas

* Base de contenus

C’est simple, lisible, et suffisant pour la V1.

---

# 9. User flow MVP

## Flow 1

L’utilisateur ouvre le dashboard et clique sur **Instagram**

## Flow 2

Il voit les profils Instagram et clique sur **Compte Fitness**

## Flow 3

Il arrive sur la page du profil et crée une tâche :

* “Préparer Reel du lundi”

## Flow 4

Il met une date sur la tâche

## Flow 5

La tâche apparaît dans le calendrier

## Flow 6

Il crée un contenu lié à cette tâche

## Flow 7

Une fois terminé, il coche **Traité**

---

# 10. Définition du succès du MVP

Le MVP est réussi si l’utilisateur peut :

* voir ses réseaux
* créer plusieurs profils par réseau
* créer des tâches par profil
* voir les tâches datées dans un calendrier
* créer des contenus liés à un profil
* relier un contenu à une tâche
* marquer un sujet comme traité

---

# 11. Priorité de développement

Construis dans cet ordre :

## Phase 1

* setup projet
* auth
* db schema
* layout global

## Phase 2

* CRUD réseaux

## Phase 3

* CRUD profils

## Phase 4

* CRUD tâches

## Phase 5

* calendrier des tâches

## Phase 6

* CRUD contenus

## Phase 7

* lier contenu ↔ tâche
* filtres simples
* polish UI

---

# 12. Version ultra simple du MVP

Si tu veux aller encore plus vite, fais seulement ça pour la première version :

* 5 réseaux prédéfinis
* création de profils
* création de tâches
* checkbox “traité”
* calendrier
* création de contenus

Donc :

* pas besoin de créer/supprimer les réseaux au début
* tu les seed dans la base directement

Ça te fait gagner du temps.

---

# 13. MVP final recommandé

Je te recommande ce MVP précis :

## Réseaux prédéfinis

* YouTube
* Instagram
* X
* TikTok
* LinkedIn

## Fonctions actives

* ajouter un profil
* ajouter des tâches par profil
* mettre une date sur les tâches
* afficher calendrier
* ajouter des contenus
* relier contenu à tâche
* marquer tâche comme traitée

## Pas inclus

* automation
* analytics
* publication
* IA

---

# 14. Résumé en une phrase

Ton MVP est :

> un outil web simple où je choisis un réseau, puis un profil, puis je gère ses tâches, son calendrier éditorial et sa base de contenus, avec la possibilité de marquer chaque sujet comme traité.

---

# 15. Prompt ultra simple pour lancer le build

```txt
Build an MVP content manager web app for social media management.

Stack:
- Next.js
- TypeScript
- Tailwind
- shadcn/ui
- Supabase

Main structure:
- Networks
- Profiles
- Tasks
- Contents

Behavior:
- Dashboard shows 5 predefined networks: YouTube, Instagram, X, TikTok, LinkedIn
- Clicking a network shows all linked profiles
- Clicking a profile opens a detail page with:
  1. task list
  2. calendar view of tasks with due dates
  3. content database

Task fields:
- title
- description
- status
- is_treated
- due_date
- priority
- profile_id

Content fields:
- title
- description
- content_type
- publication_status
- publication_date
- external_link
- profile_id
- task_id nullable

Requirements:
- auth
- CRUD profiles
- CRUD tasks
- CRUD contents
- predefined seeded networks
- clean responsive UI
- desktop-first layout
```

---

Schema SQL du MVP

---

# 1. Schema SQL du MVP

Stack visée :

* Next.js
* TypeScript
* Supabase
* PostgreSQL

On part sur :

* réseaux préremplis
* profils
* tâches
* contenus

## SQL complet

```sql
-- Enable UUID support
create extension if not exists "pgcrypto";

-- =========================
-- TABLE: networks
-- =========================
create table if not exists public.networks (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  icon text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- =========================
-- TABLE: profiles
-- =========================
create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  network_id uuid not null references public.networks(id) on delete cascade,
  name text not null,
  handle text,
  description text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- =========================
-- TABLE: tasks
-- =========================
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  description text,
  status text not null default 'todo',
  is_treated boolean not null default false,
  priority text not null default 'medium',
  task_type text,
  due_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint tasks_status_check
    check (status in ('todo', 'in_progress', 'waiting', 'treated', 'published')),

  constraint tasks_priority_check
    check (priority in ('low', 'medium', 'high'))
);

-- =========================
-- TABLE: contents
-- =========================
create table if not exists public.contents (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  task_id uuid references public.tasks(id) on delete set null,
  title text not null,
  description text,
  content_type text not null default 'post',
  publication_status text not null default 'draft',
  publication_date date,
  external_link text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint contents_publication_status_check
    check (publication_status in ('draft', 'ready', 'scheduled', 'published'))
);

-- =========================
-- INDEXES
-- =========================
create index if not exists idx_profiles_network_id on public.profiles(network_id);
create index if not exists idx_tasks_profile_id on public.tasks(profile_id);
create index if not exists idx_tasks_due_date on public.tasks(due_date);
create index if not exists idx_contents_profile_id on public.contents(profile_id);
create index if not exists idx_contents_task_id on public.contents(task_id);
create index if not exists idx_contents_publication_date on public.contents(publication_date);

-- =========================
-- UPDATED_AT TRIGGER FUNCTION
-- =========================
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- =========================
-- TRIGGERS
-- =========================
drop trigger if exists set_networks_updated_at on public.networks;
create trigger set_networks_updated_at
before update on public.networks
for each row
execute function public.set_updated_at();

drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at
before update on public.profiles
for each row
execute function public.set_updated_at();

drop trigger if exists set_tasks_updated_at on public.tasks;
create trigger set_tasks_updated_at
before update on public.tasks
for each row
execute function public.set_updated_at();

drop trigger if exists set_contents_updated_at on public.contents;
create trigger set_contents_updated_at
before update on public.contents
for each row
execute function public.set_updated_at();

-- =========================
-- SEED NETWORKS
-- =========================
insert into public.networks (name, slug, icon)
values
  ('YouTube', 'youtube', 'youtube'),
  ('Instagram', 'instagram', 'instagram'),
  ('X', 'x', 'twitter'),
  ('TikTok', 'tiktok', 'music2'),
  ('LinkedIn', 'linkedin', 'linkedin')
on conflict (slug) do nothing;
```

---

# 2. Version plus simple du modèle

## `networks`

Contient les plateformes :

* YouTube
* Instagram
* X
* TikTok
* LinkedIn

## `profiles`

Contient les comptes liés aux réseaux

Exemples :

* Compte Fitness
* Compte Marque
* Chaîne Business

## `tasks`

Contient les sujets/tâches d’un profil

Exemples :

* Préparer Reel lundi
* Rédiger post LinkedIn
* Écrire script YouTube

## `contents`

Contient les contenus finaux ou en préparation

Exemples :

* Reel #12
* Vidéo YouTube #4
* Post LinkedIn #8

---

# 3. Structure dossier recommandée

Je te conseille **Next.js App Router** avec une structure simple et propre.

```bash
content-manager/
├── app/
│   ├── layout.tsx
│   ├── page.tsx
│   ├── globals.css
│   │
│   ├── networks/
│   │   └── [networkId]/
│   │       └── page.tsx
│   │
│   ├── profiles/
│   │   └── [profileId]/
│   │       └── page.tsx
│   │
│   ├── api/
│   │   ├── profiles/
│   │   │   └── route.ts
│   │   ├── tasks/
│   │   │   └── route.ts
│   │   └── contents/
│   │       └── route.ts
│
├── components/
│   ├── layout/
│   │   ├── app-header.tsx
│   │   ├── sidebar.tsx
│   │   └── page-shell.tsx
│   │
│   ├── networks/
│   │   ├── network-card.tsx
│   │   └── network-grid.tsx
│   │
│   ├── profiles/
│   │   ├── profile-card.tsx
│   │   ├── profile-list.tsx
│   │   └── create-profile-dialog.tsx
│   │
│   ├── tasks/
│   │   ├── task-list.tsx
│   │   ├── task-item.tsx
│   │   ├── task-table.tsx
│   │   ├── create-task-dialog.tsx
│   │   ├── edit-task-dialog.tsx
│   │   └── task-status-badge.tsx
│   │
│   ├── contents/
│   │   ├── content-table.tsx
│   │   ├── content-item.tsx
│   │   ├── create-content-dialog.tsx
│   │   └── edit-content-dialog.tsx
│   │
│   ├── calendar/
│   │   └── editorial-calendar.tsx
│   │
│   └── ui/
│       └── ...
│
├── lib/
│   ├── supabase/
│   │   ├── client.ts
│   │   ├── server.ts
│   │   └── middleware.ts
│   │
│   ├── db/
│   │   ├── networks.ts
│   │   ├── profiles.ts
│   │   ├── tasks.ts
│   │   └── contents.ts
│   │
│   ├── types/
│   │   ├── database.ts
│   │   ├── network.ts
│   │   ├── profile.ts
│   │   ├── task.ts
│   │   └── content.ts
│   │
│   ├── utils.ts
│   └── constants.ts
│
├── supabase/
│   ├── migrations/
│   │   └── 001_init.sql
│   └── seed.sql
│
├── public/
│
├── .env.local
├── package.json
├── tsconfig.json
└── tailwind.config.ts
```

---

# 4. Routes Next.js du MVP

## Pages principales

### Dashboard

```txt
/
```

Affiche les réseaux.

### Page réseau

```txt
/networks/[networkId]
```

Affiche :

* infos réseau
* profils liés

### Page profil

```txt
/profiles/[profileId]
```

Affiche :

* header profil
* tâches
* calendrier
* contenus

---

## API routes minimales

Tu peux utiliser les Server Actions plus tard, mais pour commencer tu peux faire simple.

### Profiles

```txt
/api/profiles
```

### Tasks

```txt
/api/tasks
```

### Contents

```txt
/api/contents
```

Tu peux aussi plus tard ajouter :

```txt
/api/profiles/[id]
/api/tasks/[id]
/api/contents/[id]
```

Mais pour un MVP, même des appels directs Supabase côté server peuvent suffire.

---

# 5. Pages exactes à construire

## `app/page.tsx`

Page d’accueil du dashboard.

Doit :

* récupérer les réseaux depuis Supabase
* afficher 5 cartes réseau
* chaque carte clique vers `/networks/[id]`

---

## `app/networks/[networkId]/page.tsx`

Page d’un réseau.

Doit :

* récupérer le réseau
* récupérer les profils liés à ce réseau
* afficher un bouton “Ajouter un profil”
* afficher la liste des profils

---

## `app/profiles/[profileId]/page.tsx`

Page d’un profil.

Doit :

* récupérer le profil
* récupérer les tâches du profil
* récupérer les contenus du profil
* afficher :

  * une liste de tâches
  * un calendrier
  * une table de contenus

---

# 6. Composants UI minimum

Voici les composants minimum à créer.

## Dashboard

* `NetworkGrid`
* `NetworkCard`

## Réseau

* `ProfileList`
* `ProfileCard`
* `CreateProfileDialog`

## Profil

* `TaskList`
* `CreateTaskDialog`
* `EditTaskDialog`
* `EditorialCalendar`
* `ContentTable`
* `CreateContentDialog`

---

# 7. Layout recommandé de la page profil

Pour la page profil, je te conseille ce layout :

```txt
---------------------------------------------------
Header profil
Nom du profil / réseau / handle / bouton actions
---------------------------------------------------

| Tâches / sujets          | Calendrier             |
|                          |                        |
| liste scrollable         | vue mois/semaine       |
|                          |                        |

---------------------------------------------------
Contenus
table simple
---------------------------------------------------
```

Ou en grille Tailwind :

```tsx
<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
  <div className="lg:col-span-1">{/* Tasks */}</div>
  <div className="lg:col-span-2">{/* Calendar */}</div>
</div>

<div className="mt-6">
  {/* Contents */}
</div>
```

C’est très bien pour un MVP.

---

# 8. Types TypeScript recommandés

## `lib/types/network.ts`

```ts
export type Network = {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
  created_at: string;
  updated_at: string;
};
```

## `lib/types/profile.ts`

```ts
export type Profile = {
  id: string;
  network_id: string;
  name: string;
  handle: string | null;
  description: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};
```

## `lib/types/task.ts`

```ts
export type TaskStatus =
  | "todo"
  | "in_progress"
  | "waiting"
  | "treated"
  | "published";

export type TaskPriority = "low" | "medium" | "high";

export type Task = {
  id: string;
  profile_id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  is_treated: boolean;
  priority: TaskPriority;
  task_type: string | null;
  due_date: string | null;
  created_at: string;
  updated_at: string;
};
```

## `lib/types/content.ts`

```ts
export type PublicationStatus =
  | "draft"
  | "ready"
  | "scheduled"
  | "published";

export type Content = {
  id: string;
  profile_id: string;
  task_id: string | null;
  title: string;
  description: string | null;
  content_type: string;
  publication_status: PublicationStatus;
  publication_date: string | null;
  external_link: string | null;
  created_at: string;
  updated_at: string;
};
```

---

# 9. Fonctions DB recommandées

Tu peux mettre une couche simple dans `lib/db`.

## `lib/db/networks.ts`

```ts
import { createClient } from "@/lib/supabase/server";

export async function getNetworks() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("networks")
    .select("*")
    .order("name");

  if (error) throw error;
  return data;
}
```

## `lib/db/profiles.ts`

```ts
import { createClient } from "@/lib/supabase/server";

export async function getProfilesByNetwork(networkId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("network_id", networkId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data;
}
```

## `lib/db/tasks.ts`

```ts
import { createClient } from "@/lib/supabase/server";

export async function getTasksByProfile(profileId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("tasks")
    .select("*")
    .eq("profile_id", profileId)
    .order("due_date", { ascending: true });

  if (error) throw error;
  return data;
}
```

## `lib/db/contents.ts`

```ts
import { createClient } from "@/lib/supabase/server";

export async function getContentsByProfile(profileId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("contents")
    .select("*")
    .eq("profile_id", profileId)
    .order("publication_date", { ascending: true });

  if (error) throw error;
  return data;
}
```

---

# 10. CRUD minimum à implémenter

## Profils

* Create profile
* Update profile
* Delete profile

## Tâches

* Create task
* Update task
* Delete task
* Toggle `is_treated`

## Contenus

* Create content
* Update content
* Delete content

---

# 11. Priorité de dev exacte

Voici l’ordre le plus intelligent.

## Étape 1 — Setup projet

* create next app
* install tailwind
* install shadcn
* connect supabase
* préparer `.env.local`

## Étape 2 — Base de données

* créer les tables
* seed les réseaux
* tester les requêtes

## Étape 3 — Dashboard

* afficher les réseaux
* cartes cliquables

## Étape 4 — Page réseau

* afficher profils liés
* bouton ajout profil

## Étape 5 — CRUD profils

* modal create profile
* edit
* delete

## Étape 6 — Page profil

* afficher header du profil
* lister les tâches
* lister les contenus

## Étape 7 — CRUD tâches

* create
* update
* delete
* treated checkbox

## Étape 8 — Calendrier

* vue calendrier simple basée sur `due_date`

## Étape 9 — CRUD contenus

* create
* update
* delete
* lien avec task

## Étape 10 — Polish

* badges
* filtres simples
* empty states
* loading states

---

# 12. MVP encore plus simple si tu veux aller vite

Si tu veux aller **très vite**, fais ça :

## V1 ultra-light

* pas d’auth
* pas d’API routes custom
* lecture/écriture via Supabase directement côté server
* pas de création réseau
* réseaux déjà seedés
* calendrier simple mensuel
* pas de filtres avancés

Comme ça tu peux sortir quelque chose de propre très vite.

---

# 13. Seed data exemple

Tu peux ajouter ça après les réseaux si tu veux tester rapidement.

```sql
insert into public.profiles (network_id, name, handle, description)
select id, 'Compte Fitness', '@fitnessdaily', 'Instagram fitness account'
from public.networks
where slug = 'instagram'
limit 1;

insert into public.profiles (network_id, name, handle, description)
select id, 'Chaîne Business', '@businesslab', 'YouTube business channel'
from public.networks
where slug = 'youtube'
limit 1;
```

---

# 14. MVP résumé en architecture produit

## Dashboard

Affiche les réseaux

## Réseau

Affiche les profils

## Profil

Affiche :

* tâches
* calendrier
* contenus

## Tâche

Peut être marquée comme traitée

## Contenu

Peut être lié à une tâche

C’est ça, ton noyau produit.

---