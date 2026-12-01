# Plataforma de Dados

Aplicação Next.js para apresentar e administrar projetos de dados. O conteúdo é
persistido em SQLite por meio do Prisma.

## Estrutura

- `src/app`: páginas e rotas HTTP do Next.js.
- `src/components`: interface, separada em `admin`, `layout`, `shared`, `ui` e `views`.
- `src/lib`: acesso ao banco, autenticação, serialização e tipos compartilhados.
- `prisma`: modelo e migrações do banco.
- `scripts`: dados iniciais.
- `tests`: testes da infraestrutura de build.
- `docs/audits`: auditorias e decisões técnicas.

Os arquivos de saída do Graphify em `graphify-out/` são artefatos locais e podem
ser regenerados; não devem fazer parte do controle de versão.

## Configuração local

1. Copie `.env.example` para `.env` e ajuste os valores.
2. Instale as dependências: `bun install`.
3. Gere o cliente e sincronize o banco: `bun run db:generate && bun run db:push`.
4. Inicie a aplicação: `bun run dev`.

Consulte [a auditoria atual](docs/audits/2026-11-30-estrutura-e-riscos.md)
antes de publicar ou disponibilizar o painel administrativo.
