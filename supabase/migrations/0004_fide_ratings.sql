create table public.fide_ratings (
  id smallint primary key check (id = 1),
  edition text not null check (edition ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'),
  world jsonb not null check (jsonb_typeof(world) = 'array' and jsonb_array_length(world) = 100),
  countries jsonb not null check (jsonb_typeof(countries) = 'object'),
  national jsonb not null check (jsonb_typeof(national) = 'object' and national ? 'BR' and jsonb_array_length(national->'BR') = 100),
  etag text,
  modified text
);

alter table public.fide_ratings enable row level security;
revoke all on public.fide_ratings from public, anon, authenticated;
grant select on public.fide_ratings to anon, authenticated;
create policy "Public classical rankings" on public.fide_ratings for select using (true);
grant select, insert, update on public.fide_ratings to service_role;
