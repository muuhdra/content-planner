alter table public.networks
add column if not exists display_order integer;

with ordered_networks as (
  select
    id,
    row_number() over (order by created_at asc, name asc) - 1 as next_display_order
  from public.networks
)
update public.networks
set display_order = ordered_networks.next_display_order
from ordered_networks
where public.networks.id = ordered_networks.id
  and public.networks.display_order is null;

alter table public.networks
alter column display_order set default 0;

update public.networks
set display_order = 0
where display_order is null;

alter table public.networks
alter column display_order set not null;
