# 🚀 Content Planner

**Content Planner** est un orchestrateur éditorial moderne conçu pour centraliser, prioriser et automatiser la planification de contenu multi-plateforme. 

Fini les fichiers Excel éparpillés. Gérez vos réseaux sociaux avec une source de vérité unique et un moteur de planification intelligent.

## ✨ Fonctionnalités Clés

### 🗓️ Dashboard Éditorial Global
Une vue d'ensemble sur le mois ou la semaine de tous vos réseaux connectés. Identifiez les trous dans votre planning en un clin d'œil.

### 🧠 Moteur de Planification Unifié
Le cœur du projet (`src/lib/content-planning.ts`) fusionne intelligemment trois types d'éléments :
- **Contenus Fixes** : Posts avec une date de publication arrêtée.
- **Sujets (Topics)** : Idées et tâches sans date fixe qui viennent remplir automatiquement vos créneaux libres.
- **Placeholders** : Générés automatiquement pour atteindre vos objectifs mensuels (ex: 12 posts/mois).

### 🎨 Identités de Marque Vibrantes
Cohérence visuelle totale avec les couleurs et logos officiels (Instagram, TikTok, YouTube, LinkedIn, X, etc.) intégrés nativement pour un "Wow effect" immédiat.

### ⚡ Flux de Production Agile
- **Tables de Contenu** : Organisez vos sujets par thématiques ou campagnes.
- **Conversion Rapide** : Transformez une simple idée (Topic) en post planifié en un clic depuis le calendrier.
- **Quick Add** : Ajoutez des tâches directement sur les jours disponibles du calendrier.

## 🛠️ Stack Technique

- **Frontend** : [Next.js 16](https://nextjs.org/) (App Router), React 19.
- **Base de données & Auth** : [Supabase](https://supabase.com/).
- **Styling** : Tailwind CSS avec un système de thèmes (Clair/Sombre).
- **Gestion des Dates** : `date-fns` pour des calculs de planning ultra-précis.
- **Icônes** : Lucide React + Icônes de réseaux sur mesure.

## 🚀 Installation

1. **Cloner le projet**
   ```bash
   git clone [url-du-repo]
   cd content-planner
   ```

2. **Installer les dépendances**
   ```bash
   npm install
   ```

3. **Variables d'environnement**
   Créez un fichier `.env.local` avec vos identifiants Supabase :
   ```env
   NEXT_PUBLIC_SUPABASE_URL=votre_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=votre_cle_anon
   ```

4. **Lancer le serveur de développement**
   ```bash
   npm run dev
   ```

## 🏗️ Architecture des Données

Le projet repose sur une structure hiérarchique simple et puissante :
- **Networks** : Définit l'identité (ex: Instagram, YouTube).
- **Profiles** : Comptes spécifiques (ex: @Antigravity_Official) avec leurs jours actifs et quota de posts.
- **Content Boards** : Tableaux thématiques pour organiser les idées.
- **Tasks & Contents** : Les unités atomiques de votre planning.

---

Développé avec ❤️ pour simplifier la vie des créateurs de contenu.
