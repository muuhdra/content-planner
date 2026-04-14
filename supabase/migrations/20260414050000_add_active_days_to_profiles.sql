-- Migration: Add scheduling parameters to profiles
alter table public.profiles add column if not exists active_days text[] default '{}';
alter table public.profiles add column if not exists posts_per_day integer default 1;

-- Pre-fill with network defaults where possible (optional but helpful)
update public.profiles p
set active_days = n.active_days
from public.networks n
where p.network_id = n.id and (p.active_days is null or array_length(p.active_days, 1) is null);
