# Auditoria de estrutura e riscos

Data: 30 de novembro de 2026  
Escopo: código-fonte, configuração, scripts de teste e saída do Graphify.

## Diagnóstico estrutural

O projeto é uma aplicação Next.js 16 com Prisma/SQLite. A organização do código
de produto é razoável: rotas em `src/app/api`, interface em `src/components` e
infraestrutura compartilhada em `src/lib`. O grafo do Graphify identificou 868
nós, 2.156 arestas e nenhum ciclo de importação.

Os principais pontos de acoplamento são `cn()` (253 arestas), autenticação
(`isAuthenticated`, 45) e o formulário administrativo (`ProjectForm`, 28).

### Conteúdo gerado ou inadequado para versionamento

| Item | Situação | Ação adotada / recomendada |
| --- | --- | --- |
| `graphify-out/` | Relatório, grafo HTML/JSON e cache gerados | Preservado localmente e incluído no `.gitignore`; regenerar quando necessário. |
| `graphify-out/cache/` | Cache de AST do Graphify | Não versionar. |
| `db/custom.db` | Banco local com possíveis dados reais | Incluído no `.gitignore`; manter backup fora do repositório. |
| `*.log` | Criados pelos comandos `dev` e `start` | Incluídos no `.gitignore`. |
| `.git/` | Diretório vazio, não é um repositório Git válido | Não removido: confirmar a origem e recriar/inicializar Git apenas se desejado. |
| `examples/websocket/` | Exemplo desconectado do produto | Mover para `examples/` documentado ou remover após confirmar que não é usado. |
| `mini-services/` | Diretório vazio (somente `.gitkeep`) | Remover se não houver serviço planejado; caso contrário, adicionar README com contrato e execução. |

## Falhas encontradas

### Críticas

1. **Vazamento de token do Power BI.** `serializeProject()` entrega
   `powerbiConfig.accessToken` para qualquer leitura de projeto público. O tipo
   `PowerBiConfigSafe` promete segurança, mas conserva o campo. Um visitante
   pode obter um token salvo para incorporação autenticada.

   Correção: jamais retornar `accessToken` em rotas públicas. Armazenar tokens
   no servidor, cifrados, e emitir/usar token de curta duração somente em um
   endpoint autenticado e autorizado.

2. **SSRF no `POST /api/proxy`.** A rota aceita URL e cabeçalhos do cliente e
   apenas bloqueia alguns hosts literais. Ela ainda permite redes privadas
   (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`), endereços IPv6, nomes DNS
   que resolvem internamente e redirecionamentos. Também está sem autenticação
   ou limite de uso.

   Correção: exigir autenticação, adotar allowlist de domínios/portas, resolver
   e validar todos os IPs antes da conexão e após redirecionamentos, desabilitar
   redirecionamento automático e aplicar rate limit/tamanho máximo de resposta.

### Altas

3. **Confidencialidade apenas visual.** `isConfidential` é exibido como selo,
   mas não participa dos filtros de `GET /api/projects`, `GET /api/projects/:id`
   ou dashboard. Um projeto marcado simultaneamente como público e confidencial
   continua sendo servido, inclusive com seus materiais e endpoints.

   Correção: definir regra explícita: `isConfidential` deve negar acesso público
   independentemente de `isPublic`, ou o campo deve ser removido/renomeado para
   não induzir segurança inexistente.

4. **Atividades privadas expostas.** `GET /api/activities` não filtra pelo
   estado de publicação do projeto e revela nomes/alterações de todos os
   projetos. O dashboard também busca atividades sem aplicar o filtro público.

   Correção: quando não autenticado, restringir ambas as consultas a projetos
   públicos e não confidenciais.

5. **Erros de compilação são ignorados.** `next.config.ts` usa
   `typescript.ignoreBuildErrors: true`; uma publicação pode conter tipos
   inválidos e falhar em tempo de execução.

   Correção: remover essa opção após corrigir os erros existentes e tornar
   `bun run lint` e `tsc --noEmit` etapas obrigatórias de CI.

### Médias

6. **Testes não executáveis.** Os scripts em `tests/` referenciam
   `../.zscripts`, diretório inexistente neste projeto. Ambos falham antes de
   testar (`cd: .../.zscripts: No such file or directory`).

   Correção: recuperar os scripts de build esperados, ou remover/substituir os
   testes e registrar comandos válidos no `package.json`.

7. **Validação de entrada insuficiente.** Rotas administrativas recebem corpos
   JSON e campos livres diretamente, sem esquema compartilhado. Isso facilita
   dados inválidos, URLs impróprias e respostas 500 previsíveis.

   Correção: usar esquemas Zod por recurso, listas fechadas para status/tipo e
   limites de tamanho para textos, arrays e payloads.

8. **Dependências potencialmente supérfluas.** A busca estática não encontrou
   uso de `next-auth`, `next-intl`, `@tanstack/react-query`, `@tanstack/react-table`,
   `@dnd-kit/*`, `@mdxeditor/editor`, `zod`, `xlsx` e `z-ai-web-dev-sdk`.
   Isso é uma triagem, não autorização para remoção: validar primeiro com build.

## Melhorias recomendadas e ordem

1. Corrigir imediatamente o vazamento do Power BI e restringir/remover o proxy.
2. Formalizar autorização pública/confidencial em uma política reutilizada pelas
   rotas e pelo dashboard.
3. Adicionar validação de payloads, rate limiting e logs de auditoria.
4. Recuperar a suíte de testes e configurar CI para lint, tipo, build e testes.
5. Dividir `ProjectForm` em módulos de domínio e extrair regras de autorização.
6. Revisar dependências e componentes `src/components/ui` não usados.

## Remediação aplicada em 30/11/2026

- O serializador agora omite por completo configurações Power BI autenticadas
  para visitantes e sempre devolve `accessToken: null` em embeds públicos.
- Projetos confidenciais são privados para visitantes em listagem, detalhe,
  dashboard, atividades e subrotas de conteúdo.
- O proxy requer sessão administrativa, lista explícita em `PROXY_ALLOWED_HOSTS`,
  somente portas HTTP(S), validação DNS contra redes privadas, redirecionamentos
  revalidados e respostas limitadas a 1 MB. Sem allowlist, fica desabilitado.

## Estrutura-alvo sugerida

- `src/app`: páginas e adaptadores HTTP.
- `src/features/projects` e `src/features/admin`: domínio, formulários e validação.
- `src/components/ui` e `src/components/layout`: primitives e casca visual.
- `src/lib`: Prisma, autenticação, políticas e utilitários.
- `prisma`, `scripts`, `tests` e `docs/audits`: infraestrutura e documentação.
- `graphify-out`: saída local, ignorada pelo Git.

Não movi arquivos de produto nem removi dados: as mudanças efetuadas foram
documentação, `.env.example` e regras de exclusão para arquivos locais/gerados.
Isso evita quebrar importações e preserva a saída do grafo até a próxima etapa.

## Limitações da validação

A checagem de lint das rotas e bibliotecas de segurança alteradas foi aprovada.
`tsc --noEmit` ainda falha por erros preexistentes nos exemplos WebSocket e em
componentes administrativos/visuais (nullability e tipos de formulário). Os
dois testes de infraestrutura existentes também não iniciam por causa da
referência quebrada a `.zscripts`. O executável Bun não está disponível neste
ambiente, portanto o build de produção não foi executado.
