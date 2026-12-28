# Passeios

App para guardar os passeios e viagens que vocês querem fazer (restaurante, bar, bate-volta, viagem), marcar a data e saber a hora de comprar. Nome provisório.

## O que faz

- **Próximos:** os passeios com data, agrupados por mês, em lista ou calendário. No topo, "Comprar logo" mostra o que precisa ser comprado nos próximos 30 dias.
- **Cadastro em blocos:** só o nome é obrigatório. Valor, não incluso, link, local, melhor época e anotação entram pelos botões "+".
- **Aviso de compra:** a antecedência depende do total (valor + não inclusos, por pessoa × pessoas): até R$ 300, 1 semana; até R$ 1.500, 1 mês; até R$ 5.000, 3 meses; acima, 10 meses; viagem internacional, 10 meses. Dá para mudar em Ajustes.
- **Melhor época:** marque os melhores meses do lugar; se a data cair fora, aparece o aviso com "Mudar para…".
- **Clima:** com o local, o app mostra a chuva média de cada mês (Open-Meteo, últimos 10 anos).
- **Google Agenda:** botões que abrem o Google Agenda com o passeio e o lembrete de compra prontos. O Google avisa no celular.
- **Algum dia:** lugares sem data, como o vídeo salvo do Instagram.
- **Cores das estações:** verão laranja, outono vinho, inverno roxo-ipê, primavera rosa (hemisfério sul), em claro e escuro.
- **Juntos:** a lista é do grupo; convite por código ou WhatsApp; atualiza ao vivo.

## Tecnologias

React 19 · TypeScript · Vite · PWA (vite-plugin-pwa) · Supabase (Auth, Postgres com RLS, Realtime) · Vitest · Open-Meteo.

## Como rodar

```bash
cp .env.example .env.local   # preencha com a URL e a chave publicável do Supabase
npm install
npm run dev
npm test
```

## Banco

O app usa o mesmo projeto do Supabase do Cogitare (o plano grátis permite 2 projetos), em tabelas próprias com prefixo `pa_`. O login é o mesmo.

- `supabase/migrations/0001_passeios.sql`: tabelas `pa_grupos`, `pa_membros`, `pa_passeios`, regras de acesso por grupo e as funções de criar, entrar e sair do grupo.

Para o login com Google funcionar no endereço novo, adicione a URL do app em Supabase → Authentication → URL Configuration → Redirect URLs.

## Publicação

Cloudflare Workers ligado ao GitHub (`main`). Em Settings → Build → Build variables, cadastre `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY`.

## Próxima entrega

Notificação enviada pelo próprio app (função agendada no Supabase + web push). E-mail próprio quando houver domínio.
