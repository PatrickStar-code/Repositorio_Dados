# Plataforma de Dados

Aplicação Next.js para apresentar e administrar projetos de dados. O conteúdo é
persistido em **PostgreSQL (Supabase)** por meio do Prisma.

**Tema: Aquário Abissal** — interface imersiva com paleta oceânica profunda,
glass morphism, elementos animados (bolhas, cáusticas, raios de luz) e mascote
estrela-do-mar em pixel art.

Planilhas XLSX, XLS, CSV e TSV enviadas em projetos da categoria Excel são
interpretadas no servidor e exibidas diretamente no projeto, com abas, grade,
referências de células, fórmulas e estilos disponíveis no arquivo.

## Requisitos

- **Node.js 24+** (definido em `.nvmrc`; necessário para executar os testes
  nativos em TypeScript com `node --test`).
- **PostgreSQL / Supabase** com duas URLs de conexão (pool e direta).
- Variáveis de ambiente configuradas a partir de `.env.example`.

## Configuração local

1. Copie `.env.example` para `.env` e preencha:
   - `DATABASE_URL`: conexão em pool (PgBouncer, porta `6543`) usada em runtime.
   - `DIRECT_URL`: conexão direta (porta `5432`) usada pelo Prisma CLI nas migrações.
   - `ADMIN_USERNAME` e `ADMIN_PASSWORD`: credenciais do painel administrativo.
   - `PROXY_ALLOWED_HOSTS` (opcional): allowlist de hosts permitidos no proxy autenticado.
   - `GITHUB_TOKEN` (opcional): token GitHub para aumentar o limite de requisições da aba *Códigos & Notebooks* ao listar repositórios públicos.
2. Instale as dependências: `npm ci` (executa `prisma generate` via `postinstall`).
3. Aplique as migrações no banco: `npm run db:deploy` (ou `npm run db:migrate` em desenvolvimento).
4. (Opcional) Popule categorias, tecnologias, tags e projeto de exemplo executando `prisma/seed.sql` no SQL Editor do Supabase (idempotente).
5. Inicie a aplicação: `npm run dev`.

## Scripts disponíveis

| Script | Descrição |
| --- | --- |
| `npm run dev` | Inicia o servidor de desenvolvimento na porta `3000`. |
| `npm run build` | Gera o Prisma Client, compila em modo `standalone` e copia `public`/`.next/static` de forma multiplataforma (`scripts/copy-standalone.mjs`). |
| `npm run start` | Inicia o servidor Next.js de produção na porta `3000`. |
| `npm run start:standalone` | Executa o bundle gerado em `.next/standalone/server.js`. |
| `npm run lint` | Executa o ESLint em todo o projeto. |
| `npm run typecheck` | Valida a tipagem TypeScript (`tsc --noEmit`). |
| `npm test` | Executa os testes automatizados com `node --test`. |
| `npm run db:generate` | Regenera o Prisma Client. |
| `npm run db:migrate` | Cria/aplica migrações em ambiente de desenvolvimento. |
| `npm run db:deploy` | Aplica migrações pendentes em produção. |

## Deploy

O projeto está configurado com `output: "standalone"` e verificação de tipos
ativa no build (`typescript.ignoreBuildErrors` foi removido de `next.config.ts`).

