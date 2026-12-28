# Passeios — entrega 1 · plano

> Execução inline (superpowers:executing-plans), TDD nas regras, revisor final.

**Goal:** PWA dos passeios do casal, com lista/calendário, cadastro por blocos, aviso de compra, melhor época, clima, cores das estações e tema escuro.
**Architecture:** React + Vite PWA; Supabase do Cogitare (tabelas `pa_*`, RLS por grupo, Realtime); regras puras em `src/domain` testadas com Vitest; Open-Meteo direto do navegador.
**Tech Stack:** React 19, TypeScript 7, Vite 8, vite-plugin-pwa 2, supabase-js 2, Vitest 5.
**Spec:** `docs/superpowers/specs/2026-12-27-passeios-design.md`

## Global Constraints
- Datas `YYYY-MM-DD` no fuso America/Sao_Paulo; semana do calendário começa no domingo.
- Valores em reais, inteiros ou com centavos; formato `R$ 9.800` / `R$ 1.234,50`.
- Antecedência padrão: ≤300 → 7 dias; ≤1500 → 1 mês; ≤5000 → 3 meses; >5000 → 10 meses; internacional → 10 meses.
- Estações: verão 21/12–19/03, outono 20/03–20/06, inverno 21/06–21/09, primavera 22/09–20/12.
- Interface e mensagens em português do Brasil; alvos de toque ≥ 44 px; contraste ≥ 4,5:1.

## Review Focus
1. "Comprar até" de 1 mês ou 10 meses antes de 31/03 cai num dia que existe (28/02, 31/05).
2. Passeio com "só o mês" de março: aviso conta a partir de 1/3; melhor época compara com março.
3. Passeio de vários dias (20 a 27/12) aparece uma vez na lista e marca os 8 dias no calendário.
4. Total com valor vazio, "0" ou texto não quebra (sem NaN; sem aviso).
5. Quem entra no grupo do outro vê os passeios dele; quem não é do grupo não vê nada (RLS).

### Task 1 — Base do projeto
package.json, vite.config (manifest próprio), index.html, fontes, CI, .env.example, README inicial.
### Task 2 — Regras (src/domain + tests)
`money.ts` (parseValor, total, formatBRL) · `aviso.ts` (antecedencia, compraAte, comprarLogo) · `estacao.ts` · `epoca.ts` (foraDaEpoca, textoMelhorEpoca) · `agenda.ts` (link do Google Agenda, link do Maps) · `lista.ts` (próximos por mês, algum dia, dias do passeio) · `calendario.ts` (grade do mês, marcas) · `clima.ts` (resumo mensal e nível de chuva) · `labels.ts` (datas por extenso).
### Task 3 — Banco (supabase/migrations/0001_passeios.sql)
Tabelas `pa_grupos`, `pa_membros`, `pa_passeios`, RLS, funções de grupo, Realtime.
### Task 4 — Dados
`src/data/api.ts`, `src/data/useGrupo.ts`, `src/data/clima.ts` (Open-Meteo).
### Task 5 — Telas
Login, Começar, Próximos (lista + calendário), Detalhe, Formulário (novo/editar), Algum dia, Ajustes, barra de abas, cores da estação e tema.
### Task 6 — Verificação
Testes, build, capturas claro/escuro, revisão final, push.
