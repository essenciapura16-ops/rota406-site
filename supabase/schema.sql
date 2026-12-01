-- Rota 406 Multimotos — estrutura do estoque no Supabase
-- Depois deste arquivo, rode também o supabase/permissoes.sql.
-- Como usar: Supabase → SQL Editor → New query → cole tudo → Run.
-- Pode rodar de novo sem problema (não apaga dados).

-- 1) Quem pode mexer no painel (só e-mails desta lista)
create table if not exists public.admins (
  email text primary key
);
alter table public.admins enable row level security;
-- ninguém lê/escreve essa tabela pelo site; só pelo painel do Supabase

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admins where email = lower(auth.jwt() ->> 'email'));
$$;

-- 2) Estoque
create table if not exists public.motos (
  id          text primary key,
  marca       text not null,
  modelo      text not null,
  ano         int,
  km          int,
  potencia    text,
  categoria   text not null default 'street'
              check (categoria in ('street', 'trail', 'scooter', 'esportiva')),
  condicao    text not null default 'seminova'
              check (condicao in ('seminova', 'repasse', 'eletrica', '0km')),
  preco       int,
  fipe        int,
  destaque    text,
  cor         text default '#1B1B1B',
  fotos       text[] not null default '{}',
  ordem       int not null default 0,
  vendida     boolean not null default false,
  criado_em   timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

create or replace function public.tocar_atualizado_em()
returns trigger language plpgsql as $$
begin
  new.atualizado_em = now();
  return new;
end $$;

drop trigger if exists motos_atualizado_em on public.motos;
create trigger motos_atualizado_em before update on public.motos
for each row execute function public.tocar_atualizado_em();

alter table public.motos enable row level security;

-- Público (site): só vê motos à venda
drop policy if exists "site le motos a venda" on public.motos;
create policy "site le motos a venda" on public.motos
  for select to anon, authenticated
  using (vendida = false or public.is_admin());

-- Painel: só administradores criam, editam e apagam
drop policy if exists "admin insere" on public.motos;
create policy "admin insere" on public.motos
  for insert to authenticated with check (public.is_admin());

drop policy if exists "admin edita" on public.motos;
create policy "admin edita" on public.motos
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin apaga" on public.motos;
create policy "admin apaga" on public.motos
  for delete to authenticated using (public.is_admin());

-- 3) Fotos (bucket público "motos"): todos veem, só admin envia/apaga
drop policy if exists "admin envia fotos" on storage.objects;
create policy "admin envia fotos" on storage.objects
  for insert to authenticated with check (bucket_id = 'motos' and public.is_admin());

drop policy if exists "admin altera fotos" on storage.objects;
create policy "admin altera fotos" on storage.objects
  for update to authenticated using (bucket_id = 'motos' and public.is_admin());

drop policy if exists "admin apaga fotos" on storage.objects;
create policy "admin apaga fotos" on storage.objects
  for delete to authenticated using (bucket_id = 'motos' and public.is_admin());

-- 4) E-mail do lojista (troque pelo e-mail criado em Authentication → Users)
insert into public.admins (email) values (lower('paulorota406@gmail.com'))
on conflict do nothing;
