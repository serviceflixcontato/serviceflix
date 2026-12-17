# Service Flix Hub Filnal

Olá! Gostaria de solicitar a criação de um site para minha empresa Service Flix, que trabalha com serviços de manutenção por assinatura, tanto para residências quanto para condomínios.

Quero um site moderno, profissional e fácil de usar, com 4 opções de planos:

- Plano Básico: 1 dia de atendimento por semana, com 4 horas de serviço.

- Plano Master: 2 dias de atendimento por semana, com 4 horas por dia.

- Plano Premium: 4 dias de atendimento por semana, com 4 horas por dia.

- Plano Personalizado: condições e quantidade de atendimentos definidas de acordo com a necessidade do cliente.

O site também precisa ter uma área para solicitação de contato, onde o interessado possa preencher seus dados para que nossa equipe entre em contato.

Além disso, gostaria de uma área exclusiva do cliente, onde ele possa se cadastrar e acessar sua conta utilizando Google, Facebook ou WhatsApp.

Dentro dessa área, o cliente deverá conseguir visualizar:

- O plano contratado;

- Serviços e OS realizadas;

- Novas solicitações de serviço;

- Histórico de atendimentos;

- Informações do contrato;

- Pagamentos e situação da assinatura;

- Opções para realizar os pagamentos do plano.

Também gostaria que o cliente pudesse abrir novas solicitações de manutenção diretamente pelo painel.

A proposta é criar uma plataforma completa para a Service Flix, onde o cliente possa contratar o plano, acompanhar os serviços realizados, solicitar novos atendimentos e administrar seus pagamentos de forma simples.

Gostaria que o projeto fosse desenvolvido com uma aparência moderna, profissional e intuitiva, funcionando perfeitamente pelo celular e computador.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://serviceflix.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/53e922e1-1c26-49c6-9bfa-063c54214254).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Publicação na Hostinger pelo GitHub

Este projeto executa páginas e funções no servidor. Use uma aplicação **Node.js 22 ou superior**, não apenas envio de arquivos para `public_html`.

- Instalação: `bun install --frozen-lockfile` (o repositório mantém `bun.lock`).
- Compilação: `bun run build:hostinger` (ou `npm run build`).
- Inicialização: `npm start`.
- Arquivo de entrada, caso o painel solicite: `.output/server/index.mjs`.
- Publique a pasta `.output` inteira, com `server` e `public`. Ela inclui as imagens referenciadas pelos arquivos `.asset.json`; não publique apenas `dist/client`.
- O servidor aceita `PORT` e `HOST` fornecidos pela hospedagem. Configure o domínio e HTTPS no painel da Hostinger.

Antes da compilação, configure `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` com os valores públicos reais da conexão Lovable Cloud, sem aspas extras ou expressões `${...}`. O processo agora interrompe a publicação se esses campos estiverem inválidos. Nunca coloque segredos em variáveis `VITE_`.

Na execução, também são necessários `SUPABASE_URL` e `SUPABASE_PUBLISHABLE_KEY`, com os mesmos valores públicos. Não publique `.env` no GitHub nem exponha arquivos de configuração no site. Os valores públicos são incorporados durante a compilação: corrigir uma variável exige uma nova compilação e publicação.

**Limitação importante:** operações administrativas e de pagamentos existentes também utilizam uma credencial privilegiada de servidor. Essa credencial não está disponível para exportação no Lovable Cloud. Portanto, a publicação Node.js e as imagens não bastam para garantir essas operações fora do Lovable; é necessária uma solução específica para manter essas operações no Lovable Cloud ou uma migração aprovada. Não substitua essa credencial por uma chave pública nem remova verificações de permissão.

Inclua o domínio externo nas URLs permitidas de redirecionamento de autenticação antes de testar entradas por provedores externos.

### Verificar sincronização

1. Em Lovable, abra **Configurações do projeto → Git** e confira o status e a branch conectada.
2. No GitHub, confira se o último commit do Lovable está nessa mesma branch.
3. Na Hostinger, confira se o aplicativo usa esse repositório e essa branch; abra o histórico de publicações e os registros de compilação/inicialização.
4. Se o commit estiver no GitHub mas não na Hostinger, republicar o último commit na Hostinger. Se estiver faltando no GitHub, use o status do Lovable para identificar o bloqueio primeiro.
5. Re-check verifica o status; reconectar não importa commits pendentes automaticamente. Se houver divergência, preserve os commits da branch `lovable-sync*` e resolva a divergência no GitHub antes de publicar novamente.

A sincronização do código com o GitHub e a publicação na Hostinger são etapas separadas. O agente não consegue consultar nem alterar essas conexões pelo ambiente local.
