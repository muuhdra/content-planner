create table if not exists public.content_boards (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_content_boards_profile_id on public.content_boards(profile_id);

alter table public.contents
add column if not exists board_id uuid references public.content_boards(id) on delete set null;

create index if not exists idx_contents_board_id on public.contents(board_id);

insert into public.content_boards (profile_id, name)
select p.id, 'Tableau principal'
from public.profiles p
where not exists (
  select 1
  from public.content_boards cb
  where cb.profile_id = p.id
);

update public.contents c
set board_id = cb.id
from public.content_boards cb
where cb.profile_id = c.profile_id
  and cb.name = 'Tableau principal'
  and c.board_id is null;

drop trigger if exists set_content_boards_updated_at on public.content_boards;
create trigger set_content_boards_updated_at
before update on public.content_boards
for each row
execute function public.set_updated_at();
