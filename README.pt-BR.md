# rec.to

> Registre agora. Recupere depois.

[Read in English](README.md)

rec.to é um app de notas de código aberto e local-first, pensado para pessoas com TDAH. Você registra um pensamento na hora em que ele aparece, em menos de três segundos, e o app traz de volta quando importa: num horário que você escolhe, num dia que ele escolhe pra você, num aniversário. O nome se lê como "record to" e "reconnect to" (e "recto" quer dizer reto, direto).

> **O rec.to é uma ferramenta de apoio, não um tratamento.** Ele não diagnostica nem trata TDAH e não substitui acompanhamento profissional. O design se baseia em estratégias com base em evidências para TDAH em adultos ([fontes](docs/product/adhd-principles.md), em inglês).

**Status:** início do desenvolvimento. As Fases 0 a 4 (fundação, contas, captura e sincronização, organização, agenda) estão feitas a Fase 4b (o rebrand e redesign do rec.to) está pronta e a Fase 5 (prioridade e preferências) está em revisão: capturar numa folha com listas automáticas, trazer uma nota de volta num horário ou "mais tarde", ver o que volta em Recaps, guardar pessoas, pets e lugares em Espaços registrar o humor do dia, marcar o que é Importante e ajustar notificações e horário silencioso, tudo offline primeiro. Veja o [roadmap](docs/product/roadmap.md).

## Princípios

1. **Capturar em menos de 3 segundos.** O app abre direto na escrita. Nada é obrigatório.
2. **Organizar é opcional e pode ficar para depois.** A busca encontra a nota sem pastas nem tags.
3. **A nota volta para você.** Lembretes, aniversários, Hoje e "lembra disso?".
4. **O tempo fica visível.** Contagem regressiva e "hora de sair", não só o horário de início.
5. **Fila em vez de bloqueio.** Tudo funciona offline; a sincronização acontece depois.

O que o torna diferente: conecta as coisas **por meio das pessoas**, tem um **lado emocional** (coleções de conforto, um modo opcional de "dia difícil"), é pensado **contra a habituação** e é **aberto, offline e seu** (dá para hospedar você mesmo, exportação completa em Markdown). Mais na [visão](docs/product/vision.md).

## Stack

Expo (iOS, Android, web) · NestJS · PostgreSQL · PowerSync e SQLite · TypeScript e Zod de ponta a ponta · monorepo com pnpm e Turborepo. Veja a [visão geral da arquitetura](docs/architecture/overview.md).

## Começando

Requisitos: Node.js 24, pnpm 12, Docker.

```sh
pnpm install
pnpm build
docker compose -f infra/docker-compose.yml up --build   # API em http://localhost:3000
pnpm --filter @recto/mobile web                       # app em http://localhost:8081
```

Instruções completas, incluindo builds de desenvolvimento para Android e iOS: [configuração local](docs/guides/local-setup.md). Para rodar sua própria instância: [self-hosting](docs/guides/self-hosting.md).

## Documentação

Tudo fica em [docs/](docs/README.md) (em inglês): produto, regras de domínio numeradas, arquitetura, design, decisões (ADRs), guias e o plano de entrega.

## Contribuindo

Contribuições são bem-vindas. Leia o [CONTRIBUTING.md](CONTRIBUTING.md) e o [código de conduta](CODE_OF_CONDUCT.md). Problemas de segurança: [SECURITY.md](SECURITY.md).

## Licença

[AGPL-3.0](LICENSE). Se você distribuir uma versão modificada ou oferecê-la como serviço pela rede, precisa publicar o código-fonte sob a mesma licença. Isso mantém o rec.to e seus forks abertos, coerente com a ideia de que "seus dados são seus".
