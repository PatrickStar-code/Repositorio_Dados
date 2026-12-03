# Plataforma de Dados

Aplicação Next.js para apresentar e administrar projetos de dados. O conteúdo é
persistido em SQLite por meio do Prisma.

**Tema: Aquário Abissal** — interface imersiva com paleta oceânica profunda,
glass morphism, elementos animados (bolhas, cáusticas, raios de luz) e mascote
estrela-do-mar em pixel art.

Planilhas XLSX, XLS, CSV e TSV enviadas em projetos da categoria Excel são
interpretadas no servidor e exibidas diretamente no projeto, com abas, grade,
referências de células, fórmulas e estilos disponíveis no arquivo.

## Melhorias recentes (2026-12-03)

- **Responsividade**: dashboard totalmente adaptado para mobile — mascot reposicionado, gráficos (bar/donut) com altura/dimensões fluidas, KPIs e timeline compactos
- **Tema**: tokens semânticos unificados em `globals.css` para dark/light; light theme completo com charts, glass, sidebar
- **Acessibilidade**: item ativo do sidebar com contraste correto (texto branco sobre teal); coral removido, substituído por teal/sky
- **Elementos globais**: bolhas animadas em todas as páginas; algas removidas
- **Bug fixes**: `ProjectCardItem` protege contra `technologies` undefined; API dashboard retorna `projectCount` tipado

## Visualização de planilhas

Administradores podem enviar planilhas na aba de conteúdo de um projeto Excel.
O arquivo é lido no servidor e sua estrutura é armazenada para consulta direta
na plataforma; visitantes não precisam baixar o arquivo para navegar pelas abas,
selecionar células ou consultar fórmulas.

- Formatos aceitos: XLSX, XLS, CSV e TSV, até 10 MB.
- A grade mostra colunas identificadas por letras, linhas numeradas, células
  mescladas e dimensões presentes no arquivo.
- A barra `fx` apresenta a fórmula da célula selecionada e a grade mostra o
  valor calculado que foi salvo pelo Excel.
- Cores, fonte, alinhamento e bordas são preservados quando informados pelo
  arquivo. Arquivos muito grandes exibem, por aba, até 1.000 linhas e 100
  colunas, com aviso de truncamento.

## Estrutura

- `src/app`: páginas e rotas HTTP do Next.js.
- `src/components`: interface, separada em `admin`, `layout`, `shared`, `ui` e `views`.
- `src/lib`: acesso ao banco, autenticação, serialização e tipos compartilhados.
- `prisma`: modelo e migrações do banco.
- `scripts`: dados iniciais.
- `tests`: testes da infraestrutura de build.
- `docs/audits`: auditorias e decisões técnicas.
- `sketches/`: protótipos de design (HTML autossuficientes) — referência visual.

Os arquivos de saída do Graphify em `graphify-out/` são artefatos locais e podem
ser regenerados; não devem fazer parte do controle de versão.

## Configuração local

1. Copie `.env.example` para `.env` e ajuste os valores.
2. Instale as dependências: `bun install`.
3. Gere o cliente e sincronize o banco: `bun run db:generate && bun run db:push`.
4. Inicie a aplicação: `bun run dev`.

Consulte [a auditoria atual](docs/audits/2026-11-30-estrutura-e-riscos.md)
antes de publicar ou disponibilizar o painel administrativo.