-- Índices de performance para queries frequentes em PostgreSQL / Supabase
-- Pode ser executado via `npm run db:deploy` ou diretamente no SQL Editor do Supabase.

CREATE INDEX IF NOT EXISTS "Category_order_idx" ON "Category"("order");

CREATE INDEX IF NOT EXISTS "Project_categoryId_idx" ON "Project"("categoryId");
CREATE INDEX IF NOT EXISTS "Project_isPublic_isConfidential_updatedAt_idx" ON "Project"("isPublic", "isConfidential", "updatedAt" DESC);
CREATE INDEX IF NOT EXISTS "Project_status_idx" ON "Project"("status");
CREATE INDEX IF NOT EXISTS "Project_isFeatured_idx" ON "Project"("isFeatured");
CREATE INDEX IF NOT EXISTS "Project_createdAt_idx" ON "Project"("createdAt" DESC);

CREATE INDEX IF NOT EXISTS "ProjectTechnology_technologyId_idx" ON "ProjectTechnology"("technologyId");
CREATE INDEX IF NOT EXISTS "ProjectTag_tagId_idx" ON "ProjectTag"("tagId");

CREATE INDEX IF NOT EXISTS "Activity_projectId_idx" ON "Activity"("projectId");
CREATE INDEX IF NOT EXISTS "Activity_createdAt_idx" ON "Activity"("createdAt" DESC);

CREATE INDEX IF NOT EXISTS "ApiEndpoint_projectId_order_idx" ON "ApiEndpoint"("projectId", "order");
CREATE INDEX IF NOT EXISTS "StudyMaterial_projectId_createdAt_idx" ON "StudyMaterial"("projectId", "createdAt" DESC);
CREATE INDEX IF NOT EXISTS "ExcelFile_projectId_createdAt_idx" ON "ExcelFile"("projectId", "createdAt" DESC);
CREATE INDEX IF NOT EXISTS "ProjectFile_projectId_createdAt_idx" ON "ProjectFile"("projectId", "createdAt" DESC);

CREATE INDEX IF NOT EXISTS "AdminSession_expiresAt_idx" ON "AdminSession"("expiresAt");
