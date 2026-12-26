import type { ProjectCard } from '@/lib/types'

export interface ProjectFilterParams {
  category?: string
  technology?: string
  status?: string
  search?: string
}

/** Drops empty/"all" values so equivalent filters share the same cache key. */
export function normalizeProjectParams(params: ProjectFilterParams): Record<string, string> {
  const out: Record<string, string> = {}
  const entries: [keyof ProjectFilterParams, string | undefined][] = [
    ['category', params.category],
    ['technology', params.technology],
    ['status', params.status],
    ['search', params.search?.trim()],
  ]
  for (const [key, value] of entries) {
    if (value && value !== 'all') out[key] = value
  }
  return out
}

export function projectsKey(params: ProjectFilterParams): string {
  return JSON.stringify(normalizeProjectParams(params))
}

/** Server-side search covers description and relations; only filters without a search term are reproducible locally. */
export function canFilterLocally(params: ProjectFilterParams): boolean {
  return !normalizeProjectParams(params).search
}

export function applyLocalFilters(list: ProjectCard[], params: ProjectFilterParams): ProjectCard[] {
  const p = normalizeProjectParams(params)
  return list.filter((project) => {
    if (p.category === 'featured') {
      if (!project.isFeatured) return false
    } else if (p.category && project.category.slug !== p.category) {
      return false
    }
    if (p.status && project.status !== p.status) return false
    if (p.technology && !project.technologies.some((t) => t.slug === p.technology)) return false
    return true
  })
}
