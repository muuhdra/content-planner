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
