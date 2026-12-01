export type ProjectStatus = 'in_progress' | 'completed' | 'paused' | 'planned'
export type Complexity = 'low' | 'medium' | 'high' | 'expert'

export interface Category {
  id: string
  name: string
  slug: string
  icon: string | null
  description: string | null
  order?: number
  projectCount?: number
}

export interface Technology {
  id: string
  name: string
  slug: string
  color: string | null
  projectCount?: number
}

export interface Tag {
  id: string
  name: string
  slug: string
  projectCount?: number
}

export interface ProjectCard {
  id: string
  name: string
  slug: string
  summary: string
  categoryId: string
  category: Pick<Category, 'id' | 'name' | 'slug' | 'icon'>
  coverImage: string | null
  status: ProjectStatus
  complexity: Complexity
  isPublic: boolean
  isFeatured: boolean
  isConfidential: boolean
  githubUrl: string | null
  demoUrl: string | null
  createdAt: string
  updatedAt: string
  technologies: Technology[]
  tags: Tag[]
}

export interface SheetData {
  columns: string[]
  rows: string[][]
}

export interface SpreadsheetCellStyle {
  backgroundColor?: string
  color?: string
  bold?: boolean
  italic?: boolean
  horizontal?: 'left' | 'center' | 'right'
  vertical?: 'top' | 'center' | 'bottom'
  wrapText?: boolean
  border?: string
}

export interface SpreadsheetCell {
  value: string
  formula?: string
  type?: string
  style?: SpreadsheetCellStyle
}

export interface SpreadsheetSheet {
  name: string
  rows: SpreadsheetCell[][]
  columnWidths: number[]
  rowHeights: number[]
  merges: { startRow: number; startColumn: number; endRow: number; endColumn: number }[]
  truncated: boolean
}

export interface SpreadsheetWorkbook {
  version: 1
  sheets: SpreadsheetSheet[]
  truncated: boolean
}

export interface ExcelFileView {
  id: string
  name: string
  fileName: string | null
  description: string | null
  externalUrl: string | null
  downloadUrl: string | null
  rowCount: number
  sheet: SpreadsheetWorkbook | SheetData | null
}

export interface ApiEndpointView {
  id: string
  method: string
  path: string
  title: string
  description: string | null
  parameters: string | null
  headers: string | null
  bodyExample: string | null
  responseExample: string | null
  order: number
}

export interface StudyMaterialView {
  id: string
  title: string
  type: 'note' | 'exercise' | 'reference' | 'file'
  content: string | null
  url: string | null
  fileName: string | null
  status: string
  createdAt: string
}

export interface ProjectFileView {
  id: string
  name: string
  fileName: string | null
  fileType: string
  description: string | null
  downloadUrl: string | null
}

export interface PowerBiConfigView {
  id: string
  embedUrl: string
  reportId: string | null
  accessToken: string | null
  accessType: 'public' | 'authenticated'
  description: string | null
  kpis: string | null
}

export interface ActivityView {
  id: string
  type: string
  message: string
  createdAt: string
  project?: { id: string; name: string; slug: string } | null
}

export interface ProjectDetail extends Omit<ProjectCard, 'createdAt' | 'updatedAt' | 'category'> {
  description: string
  problem: string | null
  objective: string | null
  methodology: string | null
  results: string | null
  externalUrl: string | null
  coverImage: string | null
  createdAt: string
  updatedAt: string
  category: Category
  tags: Tag[]
  technologies: Technology[]
  apiEndpoints: ApiEndpointView[]
  studyMaterials: StudyMaterialView[]
  excelFiles: ExcelFileView[]
  powerbiConfig: PowerBiConfigView | null
  projectFiles: ProjectFileView[]
  activityCount: number
  recentActivity: ActivityView[]
}

export interface DashboardData {
  totals: {
    total: number
    completed: number
    inProgress: number
    paused: number
    planned: number
    featured: number
  }
  byCategory: { name: string; slug: string; icon: string | null; count: number }[]
  byStatus: { name: string; value: number; status: string }[]
  topTechnologies: Technology[]
  recentProjects: {
    id: string
    name: string
    slug: string
    status: ProjectStatus
    complexity: Complexity
    isFeatured: boolean
    createdAt: string
    category: Pick<Category, 'id' | 'name' | 'slug' | 'icon'>
  }[]
  recentActivities: ActivityView[]
}
