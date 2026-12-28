# Várias listas por pessoa — desenho

**Por quê:** o Gustavo tem as viagens com a namorada e quer chamar amigos para uma ou duas delas. Hoje cada pessoa só pode estar em uma lista (o banco bloqueia a segunda), então chamar amigos obrigaria a sair da lista do casal.

**Metas**
- Uma pessoa pode estar em quantas listas quiser; cada lista tem nome, membros, código de convite e regras de antecedência próprios.
- No topo de Próximos, o nome da lista aberta é um seletor: trocar de lista, criar uma nova ou entrar com código.
- Lista, Calendário e Algum dia mostram só a lista aberta.
- "Comprar logo" junta os prazos de todas as listas da pessoa; cada item de outra lista mostra o nome dela. Tocar num item de outra lista abre aquela lista e o passeio.
- O link de convite funciona mesmo para quem já tem lista: abre "Entrar na lista" com o código preenchido; entrar numa lista em que já está só abre essa lista.
- Ajustes trata da lista aberta: nome da lista (editável), membros, código, seu nome nela, antecedências e "Sair desta lista".
- Amigos só veem as listas em que entraram.

**Não-metas:** mover passeio entre listas, remover outra pessoa da lista, apagar lista, papéis (dono/convidado).

**Antimetas:** um passeio salvo na lista errada; alguém ver passeios de uma lista em que não está; perder dados existentes na migração; atrapalhar o Cogitare (mesmo projeto Supabase).

**Restrições:** banco compartilhado com o Cogitare (só tabelas `pa_`); migração aplicada ao vivo sem apagar dados; o app publicado antigo continua funcionando no intervalo entre migração e novo deploy (com uma lista por pessoa).

**Abordagens**
1. *Várias listas por pessoa* (escolhida): tira a regra "uma lista por pessoa"; o acesso passa a ser "sou membro desta lista". Encaixa no modelo atual; cada viagem com amigos é uma lista.
2. Compartilhar um passeio com convidados: exige permissões por passeio e convidados vendo parte de uma lista; mais complexo e foge do modelo de grupo.

**Decidido com ele:** abordagem 1; "Comprar logo" junta todas as listas, com o nome da lista em cada item; o resto mostra só a lista aberta.

**Decisões de construção (minhas)**
- Banco: troca `unique (user_id)` por `unique (grupo_id, user_id)`; função `private.pa_meus_grupos()` (conjunto) substitui `pa_meu_grupo_id()` nas políticas; `pa_entrar_grupo` devolve o id se já for membro; `pa_sair_grupo(p_grupo)` sai só daquela lista.
- A lista aberta fica salva no aparelho (`passeios-lista`); sem escolha válida, abre a lista mais antiga da pessoa.
- Ao criar ou entrar numa lista, o nome da pessoa vem preenchido com o nome que ela usa na lista aberta.
- Editar um passeio nunca troca a lista dele: o `grupo_id` só é enviado ao criar.
- Ao sair da última lista, volta para "Vamos começar".
- No "Comprar logo", o prazo de cada passeio usa as antecedências da lista dele.
- Ao vivo: um canal com filtro `grupo_id=in.(…)` cobre todas as listas da pessoa.
