-- Passeios: uma pessoa pode estar em várias listas.
-- O acesso passa de "a minha lista" para "listas em que sou membro". Nenhum dado é apagado.

alter table public.pa_membros drop constraint pa_membros_user_id_key;
alter table public.pa_membros add constraint pa_membros_grupo_user unique (grupo_id, user_id);
create index pa_membros_user on public.pa_membros (user_id);

create function private.pa_meus_grupos() returns setof uuid
language sql stable security definer set search_path = '' as $$
  select grupo_id from public.pa_membros where user_id = (select auth.uid())
$$;
revoke all on function private.pa_meus_grupos() from public, anon;
grant execute on function private.pa_meus_grupos() to authenticated;

-- Políticas: mesmas regras, agora para qualquer lista em que a pessoa está.
drop policy "pa grupo: membros veem" on public.pa_grupos;
drop policy "pa grupo: membros editam nome e regras" on public.pa_grupos;
drop policy "pa membros: grupo vê" on public.pa_membros;
drop policy "pa passeios: grupo vê" on public.pa_passeios;
drop policy "pa passeios: grupo cria" on public.pa_passeios;
drop policy "pa passeios: grupo edita" on public.pa_passeios;
drop policy "pa passeios: grupo apaga" on public.pa_passeios;

create policy "pa grupo: membros veem" on public.pa_grupos
  for select to authenticated using (id in (select private.pa_meus_grupos()));
create policy "pa grupo: membros editam nome e regras" on public.pa_grupos
  for update to authenticated using (id in (select private.pa_meus_grupos()))
  with check (id in (select private.pa_meus_grupos()));
create policy "pa membros: grupo vê" on public.pa_membros
  for select to authenticated using (grupo_id in (select private.pa_meus_grupos()));
create policy "pa passeios: grupo vê" on public.pa_passeios
  for select to authenticated using (grupo_id in (select private.pa_meus_grupos()));
create policy "pa passeios: grupo cria" on public.pa_passeios
  for insert to authenticated with check (grupo_id in (select private.pa_meus_grupos()));
create policy "pa passeios: grupo edita" on public.pa_passeios
  for update to authenticated using (grupo_id in (select private.pa_meus_grupos()))
  with check (grupo_id in (select private.pa_meus_grupos()));
create policy "pa passeios: grupo apaga" on public.pa_passeios
  for delete to authenticated using (grupo_id in (select private.pa_meus_grupos()));

drop function private.pa_meu_grupo_id();

-- Criar: sem limite de uma lista por pessoa.
create or replace function public.pa_criar_grupo(p_nome text, p_seu_nome text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  gid uuid;
begin
  if auth.uid() is null then raise exception 'nao_autenticado'; end if;
  insert into public.pa_grupos (nome, codigo) values (trim(p_nome), private.pa_gerar_codigo()) returning id into gid;
  insert into public.pa_membros (grupo_id, user_id, nome) values (gid, auth.uid(), trim(p_seu_nome));
  return gid;
end
$$;

-- Entrar: quem já está na lista só recebe o id dela de volta.
create or replace function public.pa_entrar_grupo(p_codigo text, p_seu_nome text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  gid uuid;
begin
  if auth.uid() is null then raise exception 'nao_autenticado'; end if;
  select id into gid from public.pa_grupos where codigo = upper(trim(p_codigo));
  if gid is null then raise exception 'codigo_invalido'; end if;
  insert into public.pa_membros (grupo_id, user_id, nome) values (gid, auth.uid(), trim(p_seu_nome))
    on conflict (grupo_id, user_id) do nothing;
  return gid;
end
$$;

-- Sair só da lista indicada. Quem ficou continua com tudo.
drop function public.pa_sair_grupo();
create function public.pa_sair_grupo(p_grupo uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.pa_membros where user_id = auth.uid() and grupo_id = p_grupo;
end
$$;

revoke all on function public.pa_criar_grupo(text, text), public.pa_entrar_grupo(text, text), public.pa_sair_grupo(uuid)
  from public, anon;
grant execute on function public.pa_criar_grupo(text, text), public.pa_entrar_grupo(text, text), public.pa_sair_grupo(uuid)
  to authenticated;
