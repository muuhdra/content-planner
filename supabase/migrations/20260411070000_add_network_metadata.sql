alter table public.networks
add column if not exists color text,
add column if not exists active_days text[] not null default '{}';

update public.networks
set
  color = case slug
    when 'instagram' then '#FF9E2C'
    when 'tiktok' then '#9D82CE'
    when 'pinterest' then '#E09F9F'
    when 'x' then '#7297C1'
    when 'linkedin' then '#95B88B'
    when 'youtube' then '#CC4E4E'
    else color
  end,
  active_days = case slug
    when 'instagram' then array['Lundi', 'Samedi', 'Dimanche']
    when 'tiktok' then array['Vendredi', 'Samedi']
    when 'pinterest' then array['Mardi', 'Jeudi']
    when 'x' then array['Mardi', 'Vendredi']
    when 'linkedin' then array['Mercredi', 'Jeudi']
    when 'youtube' then array['Mercredi', 'Dimanche']
    else active_days
  end;

insert into public.networks (name, slug, icon, color, active_days)
values ('Pinterest', 'pinterest', 'help-circle', '#E09F9F', array['Mardi', 'Jeudi'])
on conflict (slug) do update
set
  icon = excluded.icon,
  color = excluded.color,
  active_days = excluded.active_days;
