import type {
  Project,
  Category,
  Technology,
  Tag,
  Activity,
  ApiEndpoint,
  StudyMaterial,
  ExcelFile,
  PowerBiConfig,
  ProjectFile,
} from '@prisma/client'

type ProjectWithRelations = Project & {
  category: Category
  technologies: { technology: Technology }[]
  tags: { tag: Tag }[]
  activities: Activity[]
  apiEndpoints: ApiEndpoint[]
  studyMaterials: StudyMaterial[]
  excelFiles: ExcelFile[]
  powerbiConfig: PowerBiConfig | null
  projectFiles: ProjectFile[]
}

export type SafeProject = Omit<Project, 'coverImage'> & {
  coverImage: string | null
  category: Pick<Category, 'id' | 'name' | 'slug' | 'icon' | 'description'>
  technologies: Technology[]
  tags: Tag[]
  apiEndpoints: ApiEndpoint[]
  studyMaterials: StudyMaterial[]
  excelFiles: ExcelFileWithSheet[]
  powerbiConfig: PowerBiConfigSafe | null
  projectFiles: ProjectFile[]
  activityCount: number
  recentActivity: Activity[]
}

export type ExcelFileWithSheet = ExcelFile & {
  sheet: { version: 1; sheets: unknown[]; truncated: boolean } | { columns: string[]; rows: string[][] } | null
}

export type PowerBiConfigSafe = Omit<PowerBiConfig, 'accessToken'> & {
  accessToken: string | null
}

function safeParse<T>(value: string | null | undefined, fallback: T): T {
  if (!value) return fallback
  try {
    return JSON.parse(value) as T
  } catch {
    return fallback
  }
}

export function serializeProject(p: ProjectWithRelations, includeSensitive = false): SafeProject {
  return {
    ...p,
    category: {
      id: p.category.id,
      name: p.category.name,
      slug: p.category.slug,
      icon: p.category.icon,
      description: p.category.description,
    },
    technologies: p.technologies.map((t) => t.technology),
    tags: p.tags.map((t) => t.tag),
    apiEndpoints: p.apiEndpoints.sort((a, b) => a.order - b.order),
    studyMaterials: p.studyMaterials,
    excelFiles: p.excelFiles.map((f) => ({
      ...f,
      sheet: safeParse(f.sheetData, null as ExcelFileWithSheet['sheet']),
    })),
    // Authenticated embeds may need a token in the browser. Never disclose an
    // authenticated embed or its token to anonymous visitors.
    powerbiConfig: p.powerbiConfig && (includeSensitive || p.powerbiConfig.accessType === 'public')
      ? { ...p.powerbiConfig, accessToken: includeSensitive ? p.powerbiConfig.accessToken : null }
      : null,
    projectFiles: p.projectFiles,
    activityCount: p.activities.length,
    recentActivity: p.activities.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()).slice(0, 5),
  }
}

export function serializeProjectCard(p: Project & {
  category: Category
  technologies: { technology: Technology }[]
  tags: { tag: Tag }[]
}) {
  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    summary: p.summary,
    categoryId: p.categoryId,
    category: { id: p.category.id, name: p.category.name, slug: p.category.slug, icon: p.category.icon },
    coverImage: p.coverImage,
    status: p.status,
    complexity: p.complexity,
    isPublic: p.isPublic,
    isFeatured: p.isFeatured,
    isConfidential: p.isConfidential,
    githubUrl: p.githubUrl,
    demoUrl: p.demoUrl,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
    technologies: p.technologies.map((t) => t.technology),
    tags: p.tags.map((t) => t.tag),
  }
}
