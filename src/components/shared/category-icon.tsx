'use client'

import { createElement } from 'react'
import {
  Table,
  BarChart3,
  Code,
  Database,
  Server,
  Workflow,
  BookOpen,
  Folder,
  type LucideProps,
} from 'lucide-react'

const MAP: Record<string, typeof Table> = {
  table: Table,
  'bar-chart-3': BarChart3,
  code: Code,
  database: Database,
  server: Server,
  workflow: Workflow,
  'book-open': BookOpen,
  folder: Folder,
}

// Stable module-level component — resolves an icon by name from a static map.
// Uses createElement to avoid creating capitalized component variables during render.
export function CategoryIcon({ name, ...props }: { name: string | null | undefined } & Omit<LucideProps, 'name'>) {
  const Comp = (name && MAP[name]) || Folder
  return createElement(Comp, props)
}
