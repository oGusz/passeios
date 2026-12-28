# Animações — plano

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** dar movimento ao app (troca de telas com direção, toque, blocos, calendário, carimbo de compra) sem atrasar ninguém.

**Architecture:** um utilitário `comTransicao` envolve cada troca de estado visual na API View Transitions do navegador (com `flushSync`), marcando a direção em `data-transicao` no `<html>`; o CSS escolhe os quadros-chave por direção. Animações de entrada (blocos, carimbo, avisos) são CSS puro. A navegação passa a informar a direção de cada mudança.

**Tech Stack:** React 19, TypeScript, CSS, View Transitions API, Vitest.

**Spec:** docs/superpowers/specs/2026-12-28-animacoes-design.md

## Global Constraints
- Nada acima de 0,3 s; nenhuma animação em repetição; nenhuma dependência nova.
- `prefers-reduced-motion: reduce` → sem transições nem animações (já existe a regra global; `comTransicao` também não anima).
- Navegador sem `startViewTransition` → a mudança acontece na hora, sem erro.
- A barra de abas não se mexe nas trocas de tela (`view-transition-name` próprio).

## Review Focus
1. Duas trocas seguidas rápidas (voltar duas vezes durante a animação): nenhuma mudança de estado se perde.
2. Remover um bloco e salvar logo em seguida: os dados do bloco removido não são salvos; reabrir durante a saída mostra o bloco.
3. O carimbo só anima na passagem de "não comprado" para "comprado"; abrir um passeio já comprado ou tocar em Desfazer não anima.
4. Navegador sem View Transitions (Firefox, Safari antigo) e "reduzir movimento": o app funciona igual, parado.
5. Popstate (voltar do celular) usa a direção "volta".

---

### Task 1: Transições e direção da navegação
**Files:** Create `src/lib/transicao.ts`, `tests/transicao.test.ts`; Modify `src/lib/navegacao.ts`, `tests/navegacao.test.ts`
**Interfaces:**
- Produces: `type Direcao = 'frente' | 'volta' | 'troca' | 'aba' | 'proximo' | 'anterior'`; `comTransicao(direcao: Direcao, atualizar: () => void, doc?: DocTransicao): void`, onde `DocTransicao = { documentElement: { dataset: Record<string, string | undefined> }; startViewTransition?: (cb: () => void) => unknown }` e o padrão é `document`; respeita `matchMedia('(prefers-reduced-motion: reduce)')` quando existir.
- Produces: `criarNavegacao` chama `aoMudar(topo, direcao)` com `'frente'` em `abrir`, `'troca'` em `trocar`, `'volta'` em `aoVoltar`.
- [ ] Testes: `comTransicao` usa `startViewTransition` e marca `dataset.transicao = direcao`; sem `startViewTransition` chama `atualizar` direto; com movimento reduzido chama direto. Navegação: abrir → `frente`, trocar → `troca`, voltar do celular → `volta`.
- [ ] Ver falhar; implementar; ver passar; commit.

### Task 2: Telas e CSS das trocas
**Files:** Modify `src/screens/Principal.tsx`, `src/screens/Proximos.tsx`, `src/screens/Calendario.tsx`, `src/styles.css`
**Interfaces:** Consumes `comTransicao`, `criarNavegacao(…, (t, d) => …)`.
- [ ] Principal: mudanças da navegação e troca de aba via `comTransicao`. Proximos: Lista/Calendário com `'troca'`. Calendario: setas com `'proximo'`/`'anterior'`.
- [ ] CSS: `::view-transition-old/new(root)` por `html[data-transicao=…]`; `.abas { view-transition-name: abas }`; afundar ao toque (`:active`, `scale(.97)`, 120 ms) em canhoto, botões, chips, fab.
- [ ] Verificar: `npx tsc --noEmit -p .`, `npx vitest run`, `npm run build` sem erros; no navegador, abrir/voltar/aba/calendário sem erro na página. Commit.

### Task 3: Blocos, carimbo e avisos
**Files:** Create `src/domain/compra.ts`, `tests/compra.test.ts`; Modify `src/screens/Formulario.tsx`, `src/screens/Detalhe.tsx`, `src/styles.css`
**Interfaces:** Produces `acabouDeComprar(antes: string | null | undefined, agora: string | null): boolean` (true só quando `antes === null` e `agora` preenchido; `undefined` = primeira vez que a tela vê o passeio → false).
- [ ] Teste de `acabouDeComprar` (null→data true; undefined→data false; data→data false; data→null false); ver falhar; implementar; passar.
- [ ] Formulario: `fechar(b)` tira o bloco dos dados na hora e o mantém em `saindo` por 180 ms só para animar; `abrir(b)` cancela a saída. `.bloco` e linhas novas entram com `abre`; `.saindo` recolhe.
- [ ] Detalhe: caixa "comprado" com carimbo; classe `carimbando` só quando `acabouDeComprar`; `navigator.vibrate?.(35)` nessa hora. `.caixa-compra` e `.faixa-epoca` com `chama` uma vez.
- [ ] Verificar como na Task 2; commit.

### Task 4: Vídeo
- [ ] Gravar com Playwright (390×844) os fluxos: abrir passeio, editar, abrir bloco, voltar, aba, lista↔calendário, mês, "Já comprei"; converter para MP4 (H.264, `-preset veryfast`) e enviar ao Gustavo antes de qualquer push.
