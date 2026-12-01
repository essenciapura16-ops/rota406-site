-- Rota 406 — permissões de acesso pela API (rode depois do schema.sql)
-- Supabase → Editor SQL → Nova consulta → cole → Run.
-- As regras de segurança (RLS) do schema.sql continuam decidindo o que cada um vê e altera.

grant usage on schema public to anon, authenticated, service_role;

-- Site (público) e painel (logado) leem o estoque; o RLS esconde as vendidas do público
grant select on public.motos to anon, authenticated;

-- Painel: o RLS só deixa passar quem está na lista de administradores
grant insert, update, delete on public.motos to authenticated;

-- Chave secreta (migração feita no computador)
grant all on public.motos to service_role;
grant all on public.admins to service_role;

grant execute on function public.is_admin() to anon, authenticated, service_role;
