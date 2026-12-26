-- Seed SQL idempotente para PostgreSQL / Supabase
-- Baseado em scripts/seed.ts e prisma/migrations/20261221000000_init/migration.sql
-- Pode ser executado no SQL Editor do Supabase ou via:
--   psql "$DIRECT_URL" -f prisma/seed.sql

BEGIN;

-- ---------- Categories (8) ----------
INSERT INTO "Category" ("id", "name", "slug", "icon", "description", "order")
VALUES
  ('cat_excel', 'Excel e Planilhas', 'excel', 'table', 'Planilhas, dashboards e automações em Excel e CSV.', 1),
  ('cat_powerbi', 'Power BI e Business Intelligence', 'powerbi', 'bar-chart-3', 'Dashboards interativos e relatórios de BI.', 2),
  ('cat_python', 'Python e Análise de Dados', 'python', 'code', 'Análises, notebooks e visualizações em Python.', 3),
  ('cat_sql', 'SQL e Banco de Dados', 'sql', 'database', 'Consultas, modelagem e otimização de bancos de dados.', 4),
  ('cat_api', 'APIs e Desenvolvimento Backend', 'api', 'server', 'APIs REST, documentação e integrações.', 5),
  ('cat_automacao', 'Automação de Processos', 'automacao', 'workflow', 'Automações, RPA e scripts de produtividade.', 6),
  ('cat_estudos', 'Estudos e Exercícios', 'estudos', 'book-open', 'Estudos, exercícios e atividades práticas.', 7),
  ('cat_outros', 'Outros projetos', 'outros', 'folder', 'Projetos diversos e experimentais.', 8)
ON CONFLICT ("slug") DO NOTHING;

-- ---------- Technologies (29) ----------
INSERT INTO "Technology" ("id", "name", "slug", "color")
VALUES
  ('tech_excel', 'Excel', 'excel', '#217346'),
  ('tech_vba', 'VBA', 'vba', '#217346'),
  ('tech_powerbi', 'Power BI', 'power-bi', '#F2C811'),
  ('tech_dax', 'DAX', 'dax', '#F2C811'),
  ('tech_powerquery', 'Power Query', 'power-query', '#F2C811'),
  ('tech_python', 'Python', 'python', '#3776AB'),
  ('tech_pandas', 'Pandas', 'pandas', '#150458'),
  ('tech_numpy', 'NumPy', 'numpy', '#013243'),
  ('tech_matplotlib', 'Matplotlib', 'matplotlib', '#11557C'),
  ('tech_seaborn', 'Seaborn', 'seaborn', '#4C9BE8'),
  ('tech_jupyter', 'Jupyter', 'jupyter', '#F37726'),
  ('tech_scikitlearn', 'Scikit-learn', 'scikit-learn', '#F7931E'),
  ('tech_sql', 'SQL', 'sql', '#336791'),
  ('tech_postgresql', 'PostgreSQL', 'postgresql', '#336791'),
  ('tech_mysql', 'MySQL', 'mysql', '#4479A4'),
  ('tech_sqlite', 'SQLite', 'sqlite', '#003B57'),
  ('tech_nextjs', 'Next.js', 'next-js', '#111111'),
  ('tech_typescript', 'TypeScript', 'typescript', '#3178C6'),
  ('tech_nodejs', 'Node.js', 'node-js', '#339933'),
  ('tech_fastapi', 'FastAPI', 'fastapi', '#009688'),
  ('tech_rest', 'REST', 'rest', '#6BAF6B'),
  ('tech_prisma', 'Prisma', 'prisma', '#2D3748'),
  ('tech_powershell', 'PowerShell', 'powershell', '#5391FE'),
  ('tech_bash', 'Bash', 'bash', '#4EAA25'),
  ('tech_docker', 'Docker', 'docker', '#2496ED'),
  ('tech_git', 'Git', 'git', '#F05032'),
  ('tech_github', 'GitHub', 'github', '#181717'),
  ('tech_recharts', 'Recharts', 'recharts', '#61DAFB'),
  ('tech_tailwindcss', 'Tailwind CSS', 'tailwind-css', '#06B6D4')
ON CONFLICT ("slug") DO NOTHING;

-- ---------- Tags (12) ----------
INSERT INTO "Tag" ("id", "name", "slug")
VALUES
  ('tag_analise_exploratoria', 'Análise Exploratória', 'analise-exploratoria'),
  ('tag_etl', 'ETL', 'etl'),
  ('tag_visualizacao', 'Visualização', 'visualizacao'),
  ('tag_machine_learning', 'Machine Learning', 'machine-learning'),
  ('tag_dashboard', 'Dashboard', 'dashboard'),
  ('tag_relatorio', 'Relatório', 'relatorio'),
  ('tag_automacao', 'Automação', 'automacao'),
  ('tag_integracao', 'Integração', 'integracao'),
  ('tag_estudo', 'Estudo', 'estudo'),
  ('tag_exercicio', 'Exercício', 'exercicio'),
  ('tag_producao', 'Produção', 'producao'),
  ('tag_pessoal', 'Pessoal', 'pessoal')
ON CONFLICT ("slug") DO NOTHING;

