# Passeios (nome provisório) — design

Data: 2026-12-27 · Telas aprovadas pelo Gustavo no canvas "App de passeios — telas" (https://claude.ai/artifact/KaiDExqiGnppmZamdNkzkg).

## Intenção
App para o Gustavo e a namorada guardarem os passeios e viagens que querem fazer (restaurante, bar, bate-volta para praia ou cachoeira, viagem longa) e não perderem a hora de pagar. Grátis, para uso próprio por enquanto; pode virar produto depois.

Nas palavras dele: data que gostaria de ir, nome, localização, link de referência (vídeo do Instagram, página do lugar); aviso alguns meses antes para pagar, um ano ou mais para viagens caras (ex.: Chile no fim do ano, avisar em janeiro ou fevereiro); indicação quando a data marcada não é a melhor época (ex.: Holambra marcada em março, melhor em outra época).

## Objetivos
- Cadastrar um passeio em segundos: só o nome é obrigatório; o resto entra por botões "+" (valor, não incluso, link, local, melhor época, anotação).
- Ver o que vem pela frente em lista (padrão) ou calendário.
- Saber quando comprar: aviso pela antecedência ligada ao total.
- Saber se a data é boa: melhor época marcada pela pessoa + chuva média do mês.
- Lista compartilhada pelo casal, ao vivo.

## Não-objetivos (entrega 1)
- WhatsApp e SMS (pagos).
- E-mail próprio do app (sem domínio, os serviços grátis só mandam para o dono da conta).
- Notificação enviada pelo app (entrega 2: função agendada no Supabase + web push).
- Compras ou reservas dentro do app.

## Anti-objetivos
- Ter custo mensal.
- Exigir preencher muita coisa para salvar um lugar.
- Avisar tanto que a pessoa passa a ignorar.

## Restrições
- Custo zero. O Supabase grátis permite 2 projetos e o Gustavo já tem 2: o app usa o projeto do Cogitare (`casa-em-dia`), com tabelas próprias (`pa_…`) e o mesmo login.
- Open-Meteo é grátis só para uso não comercial: serve agora; revisar antes de vender.
- Sem chave de API do Google: Maps e Agenda por link.

## Caminhos considerados
| Caminho | A favor | Contra |
|---|---|---|
| **1. App separado no banco do Cogitare** ✅ | Custo zero, marca e endereço próprios, mesmo login, mesma base técnica | Dois apps no mesmo banco (dá para separar depois) |
| 2. Aba dentro do Cogitare | O mais rápido | Mistura produtos; cores brigam com o azul do Cogitare |
| 3. App com projeto novo no Supabase | Separação limpa | Pausar um projeto ou pagar |

Escolhido pelo Gustavo: **1**, em duas entregas.

## Decidido com o Gustavo
- Aviso de pagamento = um aviso na hora de comprar (não plano de juntar dinheiro).
- Antecedência pelo total (editável em Ajustes): até R$ 300 → 1 semana; até R$ 1.500 → 1 mês; até R$ 5.000 → 3 meses; acima → 10 meses; viagem internacional → 10 meses.
- Total = valor + não inclusos com preço, por pessoa × pessoas (padrão 2).
- Sem data → lista "Algum dia"; o aviso só existe com data (e total).
- Data pode ser "só o mês" ou "dia certo".
- Tela inicial em lista, com troca para calendário.
- Visual próprio; cores mudam com a estação (hemisfério sul): verão laranja pôr do sol, outono vinho, inverno roxo-ipê, primavera rosa; azul do clima e amarelo dos avisos fixos; claro e escuro (automático, claro, escuro). Opção de desligar as cores da estação.
- Entrega 1: avisos pelo Google Agenda (botões que criam o evento do passeio e o "Comprar até"); entrega 2: notificação do app.

## Decisões do Claude
- Tabelas: `pa_grupos` (nome, código de convite, regras de antecedência), `pa_membros` (uma pessoa por grupo na v1), `pa_passeios` (custos e links em jsonb; clima calculado guardado em jsonb).
- RLS por grupo, funções `pa_criar_grupo`, `pa_entrar_grupo`, `pa_sair_grupo` (mesmo padrão do Cogitare).
- Clima: geocodificação e histórico diário do Open-Meteo (últimos 10 anos), resumido por mês no aparelho e salvo no passeio.
- Agenda: link do Google Agenda para evento de dia inteiro (um link por evento: passeio e lembrete de compra).
- "Comprar logo": não comprados com "comprar até" nos próximos 30 dias ou já vencido, e passeio ainda por vir.
- Estações por data fixa: verão 21/12–19/03, outono 20/03–20/06, inverno 21/06–21/09, primavera 22/09–20/12.
- Fontes Sofia Sans e Sofia Sans Condensed, empacotadas no app.

## Fica para o construtor
Estrutura de pastas, textos de erro, ícone provisório.
