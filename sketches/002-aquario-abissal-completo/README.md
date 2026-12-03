## Variante: Aquário Abissal — versão completa

Protótipo único e autocontido (`index.html`, sem dependências) derivado da
variante "Aquário Abissal" (002), expandido para cobrir **todas as features do
repositório atual** da Plataforma de Dados. É a referência visual candidata a
guiar o redesign da interface real (branch `style--new-ui`).

### Telas e features cobertas

- **Painel (dashboard)** — hero com mascote pixel e terminal `ocean-shell`,
  KPIs (total, concluídos, em andamento, destaque — mesmos 4 do
  `dashboard-view.tsx`), gráfico de barras por categoria (sonar), donut de
  status (4 ciclos de vida), tecnologias mais usadas com barras clicáveis que
  filtram os projetos, atividades recentes (timeline) e terminal de log.
- **Projetos** — busca por texto, filtros de categoria/tecnologia/status,
  chips de filtros ativos removíveis, contador, estado vazio e 9 cards.
  Cards exibem: categoria, selo de destaque, marcações de confidencial (🔒) e
  GitHub (⌨) na capa, badges de complexidade com 4 pontos (como
  `ComplexityBadge`), status colorido e data relativa.
- **Detalhe do projeto** — hero com badges (categoria, destaque, confidencial,
  status, complexidade, datas), links GitHub/Demo, banner de confidencialidade
  e 8 abas:
  - *Visão geral*: descrição, problema, objetivo, metodologia, resultados.
  - *Dashboard*: KPIs do Power BI, relatório incorporado, configuração
    (embed URL, report ID, tipo de acesso) e ações.
  - *Planilhas*: seletor de planilhas do projeto (arquivo interpretado no
    servidor **ou** link externo Google Sheets), barra `fx` com referência,
    aviso de truncamento (1.000 linhas × 100 colunas), grade com letras de
    coluna, linhas numeradas, **célula mesclada (colspan)**, seleção de célula
    que atualiza a `fx`, abas de planilha e download.
  - *Endpoints*: lista com os 5 métodos HTTP, formulário de teste (URL base,
    query, headers), nota sobre o **proxy da plataforma** (`/api/proxy`),
    resposta com status/latência e exemplos de corpo/resposta.
  - *Códigos & Notebooks*: arquivos do projeto por tipo com pré-visualização
    e download.
  - *Materiais*: os 4 tipos de material de estudo (anotação, exercício,
    referência, arquivo) com status.
  - *Tecnologias* e *Tags*.
  - *Atividade*: timeline do projeto.
- **Login admin** — credenciais de demonstração (admin / DataHub@2025).
- **Painel administrativo** — 4 abas espelhando `admin-panel.tsx`: projetos
  (busca, filtros completos por categoria e status, tabela com destaque,
  visibilidade e ações), categorias (com slug, descrição e contagem),
  tecnologias (com cor) e tags. Modal de novo projeto com: informações
  básicas (público/destaque/confidencial), links, conteúdo narrativo,
  tecnologias e tags, **planilhas do projeto** (zona de upload
  XLSX/XLS/CSV/TSV até 10 MB + link externo + lista gerenciável), endpoints
  da API (método, caminho, parâmetros, headers, exemplos) e arquivos +
  materiais de estudo.
- **Global** — rail de navegação com profundidades e as 8 zonas de categoria
  (incluindo "Outros"), busca global, tema claro/escuro persistido na sessão,
  footer com links reais e toasts de feedback.

### Como validar

Abrir `index.html` direto no navegador (basta abrir o arquivo; não há
servidor). Roteiro rápido: navegar pelo rail → clicar em um card → percorrer
as 8 abas do detalhe → em *Planilhas*, alternar entre o arquivo e o link
externo e clicar em células da grade → voltar, entrar no admin
(admin / DataHub@2025) → abrir "+ Novo projeto" e conferir a zona de upload →
alternar o tema pelo botão ☀/🌙.

### Limitações

- Protótipo estático: dados fictícios em memória, sem Prisma/SQLite, sem
  autenticação real e sem upload de verdade — os fluxos simulam o comportamento
  da API (`/api/*`) com toasts.
- Uma tela de detalhe exemplar (Power BI); as demais categorias reutilizam a
  mesma estrutura de abas.
- Fontes dos terminais (VT323/Press Start 2P) exigem internet no primeiro
  carregamento; o restante funciona offline.
