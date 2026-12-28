-- O progresso de cada pessoa. Nome, e-mail e foto ficam em auth.users, criados pelo login do Google.
create table public.progress (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  -- O progresso mais cheio que o site guarda tem cerca de 210 mil bytes. O teste em limits.test.ts confere.
  data jsonb not null check (jsonb_typeof(data) = 'object' and pg_column_size(data) < 500000),
  updated_at timestamptz not null default now()
);

alter table public.progress enable row level security;

revoke all on public.progress from anon, authenticated;
grant select, insert, update, delete on public.progress to authenticated;

-- O banco confere a sessão em cada pedido: ninguém lê nem muda a linha de outra pessoa.
create policy "Cada pessoa lê o seu" on public.progress
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Cada pessoa cria o seu" on public.progress
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Cada pessoa muda o seu" on public.progress
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Cada pessoa apaga o seu" on public.progress
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Apaga a conta de quem chama, e o progresso vai junto. Assim o site não precisa de chave secreta.
create function public.delete_account() returns void
  language plpgsql security definer set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'not signed in';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;

revoke all on function public.delete_account() from public, anon;
grant execute on function public.delete_account() to authenticated;
