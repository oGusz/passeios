# Animações — desenho curto

**Por quê:** o Gustavo achou o app "muito seco". Hoje só o interruptor tem movimento; telas, cartões e blocos aparecem de uma vez. O app deve parecer vivo, com cara de viagem, sem virar enfeite.

**Metas**
- Trocar de tela: passeio e formulário entram pela direita e saem pela direita ao voltar; entre abas, transição curta. A barra de abas não se mexe.
- Toque: cartões e botões afundam levemente ao toque.
- Blocos de "Mais informações" abrem crescendo e recolhem ao remover; linhas novas também entram assim.
- Lista ↔ Calendário com transição suave; no calendário, o mês desliza para o lado da seta tocada.
- Momento marcante (um só): ao marcar "Já comprei", um carimbo "Comprado" bate no canhoto, com vibração curta onde houver (Android). O passeio comprado mostra o carimbo parado.
- "Comprar até" e a faixa de melhor época chamam atenção uma vez ao aparecer.

**Não-metas:** animação em repetição, entrada escalonada da lista inteira, animação ao rolar, bibliotecas novas.

**Antimetas:** atrasar quem usa (nada acima de 0,3 s; nada bloqueia o toque); mexer com quem liga "reduzir movimento" (o app fica parado, como hoje).

**Restrições:** CSS e a API de transição de telas do navegador (View Transitions), com volta silenciosa quando o navegador não tem; sem dependências novas.

**Abordagens**
1. *View Transitions do navegador + animações CSS* (escolhida): troca de telas com entrada e saída sem manter a tela antiga montada; código pequeno; navegadores sem suporte simplesmente trocam sem animar.
2. Biblioteca de animação (Framer Motion): saída de telas fácil em qualquer navegador, mas +40 KB e reescrever as telas com componentes dela.
3. Só CSS na entrada: simples, mas sem saída nem direção de volta, que é o que dá a sensação de app nativo.

**Decidido com ele:** tom suave em quase tudo e um momento marcante (o carimbo); vídeo curto antes de enviar ao GitHub.

**Fica com quem constrói:** curvas e durações exatas (0,15–0,3 s), visual do carimbo dentro da paleta da estação.
