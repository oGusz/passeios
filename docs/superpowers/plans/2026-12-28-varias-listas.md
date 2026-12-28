# Várias listas por pessoa — plano

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** permitir que uma pessoa esteja em várias listas, trocando a lista aberta por um seletor, com "Comprar logo" juntando todas.

**Architecture:** o banco troca "uma lista por pessoa" por "sou membro desta lista" (políticas com `private.pa_meus_grupos()`). O hook carrega todas as listas e passeios da pessoa, expõe a lista aberta (guardada no aparelho) e filtra o resto por ela. Telas ganham seletor de lista, rótulo de lista no "Comprar logo" e entrar/criar lista a partir do app.

**Tech Stack:** Supabase (Postgres, RLS, Realtime), React 19, TypeScript, Vitest.

**Spec:** docs/superpowers/specs/2026-12-28-varias-listas-design.md

## Global Constraints
- Só tabelas e funções `pa_`; nenhuma mudança no Cogitare. Migração sem apagar dados.
- Editar um passeio nunca envia `grupo_id`; só criar envia (lista aberta).
- Chave do aparelho: `passeios-lista`.
- Erros novos em pt-BR via `friendlyError`.

## Review Focus
1. Editar um passeio com outra lista aberta não muda a lista dele.
2. Sair da lista aberta abre outra lista; sair da última mostra "Vamos começar".
3. Lista salva no aparelho que não existe mais (saiu dela) → abre a mais antiga.
4. Link de convite de uma lista em que já está → abre essa lista, sem erro.
5. "Comprar logo" com duas listas de antecedências diferentes calcula cada prazo pela regra da própria lista; tocar num item de outra lista abre aquela lista e o passeio.

---

### Task 1: Banco
**Files:** Create `supabase/migrations/0002_varias_listas.sql`
- [ ] `pa_membros`: remover `unique (user_id)`, criar `unique (grupo_id, user_id)` e índice em `user_id`.
- [ ] `private.pa_meus_grupos() returns setof uuid` (security definer, stable); recriar as 7 políticas com `in (select private.pa_meus_grupos())`; apagar `pa_meu_grupo_id()`.
- [ ] `pa_criar_grupo` sem a checagem `ja_tem_grupo`; `pa_entrar_grupo` devolve o id se já for membro; `pa_sair_grupo(p_grupo uuid)` substitui a versão sem argumento. Grants como na 0001.
- [ ] Aplicar ao vivo e testar numa transação desfeita: duas pessoas, duas listas; cada uma vê só as suas; quem está nas duas vê as duas; entrar duas vezes devolve o mesmo id; sair de uma mantém a outra; de fora não cria passeio. Expected: todas as linhas "ok". Commit.

### Task 2: Regras puras
**Files:** Create `src/domain/listas.ts`, `tests/listas.test.ts`; Modify `src/domain/aviso.ts`, `tests/aviso.test.ts`
**Interfaces:**
- Produces `escolherLista(minhas: { grupo_id: string; entrou_em: string }[], salva: string | null): string | null` — a salva se ainda for minha; senão a de `entrou_em` mais antigo; sem listas, null.
- Produces `comprarLogo(passeios, hoje, regras: Regras | ((p: Passeio) => Regras) = REGRAS_PADRAO)`.
- [ ] Testes: salva válida; salva que não existe → mais antiga; vazio → null. Comprar logo com função de regras usa a regra de cada passeio (mesmo valor, listas diferentes → prazos diferentes).
- [ ] Ver falhar, implementar, ver passar, commit.

### Task 3: Dados
**Files:** Modify `src/data/useGrupo.ts`, `src/data/api.ts`, `src/domain/types.ts`
**Interfaces (EstadoGrupo):** acrescenta `listas: Grupo[]` (todas as minhas), `meusMembros: Membro[]`, `todosPasseios: Passeio[]`, `regrasDe: (grupoId: string) => Regras`, `trocarLista: (grupoId: string) => void`; `grupo`, `eu`, `membros`, `passeios`, `regras` passam a ser os da lista aberta.
- [ ] api: `sairDoGrupo(grupoId)`, `renomearLista(grupoId, nome)`; `salvarPasseio(campos, id?)` omite `grupo_id` no update; `friendlyError` para nome de lista vazio.
- [ ] Ao vivo: um canal com `grupo_id=in.(ids)` em `pa_passeios` e `pa_membros`, mais exclusões sem filtro.
- [ ] Verificar `npx tsc --noEmit -p .`, `npx vitest run`. Commit.

### Task 4: Telas
**Files:** Create `src/components/SeletorLista.tsx`; Modify `src/App.tsx`, `src/screens/Principal.tsx`, `src/screens/Proximos.tsx`, `src/screens/Comecar.tsx`, `src/screens/Ajustes.tsx`, `src/screens/Formulario.tsx`, `src/styles.css`
- [ ] Próximos: botão com o nome da lista (com seta) abre o seletor (folha de baixo): listas com a aberta marcada, "Nova lista", "Entrar com código".
- [ ] "Comprar logo" usa `todosPasseios` e `regrasDe`; itens de outra lista mostram o nome dela; tocar troca a lista e abre o passeio.
- [ ] Comecar vira reutilizável: `modoInicial`, `codigoInicial`, `onCancelar?`, `onPronto(gid)`; Principal abre como tela por cima para nova lista/entrar; o link `?convite=` com listas já existentes abre "Entrar" preenchido.
- [ ] Ajustes: nome da lista editável, "Sair desta lista"; mensagem de convite com o nome da lista.
- [ ] Verificar tsc, testes, build e, no navegador com dados simulados de duas listas: trocar lista, criar, entrar, comprar logo com item de outra lista, sair. Commit.

### Task 5: Publicar
- [ ] Revisão final do ramo; juntar ao `main`; enviar ao GitHub (a migração já está aplicada desde a Task 1).
