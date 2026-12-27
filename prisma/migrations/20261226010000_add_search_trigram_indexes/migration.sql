-- Índices GIN trigram para acelerar buscas ILIKE '%termo%' (Prisma `contains` + `mode: insensitive`).
-- Idempotente: pode ser executado via `npm run db:deploy` ou no SQL Editor do Supabase.
-- Observação: esses índices não são expressos no schema.prisma; mantenha este arquivo versionado.

CREATE EXTENSION IF NOT EXISTS pg_trgm WITH SCHEMA extensions;

CREATE INDEX IF NOT EXISTS "Project_name_trgm_idx" ON "Project" USING gin ("name" extensions.gin_trgm_ops);
CREATE INDEX IF NOT EXISTS "Project_summary_trgm_idx" ON "Project" USING gin ("summary" extensions.gin_trgm_ops);
CREATE INDEX IF NOT EXISTS "Project_description_trgm_idx" ON "Project" USING gin ("description" extensions.gin_trgm_ops);
CREATE INDEX IF NOT EXISTS "Technology_name_trgm_idx" ON "Technology" USING gin ("name" extensions.gin_trgm_ops);
CREATE INDEX IF NOT EXISTS "Tag_name_trgm_idx" ON "Tag" USING gin ("name" extensions.gin_trgm_ops);
