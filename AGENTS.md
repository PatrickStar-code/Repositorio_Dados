# Diretrizes de desenvolvimento

## Entrega de funcionalidades

Para toda funcionalidade nova ou alteração material de comportamento, siga esta
sequência antes de considerar o trabalho concluído:

1. Documente a funcionalidade no Obsidian. O registro deve explicar objetivo,
   comportamento entregue, decisões relevantes, limitações, arquivos afetados
   e como validar. Use o cofre do projeto configurado pelo usuário. Se o caminho
   do cofre não estiver disponível no ambiente, solicite-o antes de encerrar a
   entrega; não invente nem crie um cofre alternativo sem autorização.
2. Atualize o `README.md` para refletir o recurso novo, seus requisitos de uso
   e quaisquer limites que afetem quem usa ou executa o projeto.
3. Divida a alteração em commits pequenos, coerentes e descritivos usando
   Conventional Commits. Cada commit deve usar o formato
   `tipo(escopo): descrição`, por exemplo:
   - `feat(spreadsheet): adiciona visualizador de abas`
   - `fix(auth): restringe acesso a projetos confidenciais`
   - `docs(readme): documenta importação de planilhas`

## Regras para commits

- Prefira `feat`, `fix`, `docs`, `refactor`, `test`, `build`, `ci` e `chore`.
- Use descrição curta, imperativa e específica em português.
- Não misture refatorações não relacionadas, formatação ampla ou arquivos
  gerados com a funcionalidade principal.
- Execute a validação proporcional ao risco antes de cada commit e registre
  limitações conhecidas na documentação quando não for possível validar tudo.
- Não crie commits se o repositório Git não estiver inicializado ou válido;
  informe o bloqueio e aguarde orientação para inicializá-lo ou recuperar seus
  metadados.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
