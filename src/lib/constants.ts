import type { ProjectStatus, Complexity } from '@/lib/types'
import {
  Table,
  BarChart3,
  Code,
  Database,
  Server,
  Workflow,
  BookOpen,
  Folder,
  type LucideIcon,
} from 'lucide-react'

export const STATUS_META: Record<ProjectStatus, { label: string; color: string; dot: string }> = {
  completed: { label: 'Concluído', color: 'text-emerald-400', dot: 'bg-emerald-400' },
  in_progress: { label: 'Em andamento', color: 'text-sky-400', dot: 'bg-sky-400' },
  paused: { label: 'Pausado', color: 'text-amber-400', dot: 'bg-amber-400' },
  planned: { label: 'Planejado', color: 'text-violet-400', dot: 'bg-violet-400' },
}

export const COMPLEXITY_META: Record<Complexity, { label: string; level: number }> = {
  low: { label: 'Baixa', level: 1 },
  medium: { label: 'Média', level: 2 },
  high: { label: 'Alta', level: 3 },
  expert: { label: 'Especialista', level: 4 },
}

export const CATEGORY_ICONS: Record<string, LucideIcon> = {
  table: Table,
  'bar-chart-3': BarChart3,
  code: Code,
  database: Database,
  server: Server,
  workflow: Workflow,
  'book-open': BookOpen,
  folder: Folder,
}

export function categoryIcon(name: string | null | undefined): LucideIcon {
  return (name && CATEGORY_ICONS[name]) || Folder
}

export const METHOD_COLORS: Record<string, string> = {
  GET: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  POST: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  PUT: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  PATCH: 'bg-violet-500/15 text-violet-300 border-violet-500/30',
  DELETE: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
}

export function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })
  } catch {
    return iso
  }
}

export function relativeTime(iso: string): string {
  const d = new Date(iso).getTime()
  const diff = Date.now() - d
  const min = Math.floor(diff / 60000)
  if (min < 1) return 'agora'
  if (min < 60) return `há ${min} min`
  const hr = Math.floor(min / 60)
  if (hr < 24) return `há ${hr}h`
  const days = Math.floor(hr / 24)
  if (days < 30) return `há ${days}d`
  const months = Math.floor(days / 30)
  if (months < 12) return `há ${months} mês${months > 1 ? 'es' : ''}`
  return `há ${Math.floor(months / 12)} ano(s)`
}
