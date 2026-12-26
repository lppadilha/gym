# Ritmo

Aplicativo de treino em português com Framework7, Vite e suporte a PWA.

## Desenvolvimento

Use Node.js 24 e pnpm. Execute `pnpm install --frozen-lockfile` e `pnpm dev`.

## Produção

Execute `pnpm build` para gerar a pasta `dist` e `pnpm preview` para testar localmente. Na Vercel, importe o repositório como Vite na raiz.

## Uso no celular

Abra a URL HTTPS de produção. No Safari do iPhone, use Compartilhar → Adicionar à Tela de Início. No Chrome do Android, use o menu de instalação. Aguarde a primeira carga online antes de usar sem internet.

Treinos e histórico ficam no armazenamento local de cada navegador e endereço. Não há sincronização entre aparelhos. Limpar os dados do site pode apagar os registros.

## Testes

Execute `node --test progression.test.js`. Depois do build, use `node smoke.mjs` em um computador com Microsoft Edge para verificar o fluxo de treino.