1. Configure as variáveis de ambiente (`DATABASE_URL`, `DIRECT_URL`,
   `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `PROXY_ALLOWED_HOSTS` se aplicável).
2. Execute `npm ci`.
3. Aplique as migrações: `npm run db:deploy`.
4. Gere o build de produção: `npm run build`.
5. Inicie com `npm run start:standalone` (self-hosted/container) ou
   `npm run start`. Em provedores como Vercel, basta manter o comando de build
   padrão (`npm run build`) e configurar as variáveis no painel.

> **Importante:** não armazene tokens reais nem arquivos `.env` no repositório.

## Testes e CI

A suíte automatizada em `tests/` usa o runner nativo `node --test` com suporte
a aliases `@/` via `tests/register-alias.mjs`:

- `tests/serializers.test.ts`: redação de `accessToken` do Power BI, omissão de
  embeds autenticados para visitantes, ordenação de endpoints/atividades e
  tolerância a JSON inválido em planilhas.
- `tests/spreadsheet.test.ts`: leitura de valores, fórmulas, células mescladas
  e truncamento acima de 1.000 linhas.
- `tests/spreadsheet-formulas.test.ts`: avaliação de fórmulas (`SUM`/`SOMA`,
  `AVERAGE`/`MEDIA`, `MIN`, `MAX`, `IF`/`SE`, aritmética, intervalos,
  dependências encadeadas e proteção contra ciclos).
- `tests/project-filters.test.ts`: normalização de filtros locais e headers HTTP de cache.
- `tests/github.test.ts`: validação de URLs do GitHub, filtro de arquivos listáveis, parsing de notebooks `.ipynb` e extração de URL/iframe do Power BI.
- `tests/schemas.test.ts`: validação Zod dos formulários de projeto, Power BI e login administrativo.
- `tests/visibility.test.ts`: regra de acesso público vs. confidencial.
- `tests/admin-state.test.ts`: normalização de nomes/slugs e atualização
  incremental do estado administrativo.
- `tests/charts.test.ts`: geometria dos gráficos de pizza/donut e barras com 0,
  1 e múltiplos projetos.
- `tests/utils.test.ts`: utilitário `cn()`.

O workflow de CI em `.github/workflows/ci.yml` executa automaticamente em push
e pull requests para `main` e `deploy_update`:

1. `npm ci`
2. `npm run lint`
3. `npm run typecheck`
4. `npm test`
5. `npm run build`

## Visualização de planilhas

Administradores podem enviar planilhas na aba de conteúdo de um projeto Excel.
O arquivo é lido no servidor e sua estrutura é armazenada para consulta direta
na plataforma; visitantes não precisam baixar o arquivo para navegar pelas abas,
selecionar células ou consultar fórmulas.

- Formatos aceitos: XLSX, XLS, CSV e TSV, até 10 MB.
- A grade mostra colunas identificadas por letras, linhas numeradas, células
  mescladas e dimensões presentes no arquivo.
- A barra `fx` apresenta a fórmula da célula selecionada e a grade calcula e
  exibe automaticamente os resultados de fórmulas (`SUM`/`SOMA`, `AVERAGE`/`MÉDIA`,
  `MIN`, `MAX`, `COUNT`, `IF`/`SE`, aritmética e referências encadeadas), mesmo
  quando o arquivo salvo não traz o valor em cache.
- Cores, fonte, alinhamento e bordas são preservados quando informados pelo
  arquivo. Arquivos muito grandes exibem, por aba, até 1.000 linhas e 100
  colunas, com aviso de truncamento.

## Estrutura

- `src/app`: páginas e rotas HTTP do Next.js.
- `src/components`: interface, separada em `admin`, `layout`, `shared`, `ui` e `views`.
- `src/lib`: acesso ao banco, autenticação, serialização e tipos compartilhados.
- `prisma`: modelo (`schema.prisma`) e migrações PostgreSQL.
- `scripts`: utilitários de seed e cópia de assets standalone (`copy-standalone.mjs`).
- `tests`: testes automatizados (`node --test`).
- `docs/audits`: auditorias e decisões técnicas.
- `sketches/`: protótipos de design (HTML autossuficientes) — referência visual.
- `.github/workflows/ci.yml`: pipeline de integração contínua.

Os arquivos de saída do Graphify em `graphify-out/` são artefatos locais e podem
ser regenerados; não devem fazer parte do controle de versão.

## Limitações conhecidas

- A regra ESLint `react-hooks/set-state-in-effect` está desativada
  temporariamente em `eslint.config.mjs` para manter compatibilidade com padrões
  legados de hidratação/fetch em 10 componentes existentes.
- A pasta `sketches/` foi preservada como referência visual de design.
- Ambos os arquivos de lock (`package-lock.json` e `bun.lock`) ainda coexistem
  no repositório; o CI e os scripts padronizam o uso de `npm`.

Consulte [a auditoria atual](docs/audits/2026-11-30-estrutura-e-riscos.md)
antes de publicar ou disponibilizar o painel administrativo.