-- ---------- Projeto de exemplo (referência do scripts/seed.ts) ----------
INSERT INTO "Project" (
  "id",
  "name",
  "slug",
  "summary",
  "description",
  "problem",
  "objective",
  "methodology",
  "results",
  "categoryId",
  "status",
  "complexity",
  "isPublic",
  "isFeatured",
  "isConfidential",
  "githubUrl",
  "createdAt",
  "updatedAt"
)
SELECT
  'proj_dashboard_vendas_trimestral',
  'Dashboard de Vendas Trimestral',
  'dashboard-de-vendas-trimestral',
  'Dashboard interativo em Excel com indicadores de vendas, custos e lucro por região e produto.',
  'Planilha de dashboard construída no Excel com tabelas dinâmicas, gráficos e segmentações para acompanhar o desempenho comercial trimestral. Permite filtrar por região, produto e período, calculando automaticamente KPIs como ticket médio, margem de lucro e variação mensal.',
  'A equipe comercial precisava de uma forma rápida de visualizar o desempenho de vendas por região e produto, sem depender de relatórios estáticos gerados manualmente a cada ciclo.',
  'Construir um dashboard dinâmico no Excel que centralize os dados de vendas, calcule indicadores-chave automaticamente e permita filtragens interativas.',
  'Estruturação dos dados em tabela formatada, criação de tabelas dinâmicas por dimensão, construção de gráficos combinados, segmentações de dados conectadas e validação de fórmulas com SOMASES e ÍNDICE/CORRESP.',
  'Redução de 70% no tempo de geração do relatório mensal. Margem de erro eliminada por automação dos cálculos. Adoção pela equipe como ferramenta diária de acompanhamento.',
  c."id",
  'completed',
  'high',
  true,
  true,
  false,
  'https://github.com/exemplo/dashboard-vendas-excel',
  CURRENT_TIMESTAMP - INTERVAL '12 days',
  CURRENT_TIMESTAMP
FROM "Category" c
WHERE c."slug" = 'excel'
ON CONFLICT ("slug") DO NOTHING;

-- Vínculos de tecnologias do projeto exemplo
INSERT INTO "ProjectTechnology" ("projectId", "technologyId")
SELECT p."id", t."id"
FROM "Project" p
JOIN "Technology" t ON t."slug" IN ('excel', 'power-query')
WHERE p."slug" = 'dashboard-de-vendas-trimestral'
ON CONFLICT ("projectId", "technologyId") DO NOTHING;

-- Vínculos de tags do projeto exemplo
INSERT INTO "ProjectTag" ("projectId", "tagId")
SELECT p."id", tg."id"
FROM "Project" p
JOIN "Tag" tg ON tg."slug" IN ('dashboard', 'visualizacao', 'producao')
WHERE p."slug" = 'dashboard-de-vendas-trimestral'
ON CONFLICT ("projectId", "tagId") DO NOTHING;

-- Atividade inicial (somente se ainda não existir para o projeto)
INSERT INTO "Activity" ("id", "projectId", "type", "message", "createdAt")
SELECT
  'act_dashboard_vendas_created',
  p."id",
  'created',
  'Projeto "Dashboard de Vendas Trimestral" adicionado à categoria Excel e Planilhas.',
  CURRENT_TIMESTAMP - INTERVAL '12 days'
FROM "Project" p
WHERE p."slug" = 'dashboard-de-vendas-trimestral'
  AND NOT EXISTS (
    SELECT 1 FROM "Activity" a WHERE a."id" = 'act_dashboard_vendas_created'
  );

-- Planilha de amostra (ExcelFile)
INSERT INTO "ExcelFile" (
  "id",
  "projectId",
  "name",
  "fileName",
  "description",
  "sheetData",
  "rowCount",
  "downloadUrl"
)
SELECT
  'excel_vendas_trimestral_amostra',
  p."id",
  'Base de Vendas (amostra)',
  'vendas-trimestral.csv',
  'Amostra anonimizada da base de dados utilizada no dashboard.',
  '{"columns":["Mês","Região","Produto","Vendas","Custo","Lucro"],"rows":[["Jan/2024","Sudeste","Notebook","R$ 124.500","R$ 89.200","R$ 35.300"],["Jan/2024","Sul","Notebook","R$ 78.300","R$ 56.100","R$ 22.200"],["Fev/2024","Sudeste","Notebook","R$ 142.800","R$ 102.000","R$ 40.800"],["Fev/2024","Nordeste","Notebook","R$ 56.200","R$ 40.500","R$ 15.700"],["Mar/2024","Sudeste","Smartphone","R$ 210.400","R$ 158.000","R$ 52.400"],["Mar/2024","Sul","Smartphone","R$ 132.700","R$ 99.800","R$ 32.900"],["Abr/2024","Sudeste","Smartphone","R$ 245.100","R$ 184.200","R$ 60.900"],["Abr/2024","Centro-Oeste","Acessórios","R$ 67.800","R$ 41.300","R$ 26.500"],["Mai/2024","Sudeste","Acessórios","R$ 89.400","R$ 54.200","R$ 35.200"],["Mai/2024","Nordeste","Acessórios","R$ 52.300","R$ 31.700","R$ 20.600"]]}',
  10,
  '/api/files/sample/vendas-trimestral'
FROM "Project" p
WHERE p."slug" = 'dashboard-de-vendas-trimestral'
  AND NOT EXISTS (
    SELECT 1 FROM "ExcelFile" ef WHERE ef."id" = 'excel_vendas_trimestral_amostra'
  );

COMMIT;
