import type { ProjectCard, Category, Technology, Tag } from './types.ts'

export interface AdminCollections {
  projects: ProjectCard[]
  categories: Category[]
  technologies: Technology[]
  tags: Tag[]
}

function adjustCount(current: number | undefined, delta: number): number {
  return Math.max(0, (current ?? 0) + delta)
}

function sortByName<T extends { name: string }>(items: T[]): T[] {
  return [...items].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
}

/**
 * Inserts or updates a project card in local admin state and keeps
 * category/technology/tag counters and lists in sync without refetching.
 */
export function applyUpsertProject(state: AdminCollections, nextProject: ProjectCard): AdminCollections {
  const prevProject = state.projects.find((p) => p.id === nextProject.id)
  const projects = prevProject
    ? state.projects.map((p) => (p.id === nextProject.id ? nextProject : p))
    : [nextProject, ...state.projects]

  const categoryDeltas = new Map<string, number>()
  if (prevProject) categoryDeltas.set(prevProject.categoryId, (categoryDeltas.get(prevProject.categoryId) ?? 0) - 1)
  categoryDeltas.set(nextProject.categoryId, (categoryDeltas.get(nextProject.categoryId) ?? 0) + 1)

  const categories = state.categories.map((c) => {
    const delta = categoryDeltas.get(c.id)
    return delta ? { ...c, projectCount: adjustCount(c.projectCount, delta) } : c
  })

  const techDeltas = new Map<string, number>()
  if (prevProject) {
    for (const t of prevProject.technologies) techDeltas.set(t.id, (techDeltas.get(t.id) ?? 0) - 1)
  }
  for (const t of nextProject.technologies) techDeltas.set(t.id, (techDeltas.get(t.id) ?? 0) + 1)

  const techMap = new Map(state.technologies.map((t) => [t.id, t]))
  for (const t of nextProject.technologies) {
    if (!techMap.has(t.id)) {
      techMap.set(t.id, { ...t, projectCount: 0 })
    }
  }
  const technologies = sortByName(
    [...techMap.values()].map((t) => {
      const delta = techDeltas.get(t.id)
      return delta ? { ...t, projectCount: adjustCount(t.projectCount, delta) } : t
    }),
  )

  const tagDeltas = new Map<string, number>()
  if (prevProject) {
    for (const t of prevProject.tags) tagDeltas.set(t.id, (tagDeltas.get(t.id) ?? 0) - 1)
  }
  for (const t of nextProject.tags) tagDeltas.set(t.id, (tagDeltas.get(t.id) ?? 0) + 1)

  const tagMap = new Map(state.tags.map((t) => [t.id, t]))
  for (const t of nextProject.tags) {
    if (!tagMap.has(t.id)) {
      tagMap.set(t.id, { ...t, projectCount: 0 })
    }
  }
  const tags = sortByName(
    [...tagMap.values()].map((t) => {
      const delta = tagDeltas.get(t.id)
      return delta ? { ...t, projectCount: adjustCount(t.projectCount, delta) } : t
    }),
  )

  return { projects, categories, technologies, tags }
}

/**
 * Removes a project card from local admin state and decrements related counters.
 */
export function applyRemoveProject(state: AdminCollections, projectId: string): AdminCollections {
  const prevProject = state.projects.find((p) => p.id === projectId)
  if (!prevProject) return state

  const prevTechIds = new Set(prevProject.technologies.map((t) => t.id))
  const prevTagIds = new Set(prevProject.tags.map((t) => t.id))

  return {
    projects: state.projects.filter((p) => p.id !== projectId),
    categories: state.categories.map((c) =>
      c.id === prevProject.categoryId ? { ...c, projectCount: adjustCount(c.projectCount, -1) } : c,
    ),
    technologies: state.technologies.map((t) =>
      prevTechIds.has(t.id) ? { ...t, projectCount: adjustCount(t.projectCount, -1) } : t,
    ),
    tags: state.tags.map((t) =>
      prevTagIds.has(t.id) ? { ...t, projectCount: adjustCount(t.projectCount, -1) } : t,
    ),
  }
}
