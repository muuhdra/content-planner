alter table public.profiles
add column if not exists planned_posts_count integer,
add column if not exists weekly_publication_frequency integer,
add column if not exists publication_start_date date;

alter table public.profiles
drop constraint if exists profiles_planned_posts_count_check,
add constraint profiles_planned_posts_count_check
  check (planned_posts_count is null or planned_posts_count > 0),
drop constraint if exists profiles_weekly_publication_frequency_check,
add constraint profiles_weekly_publication_frequency_check
  check (
    weekly_publication_frequency is null
    or weekly_publication_frequency between 2 and 7
  );
