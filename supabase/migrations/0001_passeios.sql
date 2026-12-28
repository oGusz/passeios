-- Passeios: tabelas próprias (prefixo pa_) dentro do projeto do Cogitare.
-- Mesmo login do Cogitare; dados, grupos e convites separados.

create table public.pa_grupos (
  id uuid primary key default gen_random_uuid(),
  nome text not null check (char_length(nome) between 1 and 60),
  codigo text not null unique,
  regras jsonb check (regras is null or jsonb_typeof(regras) = 'object'),
  criado_em timestamptz not null default now()
);

create table public.pa_membros (
  id uuid primary key default gen_random_uuid(),
  grupo_id uuid not null references public.pa_grupos (id) on delete cascade,
  user_id uuid not null unique references auth.users (id) on delete cascade,
  nome text not null check (char_length(nome) between 1 and 40),
  entrou_em timestamptz not null default now()
);
create index pa_membros_grupo on public.pa_membros (grupo_id);

create table public.pa_passeios (
  id uuid primary key default gen_random_uuid(),
  grupo_id uuid not null references public.pa_grupos (id) on delete cascade,
  nome text not null check (char_length(nome) between 1 and 80),
  tipo text not null default 'outro' check (tipo in ('restaurante', 'bar', 'bate_volta', 'viagem', 'outro')),
  quando text not null default 'sem_data' check (quando in ('sem_data', 'mes', 'dia')),
  data date,
  data_fim date,
  pessoas smallint not null default 2 check (pessoas between 1 and 50),
  internacional boolean not null default false,
  custos jsonb not null default '[]' check (jsonb_typeof(custos) = 'array'),
  inclui text[] not null default '{}',
  links jsonb not null default '[]' check (jsonb_typeof(links) = 'array'),
  local text check (local is null or char_length(local) <= 120),
  melhor_meses smallint[] not null default '{}' check (melhor_meses <@ '{1,2,3,4,5,6,7,8,9,10,11,12}'::smallint[]),
  clima jsonb check (clima is null or jsonb_typeof(clima) = 'array'),
  anotacao text check (anotacao is null or char_length(anotacao) <= 2000),
  comprado_em timestamptz,
  criado_por uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint pa_data_conforme_quando check (
    (quando = 'sem_data' and data is null and data_fim is null) or (quando in ('mes', 'dia') and data is not null)),
  constraint pa_mes_no_dia_1 check (quando <> 'mes' or extract(day from data) = 1),
  constraint pa_fim_depois check (data_fim is null or (quando = 'dia' and data_fim >= data))
);
create index pa_passeios_grupo on public.pa_passeios (grupo_id);

create function private.pa_toca_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end
$$;
create trigger pa_passeios_updated_at before update on public.pa_passeios
  for each row execute function private.pa_toca_updated_at();

-- ───────────── Funções ─────────────
create function private.pa_meu_grupo_id() returns uuid
language sql stable security definer set search_path = '' as $$
  select grupo_id from public.pa_membros where user_id = (select auth.uid())
$$;

create function private.pa_gerar_codigo() returns text
language plpgsql volatile set search_path = '' as $$
declare
  alfabeto constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  v_codigo text;
  i int;
begin
  loop
    v_codigo := '';
    for i in 1..6 loop
      v_codigo := v_codigo || substr(alfabeto, 1 + (get_byte(extensions.gen_random_bytes(1), 0) % 32), 1);
    end loop;
    exit when not exists (select 1 from public.pa_grupos where pa_grupos.codigo = v_codigo);
  end loop;
  return v_codigo;
end
$$;

create function public.pa_criar_grupo(p_nome text, p_seu_nome text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  gid uuid;
begin
  if auth.uid() is null then raise exception 'nao_autenticado'; end if;
  if exists (select 1 from public.pa_membros where user_id = auth.uid()) then raise exception 'ja_tem_grupo'; end if;
  insert into public.pa_grupos (nome, codigo) values (trim(p_nome), private.pa_gerar_codigo()) returning id into gid;
  insert into public.pa_membros (grupo_id, user_id, nome) values (gid, auth.uid(), trim(p_seu_nome));
  return gid;
end
$$;

create function public.pa_entrar_grupo(p_codigo text, p_seu_nome text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  gid uuid;
begin
  if auth.uid() is null then raise exception 'nao_autenticado'; end if;
  if exists (select 1 from public.pa_membros where user_id = auth.uid()) then raise exception 'ja_tem_grupo'; end if;
  select id into gid from public.pa_grupos where codigo = upper(trim(p_codigo));
  if gid is null then raise exception 'codigo_invalido'; end if;
  insert into public.pa_membros (grupo_id, user_id, nome) values (gid, auth.uid(), trim(p_seu_nome));
  return gid;
end
$$;

-- Sair não apaga o grupo nem os passeios: quem ficou continua com tudo.
create function public.pa_sair_grupo() returns void
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.pa_membros where user_id = auth.uid();
end
$$;

revoke all on function private.pa_meu_grupo_id(), private.pa_gerar_codigo(), private.pa_toca_updated_at(),
  public.pa_criar_grupo(text, text), public.pa_entrar_grupo(text, text), public.pa_sair_grupo()
  from public, anon;
grant execute on function private.pa_meu_grupo_id(),
  public.pa_criar_grupo(text, text), public.pa_entrar_grupo(text, text), public.pa_sair_grupo()
  to authenticated;

-- ───────────── Permissões e RLS ─────────────
revoke all on public.pa_grupos, public.pa_membros, public.pa_passeios from anon, authenticated;
grant select on public.pa_grupos to authenticated;
grant update (nome, regras) on public.pa_grupos to authenticated;
grant select on public.pa_membros to authenticated;
grant update (nome) on public.pa_membros to authenticated;
grant select, insert, update, delete on public.pa_passeios to authenticated;

alter table public.pa_grupos enable row level security;
alter table public.pa_membros enable row level security;
alter table public.pa_passeios enable row level security;

create policy "pa grupo: membros veem" on public.pa_grupos
  for select to authenticated using (id = (select private.pa_meu_grupo_id()));
create policy "pa grupo: membros editam nome e regras" on public.pa_grupos
  for update to authenticated using (id = (select private.pa_meu_grupo_id()))
  with check (id = (select private.pa_meu_grupo_id()));

create policy "pa membros: grupo vê" on public.pa_membros
  for select to authenticated using (grupo_id = (select private.pa_meu_grupo_id()));
create policy "pa membros: cada um muda o próprio nome" on public.pa_membros
  for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy "pa passeios: grupo vê" on public.pa_passeios
  for select to authenticated using (grupo_id = (select private.pa_meu_grupo_id()));
create policy "pa passeios: grupo cria" on public.pa_passeios
  for insert to authenticated with check (grupo_id = (select private.pa_meu_grupo_id()));
create policy "pa passeios: grupo edita" on public.pa_passeios
  for update to authenticated using (grupo_id = (select private.pa_meu_grupo_id()))
  with check (grupo_id = (select private.pa_meu_grupo_id()));
create policy "pa passeios: grupo apaga" on public.pa_passeios
  for delete to authenticated using (grupo_id = (select private.pa_meu_grupo_id()));

-- ───────────── Ao vivo ─────────────
alter table public.pa_membros replica identity full;
alter table public.pa_passeios replica identity full;
alter publication supabase_realtime add table public.pa_membros, public.pa_passeios;
