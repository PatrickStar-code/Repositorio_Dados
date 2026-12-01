import { db } from '../src/lib/db'

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')

async function main() {
  console.log('Seeding database...')

  // Clean existing data
  await db.adminSession.deleteMany()
  await db.powerBiConfig.deleteMany()
  await db.excelFile.deleteMany()
  await db.studyMaterial.deleteMany()
  await db.apiEndpoint.deleteMany()
  await db.projectFile.deleteMany()
  await db.activity.deleteMany()
  await db.projectTag.deleteMany()
  await db.projectTechnology.deleteMany()
  await db.project.deleteMany()
  await db.technology.deleteMany()
  await db.tag.deleteMany()
  await db.category.deleteMany()

  // ---------- Categories ----------
  const categoryData = [
    { name: 'Excel e Planilhas', slug: 'excel', icon: 'table', description: 'Planilhas, dashboards e automações em Excel e CSV.', order: 1 },
    { name: 'Power BI e Business Intelligence', slug: 'powerbi', icon: 'bar-chart-3', description: 'Dashboards interativos e relatórios de BI.', order: 2 },
    { name: 'Python e Análise de Dados', slug: 'python', icon: 'code', description: 'Análises, notebooks e visualizações em Python.', order: 3 },
    { name: 'SQL e Banco de Dados', slug: 'sql', icon: 'database', description: 'Consultas, modelagem e otimização de bancos de dados.', order: 4 },
    { name: 'APIs e Desenvolvimento Backend', slug: 'api', icon: 'server', description: 'APIs REST, documentação e integrações.', order: 5 },
    { name: 'Automação de Processos', slug: 'automacao', icon: 'workflow', description: 'Automações, RPA e scripts de produtividade.', order: 6 },
    { name: 'Estudos e Exercícios', slug: 'estudos', icon: 'book-open', description: 'Estudos, exercícios e atividades práticas.', order: 7 },
    { name: 'Outros projetos', slug: 'outros', icon: 'folder', description: 'Projetos diversos e experimentais.', order: 8 },
  ]
  const categories = await Promise.all(categoryData.map((c) => db.category.create({ data: c })))
  const cat = (slug: string) => categories.find((c) => c.slug === slug)!

  // ---------- Technologies ----------
  const techData = [
    { name: 'Excel', color: '#217346' },
    { name: 'VBA', color: '#217346' },
    { name: 'Power BI', color: '#F2C811' },
    { name: 'DAX', color: '#F2C811' },
    { name: 'Power Query', color: '#F2C811' },
    { name: 'Python', color: '#3776AB' },
    { name: 'Pandas', color: '#150458' },
    { name: 'NumPy', color: '#013243' },
    { name: 'Matplotlib', color: '#11557C' },
    { name: 'Seaborn', color: '#4C9BE8' },
    { name: 'Jupyter', color: '#F37726' },
    { name: 'Scikit-learn', color: '#F7931E' },
    { name: 'SQL', color: '#336791' },
    { name: 'PostgreSQL', color: '#336791' },
    { name: 'MySQL', color: '#4479A4' },
    { name: 'SQLite', color: '#003B57' },
    { name: 'Next.js', color: '#111111' },
    { name: 'TypeScript', color: '#3178C6' },
    { name: 'Node.js', color: '#339933' },
    { name: 'FastAPI', color: '#009688' },
    { name: 'REST', color: '#6BAF6B' },
    { name: 'Prisma', color: '#2D3748' },
    { name: 'PowerShell', color: '#5391FE' },
    { name: 'Bash', color: '#4EAA25' },
    { name: 'Docker', color: '#2496ED' },
    { name: 'Git', color: '#F05032' },
    { name: 'GitHub', color: '#181717' },
    { name: 'Recharts', color: '#61DAFB' },
    { name: 'Tailwind CSS', color: '#06B6D4' },
  ]
  const techs = await Promise.all(techData.map((t) => db.technology.create({ data: { ...t, slug: slugify(t.name) } })))
  const techByName = (name: string) => techs.find((t) => t.name === name)!

  // ---------- Tags ----------
  const tagData = ['Análise Exploratória', 'ETL', 'Visualização', 'Machine Learning', 'Dashboard', 'Relatório', 'Automação', 'Integração', 'Estudo', 'Exercício', 'Produção', 'Pessoal']
  const tags = await Promise.all(tagData.map((t) => db.tag.create({ data: { name: t, slug: slugify(t) } })))
  const tagByName = (name: string) => tags.find((t) => t.name === name)!

  // ---------- Helper ----------
  const sampleSalesData = {
    columns: ['Mês', 'Região', 'Produto', 'Vendas', 'Custo', 'Lucro'],
    rows: [
      ['Jan/2024', 'Sudeste', 'Notebook', 'R$ 124.500', 'R$ 89.200', 'R$ 35.300'],
      ['Jan/2024', 'Sul', 'Notebook', 'R$ 78.300', 'R$ 56.100', 'R$ 22.200'],
      ['Fev/2024', 'Sudeste', 'Notebook', 'R$ 142.800', 'R$ 102.000', 'R$ 40.800'],
      ['Fev/2024', 'Nordeste', 'Notebook', 'R$ 56.200', 'R$ 40.500', 'R$ 15.700'],
      ['Mar/2024', 'Sudeste', 'Smartphone', 'R$ 210.400', 'R$ 158.000', 'R$ 52.400'],
      ['Mar/2024', 'Sul', 'Smartphone', 'R$ 132.700', 'R$ 99.800', 'R$ 32.900'],
      ['Abr/2024', 'Sudeste', 'Smartphone', 'R$ 245.100', 'R$ 184.200', 'R$ 60.900'],
      ['Abr/2024', 'Centro-Oeste', 'Acessórios', 'R$ 67.800', 'R$ 41.300', 'R$ 26.500'],
      ['Mai/2024', 'Sudeste', 'Acessórios', 'R$ 89.400', 'R$ 54.200', 'R$ 35.200'],
      ['Mai/2024', 'Nordeste', 'Acessórios', 'R$ 52.300', 'R$ 31.700', 'R$ 20.600'],
    ],
  }

  const createProject = async (data: {
    name: string
    summary: string
    description: string
    categorySlug: string
    status?: string
    complexity?: string
    isFeatured?: boolean
    isPublic?: boolean
    isConfidential?: boolean
    githubUrl?: string
    demoUrl?: string
    problem?: string
    objective?: string
    methodology?: string
    results?: string
    technologies: string[]
    tags: string[]
    coverImage?: string
    daysAgo?: number
  }) => {
    const category = cat(data.categorySlug)
    const created = await db.project.create({
      data: {
        name: data.name,
        slug: slugify(data.name),
        summary: data.summary,
        description: data.description,
        categoryId: category.id,
        status: data.status ?? 'completed',
        complexity: data.complexity ?? 'medium',
        isPublic: data.isPublic ?? true,
        isFeatured: data.isFeatured ?? false,
        isConfidential: data.isConfidential ?? false,
        githubUrl: data.githubUrl ?? null,
        demoUrl: data.demoUrl ?? null,
        problem: data.problem ?? null,
        objective: data.objective ?? null,
        methodology: data.methodology ?? null,
        results: data.results ?? null,
        coverImage: data.coverImage ?? null,
        createdAt: new Date(Date.now() - (data.daysAgo ?? 30) * 86400000),
        technologies: { create: data.technologies.map((n) => ({ technologyId: techByName(n).id })) },
        tags: { create: data.tags.map((n) => ({ tagId: tagByName(n).id })) },
      },
    })
    await db.activity.create({
      data: {
        projectId: created.id,
        type: 'created',
        message: `Projeto "${data.name}" adicionado à categoria ${category.name}.`,
        createdAt: created.createdAt,
      },
    })
    return created
  }

  // ---------- Projects ----------

  // 1. Excel — Dashboard de Vendas
  await createProject({
    name: 'Dashboard de Vendas Trimestral',
    summary: 'Dashboard interativo em Excel com indicadores de vendas, custos e lucro por região e produto.',
    description:
      'Planilha de dashboard construída no Excel com tabelas dinâmicas, gráficos e segmentações para acompanhar o desempenho comercial trimestral. Permite filtrar por região, produto e período, calculando automaticamente KPIs como ticket médio, margem de lucro e variação mensal.',
    categorySlug: 'excel',
    status: 'completed',
    complexity: 'high',
    isFeatured: true,
    githubUrl: 'https://github.com/exemplo/dashboard-vendas-excel',
    problem:
      'A equipe comercial precisava de uma forma rápida de visualizar o desempenho de vendas por região e produto, sem depender de relatórios estáticos gerados manualmente a cada ciclo.',
    objective:
      'Construir um dashboard dinâmico no Excel que centralize os dados de vendas, calcule indicadores-chave automaticamente e permita filtragens interativas.',
    methodology:
      'Estruturação dos dados em tabela formatada, criação de tabelas dinâmicas por dimensão, construção de gráficos combinados, segmentações de dados conectadas e validação de fórmulas com SOMASES e ÍNDICE/CORRESP.',
    results:
      'Redução de 70% no tempo de geração do relatório mensal. Margem de erro eliminada por automação dos cálculos. Adoção pela equipe como ferramenta diária de acompanhamento.',
    technologies: ['Excel', 'Power Query'],
    tags: ['Dashboard', 'Visualização', 'Produção'],
    daysAgo: 12,
  }).then(async (p) => {
    await db.excelFile.create({
      data: {
        projectId: p.id,
        name: 'Base de Vendas (amostra)',
        fileName: 'vendas-trimestral.csv',
        description: 'Amostra anonimizada da base de dados utilizada no dashboard.',
        sheetData: JSON.stringify(sampleSalesData),
        rowCount: sampleSalesData.rows.length,
        downloadUrl: '/api/files/sample/vendas-trimestral',
      },
    })
  })

  // 2. Excel — Controle Financeiro
  await createProject({
    name: 'Controle Financeiro Pessoal',
    summary: 'Planilha de controle financeiro com categorização automática de despesas e projeções mensais.',
    description:
      'Planilha de gestão financeira pessoal com lançamentos, categorização, gráficos de evolução e projeção de saldo. Inclui validações de dados e menus suspensos para facilitar o registro.',
    categorySlug: 'excel',
    status: 'completed',
    complexity: 'medium',
    technologies: ['Excel', 'VBA'],
    tags: ['Dashboard', 'Pessoal'],
    daysAgo: 45,
  }).then(async (p) => {
    await db.excelFile.create({
      data: {
        projectId: p.id,
        name: 'Modelo de Controle Financeiro',
        fileName: 'controle-financeiro.csv',
        description: 'Modelo de planilha com fórmulas e formatação condicional.',
        sheetData: JSON.stringify({
          columns: ['Data', 'Descrição', 'Categoria', 'Entrada', 'Saída', 'Saldo'],
          rows: [
            ['01/06/2024', 'Salário', 'Renda', 'R$ 5.800,00', '-', 'R$ 5.800,00'],
            ['03/06/2024', 'Aluguel', 'Moradia', '-', 'R$ 1.450,00', 'R$ 4.350,00'],
            ['05/06/2024', 'Supermercado', 'Alimentação', '-', 'R$ 680,00', 'R$ 3.670,00'],
            ['10/06/2024', 'Energia elétrica', 'Contas', '-', 'R$ 215,40', 'R$ 3.454,60'],
            ['15/06/2024', 'Freelance', 'Renda', 'R$ 1.200,00', '-', 'R$ 4.654,60'],
            ['20/06/2024', 'Internet', 'Contas', '-', 'R$ 99,90', 'R$ 4.554,70'],
            ['28/06/2024', 'Lazer', 'Entretenimento', '-', 'R$ 320,00', 'R$ 4.234,70'],
          ],
        }),
        rowCount: 7,
      },
    })
  })

  // 3. Power BI — Vendas & Performance
  await createProject({
    name: 'Painel de Performance Comercial',
    summary: 'Relatório interativo no Power BI com análise de vendas, metas e performance por equipe.',
    description:
      'Dashboard no Power BI que consolida dados de vendas de múltiplas fontes, compara resultados com metas e apresenta rankings de vendedores. Inclui drill-through, tooltips personalizados e bookmarks para navegação guiada.',
    categorySlug: 'powerbi',
    status: 'completed',
    complexity: 'high',
    isFeatured: true,
    problem:
      'A diretoria precisava de visibilidade consolidada sobre a performance comercial, comparando resultados reais com metas e identificando oportunidades por região.',
    objective:
      'Desenvolver um relatório interativo no Power BI que una dados de CRM, ERP e planilhas de metas em uma visão executiva acionável.',
    methodology:
      'Modelagem estrela com fatos de vendas e dimensões de tempo, produto, região e vendedor. Medidas DAX para atingimento de meta, ranking e variação. Publicação no serviço Power BI com agendamento de atualização.',
    results:
      'Relatório adotado na reunião mensal de diretoria. Tempo de análise de performance reduzido de 2 dias para minutos. Identificação de 3 regiões com potencial de crescimento.',
    technologies: ['Power BI', 'DAX', 'Power Query'],
    tags: ['Dashboard', 'Relatório', 'Visualização', 'Produção'],
    daysAgo: 8,
  }).then(async (p) => {
    await db.powerBiConfig.create({
      data: {
        projectId: p.id,
        embedUrl: 'https://app.powerbi.com/view?r=eyJrIjoiN2U5OWM2NjUtMzQ5ZC00MjEwLWE2YTEtYmRjMjMxNzY4MzQ1IiwidCI6IjVhZjkxZjVkLWJmYjItNDUzNy1hN2RjLWU1MzQwYzY3Zjg5ZCJ9',
        reportId: 'proj-perf-comercial',
        accessType: 'public',
        description: 'Relatório público com dados anonimizados para demonstração.',
        kpis: JSON.stringify([
          { label: 'Faturação Total', value: 'R$ 4,8M', description: 'Soma das vendas no período analisado' },
          { label: 'Atingimento de Meta', value: '108%', description: 'Comparativo entre realizado e meta' },
          { label: 'Ticket Médio', value: 'R$ 12.450', description: 'Valor médio por transação' },
          { label: 'Top Região', value: 'Sudeste', description: 'Região com maior volume de vendas' },
        ]),
      },
    })
  })

  // 4. Power BI — RH
  await createProject({
    name: 'Dashboard de Recursos Humanos',
    summary: 'Análise de headcount, turnover e absenteísmo com visão gerencial e drill-down por departamento.',
    description:
      'Relatório de RH com indicadores de turnover, absenteísmo, headcount e distribuição demográfica. Permite navegação entre visão corporativa e detalhamento por departamento.',
    categorySlug: 'powerbi',
    status: 'in_progress',
    complexity: 'high',
    technologies: ['Power BI', 'DAX'],
    tags: ['Dashboard', 'Relatório'],
    daysAgo: 20,
  }).then(async (p) => {
    await db.powerBiConfig.create({
      data: {
        projectId: p.id,
        embedUrl: 'https://app.powerbi.com/view?r=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9-demo-rh',
        reportId: 'proj-rh-dashboard',
        accessType: 'authenticated',
        description: 'Relatório com dados internos — acesso controlado por autenticação.',
        kpis: JSON.stringify([
          { label: 'Headcount', value: '342', description: 'Total de colaboradores ativos' },
          { label: 'Turnover', value: '8,4%', description: 'Índice de rotatividade anual' },
          { label: 'Absenteísmo', value: '2,1%', description: 'Taxa média de faltas' },
        ]),
      },
    })
  })

  // 5. Python — E-commerce churn
  await createProject({
    name: 'Análise de Churn — E-commerce',
    summary: 'Análise exploratória e modelo preditivo de churn em Python com Pandas e Scikit-learn.',
    description:
      'Notebook Jupyter com análise exploratória de churn de clientes de e-commerce, engenharia de features e modelo de classificação para prever clientes em risco. Inclui visualizações e métricas de avaliação.',
    categorySlug: 'python',
    status: 'completed',
    complexity: 'expert',
    isFeatured: true,
    githubUrl: 'https://github.com/exemplo/churn-ecommerce',
    problem:
      'A retenção de clientes era um desafio recorrente, sem visibilidade sobre quais clientes estavam em risco de abandono.',
    objective:
      'Identificar padrões de comportamento que antecedem o churn e construir um modelo preditivo para apoiar ações de retenção.',
    methodology:
      'Coleta e limpeza dos dados de comportamento, análise exploratória, engenharia de features (RFM, frequência, recência), treinamento de modelos de classificação (Regressão Logística, Random Forest, Gradient Boosting) e avaliação com validação cruzada.',
    results:
      'Modelo com AUC de 0,87 na validação. Identificação dos 5 principais preditores de churn. Lista de clientes em risco entregue à equipe de CRM para ação proativa.',
    technologies: ['Python', 'Pandas', 'NumPy', 'Matplotlib', 'Seaborn', 'Scikit-learn', 'Jupyter'],
    tags: ['Análise Exploratória', 'Machine Learning', 'ETL'],
    daysAgo: 15,
  }).then(async (p) => {
    await db.projectFile.create({
      data: {
        projectId: p.id,
        name: 'Notebook de Análise',
        fileName: 'churn-analysis.ipynb',
        fileType: 'notebook',
        description: 'Notebook Jupyter completo com análise e modelagem.',
        downloadUrl: '/api/files/sample/churn-notebook',
      },
    })
    await db.projectFile.create({
      data: {
        projectId: p.id,
        name: 'Script de Pré-processamento',
        fileName: 'preprocessing.py',
        fileType: 'script',
        description: 'Funções reutilizáveis de limpeza e transformação.',
        downloadUrl: '/api/files/sample/preprocessing',
      },
    })
  })

  // 6. Python — Visualização de dados
  await createProject({
    name: 'Visualização de Dados Climáticos',
    summary: 'Análise visual de séries temporais de temperatura e precipitação com Python.',
    description:
      'Projeto de visualização de dados climáticos históricos com gráficos de série temporal, mapas de calor e análises sazonais.',
    categorySlug: 'python',
    status: 'completed',
    complexity: 'medium',
    githubUrl: 'https://github.com/exemplo/dados-climaticos',
    technologies: ['Python', 'Pandas', 'Matplotlib', 'Seaborn'],
    tags: ['Análise Exploratória', 'Visualização'],
    daysAgo: 60,
  }).then(async (p) => {
    await db.projectFile.create({
      data: {
        projectId: p.id,
        name: 'Script de Visualização',
        fileName: 'climate-viz.py',
        fileType: 'script',
        description: 'Geração de gráficos de séries temporais e mapas de calor.',
        downloadUrl: '/api/files/sample/climate-viz',
      },
    })
  })

  // 7. SQL — Modelagem de e-commerce
  await createProject({
    name: 'Modelagem de Banco de E-commerce',
    summary: 'Modelagem relacional completa para uma plataforma de e-commerce com consultas analíticas.',
    description:
      'Projeto de modelagem de banco de dados para e-commerce incluindo schema normalizado, scripts DDL, consultas analíticas e otimização com índices.',
    categorySlug: 'sql',
    status: 'completed',
    complexity: 'high',
    isFeatured: true,
    githubUrl: 'https://github.com/exemplo/ecommerce-db',
    problem:
      'Estrutura de dados desnormalizada gerava inconsistências e dificultava análises e relatórios.',
    objective:
      'Modelar um banco relacional normalizado que suporte operações transacionais e consultas analíticas performáticas.',
    methodology:
      'Levantamento de requisitos, modelo conceitual (ER), lógico (normalização 3NF) e físico (DDL). Criação de índices, views materializadas e consultas analíticas com CTEs e window functions.',
    results:
      'Redução de 60% no tempo de consultas analíticas. Eliminação de redundâncias de dados. Base sólida para futuras integrações.',
    technologies: ['SQL', 'PostgreSQL'],
    tags: ['ETL', 'Produção'],
    daysAgo: 30,
  }).then(async (p) => {
    await db.projectFile.create({
      data: {
        projectId: p.id,
        name: 'Script DDL Completo',
        fileName: 'schema-ecommerce.sql',
        fileType: 'script',
        description: 'Criação de tabelas, índices e constraints.',
        downloadUrl: '/api/files/sample/ecommerce-sql',
      },
    })
  })

  // 8. SQL — Consultas analíticas
  await createProject({
    name: 'Consultas Analíticas com Window Functions',
    summary: 'Conjunto de consultas avançadas usando window functions para análise de cohorts e rankings.',
    description:
      'Coleção de queries SQL com ROW_NUMBER, RANK, LAG, LEAD e funções de janela para análise de cohorts, rankings e variações temporais.',
    categorySlug: 'sql',
    status: 'completed',
    complexity: 'medium',
    technologies: ['SQL', 'MySQL'],
    tags: ['Análise Exploratória'],
    daysAgo: 50,
  })

  // 9. API — REST de produtos
  await createProject({
    name: 'API REST de Produtos',
    summary: 'API REST documentada com endpoints CRUD de produtos, categorias e busca avançada.',
    description:
      'API REST para gestão de catálogo de produtos com operações CRUD, filtros, paginação e documentação interativa. Construída com boas práticas de design de API.',
    categorySlug: 'api',
    status: 'completed',
    complexity: 'high',
    isFeatured: true,
    githubUrl: 'https://github.com/exemplo/api-produtos',
    problem:
      'Necessidade de um backend padronizado para servir o catálogo de produtos a múltiplos frontends e parceiros.',
    objective:
      'Construir uma API REST versionada, documentada e testável que sirva o catálogo de produtos com performance e segurança.',
    methodology:
      'Design de endpoints seguindo RESTful, validação de entrada, paginação e filtros, tratamento de erros padronizado, documentação interativa e testes de integração.',
    results:
      'API consumida por 3 aplicações. Documentação reduziu o tempo de onboarding de integração em 80%. Latência média abaixo de 50ms.',
    technologies: ['Node.js', 'REST', 'TypeScript', 'Prisma'],
    tags: ['Integração', 'Produção'],
    daysAgo: 18,
  }).then(async (p) => {
    await db.apiEndpoint.createMany({
      data: [
        {
          projectId: p.id,
          method: 'GET',
          path: '/api/products',
          title: 'Listar produtos',
          description: 'Retorna a lista paginada de produtos com suporte a filtros.',
          parameters: JSON.stringify([
            { name: 'page', type: 'integer', required: false, description: 'Número da página (padrão: 1)' },
            { name: 'limit', type: 'integer', required: false, description: 'Itens por página (padrão: 20)' },
            { name: 'category', type: 'string', required: false, description: 'Filtrar por categoria' },
            { name: 'search', type: 'string', required: false, description: 'Busca por nome' },
          ]),
          headers: JSON.stringify([
            { name: 'Accept', value: 'application/json', required: false },
          ]),
          responseExample: JSON.stringify(
            {
              data: [
                { id: '1', name: 'Notebook Pro 15', price: 4999.9, category: 'Eletrônicos', stock: 23 },
                { id: '2', name: 'Mouse Sem Fio', price: 89.9, category: 'Acessórios', stock: 120 },
              ],
              page: 1,
              limit: 20,
              total: 2,
            },
            null,
            2,
          ),
          order: 1,
        },
        {
          projectId: p.id,
          method: 'GET',
          path: '/api/products/{id}',
          title: 'Detalhar produto',
          description: 'Retorna os detalhes de um produto específico.',
          parameters: JSON.stringify([
            { name: 'id', type: 'string', required: true, description: 'ID do produto', in: 'path' },
          ]),
          responseExample: JSON.stringify(
            { id: '1', name: 'Notebook Pro 15', price: 4999.9, category: 'Eletrônicos', stock: 23, description: 'Notebook 15.6" 16GB RAM' },
            null,
            2,
          ),
          order: 2,
        },
        {
          projectId: p.id,
          method: 'POST',
          path: '/api/products',
          title: 'Criar produto',
          description: 'Cria um novo produto no catálogo.',
          headers: JSON.stringify([
            { name: 'Content-Type', value: 'application/json', required: true },
            { name: 'Authorization', value: 'Bearer {token}', required: true },
          ]),
          bodyExample: JSON.stringify(
            { name: 'Teclado Mecânico', price: 249.9, category: 'Acessórios', stock: 45 },
            null,
            2,
          ),
          responseExample: JSON.stringify(
            { id: '3', name: 'Teclado Mecânico', price: 249.9, category: 'Acessórios', stock: 45, createdAt: '2024-06-15T10:00:00Z' },
            null,
            2,
          ),
          order: 3,
        },
        {
          projectId: p.id,
          method: 'PUT',
          path: '/api/products/{id}',
          title: 'Atualizar produto',
          description: 'Atualiza os dados de um produto existente.',
          parameters: JSON.stringify([
            { name: 'id', type: 'string', required: true, description: 'ID do produto', in: 'path' },
          ]),
          headers: JSON.stringify([
            { name: 'Content-Type', value: 'application/json', required: true },
            { name: 'Authorization', value: 'Bearer {token}', required: true },
          ]),
          bodyExample: JSON.stringify({ price: 279.9, stock: 60 }, null, 2),
          responseExample: JSON.stringify(
            { id: '3', name: 'Teclado Mecânico', price: 279.9, category: 'Acessórios', stock: 60, updatedAt: '2024-06-16T10:00:00Z' },
            null,
            2,
          ),
          order: 4,
        },
        {
          projectId: p.id,
          method: 'DELETE',
          path: '/api/products/{id}',
          title: 'Excluir produto',
          description: 'Remove um produto do catálogo.',
          parameters: JSON.stringify([
            { name: 'id', type: 'string', required: true, description: 'ID do produto', in: 'path' },
          ]),
          headers: JSON.stringify([
            { name: 'Authorization', value: 'Bearer {token}', required: true },
          ]),
          responseExample: JSON.stringify({ success: true, message: 'Produto removido com sucesso' }, null, 2),
          order: 5,
        },
      ],
    })
  })

  // 10. API — JSONPlaceholder demo
  await createProject({
    name: 'Explorador de API JSONPlaceholder',
    summary: 'Documentação interativa e testes da API pública JSONPlaceholder para demonstração.',
    description:
      'Projeto de documentação e testes interativos da API pública JSONPlaceholder, demonstrando requisições reais GET, POST, PUT e DELETE com respostas ao vivo.',
    categorySlug: 'api',
    status: 'completed',
    complexity: 'low',
    technologies: ['REST', 'Node.js'],
    tags: ['Estudo', 'Integração'],
    daysAgo: 5,
  }).then(async (p) => {
    await db.project.update({ where: { id: p.id }, data: { externalUrl: 'https://jsonplaceholder.typicode.com' } })
    await db.apiEndpoint.createMany({
      data: [
        {
          projectId: p.id,
          method: 'GET',
          path: '/posts',
          title: 'Listar publicações',
          description: 'Retorna publicações da API JSONPlaceholder (público, sem autenticação).',
          parameters: JSON.stringify([
            { name: '_limit', type: 'integer', required: false, description: 'Quantidade de resultados (padrão: 5)' },
          ]),
          responseExample: JSON.stringify(
            [
              { userId: 1, id: 1, title: 'sunt aut facere repellat provident', body: 'quia et suscipit...' },
            ],
            null,
            2,
          ),
          order: 1,
        },
        {
          projectId: p.id,
          method: 'GET',
          path: '/users/{id}',
          title: 'Detalhar usuário',
          description: 'Retorna os dados de um usuário específico.',
          parameters: JSON.stringify([
            { name: 'id', type: 'integer', required: true, description: 'ID do usuário (1-10)', in: 'path' },
          ]),
          responseExample: JSON.stringify(
            { id: 1, name: 'Leanne Graham', email: 'Sincere@april.biz', phone: '1-770-736-8031 x56442' },
            null,
            2,
          ),
          order: 2,
        },
        {
          projectId: p.id,
          method: 'POST',
          path: '/posts',
          title: 'Criar publicação',
          description: 'Cria uma nova publicação (simulação — a API retorna o recurso criado com ID).',
          headers: JSON.stringify([{ name: 'Content-Type', value: 'application/json', required: true }]),
          bodyExample: JSON.stringify({ title: 'Novo post', body: 'Conteúdo do post', userId: 1 }, null, 2),
          responseExample: JSON.stringify({ id: 101, title: 'Novo post', body: 'Conteúdo do post', userId: 1 }, null, 2),
          order: 3,
        },
      ],
    })
  })

  // 11. Automação — Relatórios automáticos
  await createProject({
    name: 'Automação de Relatórios por E-mail',
    summary: 'Script que gera e envia relatórios periódicos automaticamente por e-mail.',
    description:
      'Automação em Python que conecta ao banco de dados, gera relatórios em PDF/Excel e envia por e-mail para destinatários configurados, com agendamento via cron.',
    categorySlug: 'automacao',
    status: 'completed',
    complexity: 'medium',
    isFeatured: true,
    githubUrl: 'https://github.com/exemplo/auto-relatorios',
    problem:
      'Relatórios manuais consumiam horas semanais da equipe e eram suscetíveis a atrasos e erros.',
    objective:
      'Automatizar a geração e o envio de relatórios periódicos, garantindo pontualidade e padronização.',
    methodology:
      'Conexão ao banco via SQLAlchemy, geração de relatórios com Pandas + Matplotlib, exportação para PDF/Excel, envio via SMTP e agendamento com cron.',
    results:
      'Economia de 6 horas semanais. Relatórios entregues pontualmente sem intervenção manual. Adotado por 3 áreas da empresa.',
    technologies: ['Python', 'Pandas', 'Bash'],
    tags: ['Automação', 'Produção'],
    daysAgo: 22,
  })

  // 12. Automação — Backup de arquivos
  await createProject({
    name: 'Backup Automatizado de Arquivos',
    summary: 'Script PowerShell de backup incremental com compactação e log.',
    description:
      'Automação em PowerShell que realiza backup incremental de diretórios, compacta os arquivos, mantém histórico e registra logs detalhados.',
    categorySlug: 'automacao',
    status: 'in_progress',
    complexity: 'low',
    technologies: ['PowerShell', 'Bash'],
    tags: ['Automação'],
    daysAgo: 40,
  })

  // 13. Estudos — Python fundamentos
  await createProject({
    name: 'Estudos de Python — Fundamentos',
    summary: 'Registro de exercícios e anotações do estudo de fundamentos de Python.',
    description:
      'Compilado de exercícios resolvidos, anotações e referências do estudo de fundamentos de Python: tipos, estruturas de dados, funções e orientação a objetos.',
    categorySlug: 'estudos',
    status: 'in_progress',
    complexity: 'low',
    technologies: ['Python'],
    tags: ['Estudo', 'Exercício', 'Pessoal'],
    daysAgo: 3,
  }).then(async (p) => {
    await db.studyMaterial.createMany({
      data: [
        {
          projectId: p.id,
          title: 'Estruturas de dados nativas',
          type: 'note',
          content: 'list, tuple, dict e set. Lists são mutáveis e ordenadas; tuples imutáveis; dicts mapeiam chave-valor; sets armazenam únicos. Compreender complexidade de inserção/busca é essencial para escolher a estrutura certa.',
          status: 'completed',
        },
        {
          projectId: p.id,
          title: 'Exercício: FizzBuzz com list comprehension',
          type: 'exercise',
          content: "['FizzBuzz' if i%15==0 else 'Fizz' if i%3==0 else 'Buzz' if i%5==0 else str(i) for i in range(1,101)]",
          status: 'completed',
        },
        {
          projectId: p.id,
          title: 'Orientação a objetos — herança e polimorfismo',
          type: 'note',
          content: 'Classes herdam de outras via class Sub(Super). Métodos podem ser sobrescritos. super() chama o construtor da classe pai. Polimorfismo permite tratar objetos de diferentes classes pela interface comum.',
          status: 'in_progress',
        },
        {
          projectId: p.id,
          title: 'Documentação oficial — Tutorial Python',
          type: 'reference',
          url: 'https://docs.python.org/pt-br/3/tutorial/',
          status: 'completed',
        },
        {
          projectId: p.id,
          title: 'Exercícios resolvidos — Coleção',
          type: 'file',
          fileName: 'exercicios-python.pdf',
          content: 'Coleção de 50 exercícios resolvidos com explicações.',
          status: 'completed',
        },
      ],
    })
  })

  // 14. Estudos — SQL
  await createProject({
    name: 'Estudos de SQL — Avançado',
    summary: 'Anotações e exercícios de SQL avançado: window functions, CTEs e otimização.',
    description:
      'Registro do estudo aprofundado de SQL: common table expressions, funções de janela, índices e plano de execução.',
    categorySlug: 'estudos',
    status: 'in_progress',
    complexity: 'medium',
    technologies: ['SQL', 'PostgreSQL'],
    tags: ['Estudo', 'Exercício'],
    daysAgo: 10,
  }).then(async (p) => {
    await db.studyMaterial.createMany({
      data: [
        {
          projectId: p.id,
          title: 'Window Functions — ROW_NUMBER e RANK',
          type: 'note',
          content: 'ROW_NUMBER() atribui um número sequencial. RANK() atribui ranking com empates (pula posições). DENSE_RANK() não pula. OVER(PARTITION BY ... ORDER BY ...) define a janela.',
          status: 'completed',
        },
        {
          projectId: p.id,
          title: 'CTEs — Common Table Expressions',
          type: 'exercise',
          content: 'WITH vendas_por_regiao AS (SELECT regiao, SUM(valor) total FROM vendas GROUP BY regiao) SELECT * FROM vendas_por_regiao WHERE total > 10000;',
          status: 'completed',
        },
        {
          projectId: p.id,
          title: 'Índices e performance',
          type: 'note',
          content: 'Índices B-tree aceleram buscas (=, range) mas têm custo de escrita. EXPLAIN ANALYZE revela o plano de execução. Índices compostos seguem ordem das colunas.',
          status: 'in_progress',
        },
        {
          projectId: p.id,
          title: 'PostgreSQL — Documentação',
          type: 'reference',
          url: 'https://www.postgresql.org/docs/',
          status: 'completed',
        },
      ],
    })
  })

  // 15. Confidencial — Solução corporativa (trabalho)
  await createProject({
    name: 'Pipeline de Analytics Corporativo (Confidencial)',
    summary:
      'Solução de analytics e automação desenvolvida em ambiente corporativo. Detalhes e dados sensíveis protegidos — a descrição demonstra a abordagem técnica utilizada.',
    description:
      'Projeto desenvolvido em contexto profissional envolvendo a construção de um pipeline de dados ponta a ponta: ingestão, tratamento, modelagem e disponibilização de indicadores para a área de negócios. Por se tratar de um projeto corporativo com dados sensíveis, este registro apresenta apenas a abordagem técnica, a metodologia e os resultados obtidos de forma anonimizada, sem expor fontes, repositórios ou informações que identifiquem a organização.',
    categorySlug: 'outros',
    status: 'completed',
    complexity: 'expert',
    isFeatured: false,
    isConfidential: true,
    problem:
      'A área de negócios dependia de extrações manuais e dispersas em múltiplas planilhas, gerando inconsistências, atrasos na tomada de decisão e risco de decisões baseadas em dados desatualizados.',
    objective:
      'Construir um pipeline automatizado e centralizado que colete, trate e disponibilize indicadores confiáveis em tempo hábil, com governança e rastreabilidade.',
    methodology:
      'Levantamento de requisitos com as áreas consumidoras, mapeamento das fontes, construção de camadas de extração e transformação (ETL/ELT), modelagem dimensional do repositório analítico, validação de qualidade dos dados e entrega via camada de visualização com atualização agendada. Implementação de logs, alertas e monitoramento para garantir confiabilidade.',
    results:
      'Redução significativa do tempo de disponibilização dos indicadores, eliminação de retrabalho manual, padronização das métricas corporativas e aumento da confiança da área de negócios nos relatórios. Solução operando em produção com monitoramento contínuo.',
    technologies: ['Python', 'SQL', 'Power BI'],
    tags: ['ETL', 'Automação', 'Produção'],
    daysAgo: 6,
  })

  // 16. Outros — Portfólio web
  await createProject({
    name: 'Plataforma de Portfólio (este site)',
    summary: 'Desenvolvimento desta plataforma de portfólio com Next.js, TypeScript e Prisma.',
    description:
      'Construção do hub interativo de projetos em Next.js 16 com App Router, TypeScript, Tailwind CSS e Prisma. Inclui dashboard, área administrativa e renderizadores específicos por categoria.',
    categorySlug: 'outros',
    status: 'in_progress',
    complexity: 'expert',
    isFeatured: true,
    githubUrl: 'https://github.com/exemplo/data-hub',
    technologies: ['Next.js', 'TypeScript', 'Prisma', 'Tailwind CSS', 'Recharts'],
    tags: ['Produção', 'Pessoal'],
    daysAgo: 2,
  })

  console.log('Seed completed successfully!')
  const count = await db.project.count()
  console.log(`Total projects: ${count}`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await db.$disconnect()
  })
