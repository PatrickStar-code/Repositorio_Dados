import { api } from '@/lib/api-client'
import type { ProjectCard, ProjectDetail } from '@/lib/types'
import {
  applyLocalFilters,
  canFilterLocally,
  normalizeProjectParams,
  projectsKey,
  type ProjectFilterParams,
} from '@/lib/project-filters'

// Stale-while-revalidate cache for project lists and details (browser memory only).
const LIST_TTL_MS = 30_000
const DETAIL_TTL_MS = 15_000
const MAX_ENTRIES = 60

type Entry<T> = { data: T; at: number }

const lists = new Map<string, Entry<ProjectCard[]>>()
const listFlights = new Map<string, Promise<ProjectCard[]>>()
const details = new Map<string, Entry<ProjectDetail>>()
const detailFlights = new Map<string, Promise<ProjectDetail>>()

function remember<T>(map: Map<string, Entry<T>>, key: string, data: T) {
  map.delete(key)
  map.set(key, { data, at: Date.now() })
  if (map.size > MAX_ENTRIES) {
    const oldest = map.keys().next().value
    if (oldest !== undefined) map.delete(oldest)
  }
}

export interface PeekResult<T> {
  data: T
  /** true when no network revalidation is needed */
  fresh: boolean
  /** "local" = derived from the cached unfiltered list (instant preview) */
  source: 'cache' | 'local'
}

export function peekProjects(params: ProjectFilterParams): PeekResult<ProjectCard[]> | null {
  const hit = lists.get(projectsKey(params))
  if (hit) return { data: hit.data, fresh: Date.now() - hit.at < LIST_TTL_MS, source: 'cache' }
  if (canFilterLocally(params)) {
    const base = lists.get(projectsKey({}))
    if (base) return { data: applyLocalFilters(base.data, params), fresh: false, source: 'local' }
  }
  return null
}

export function loadProjects(params: ProjectFilterParams): Promise<ProjectCard[]> {
  const key = projectsKey(params)
  const inFlight = listFlights.get(key)
  if (inFlight) return inFlight
  const request = api
    .projects(normalizeProjectParams(params))
    .then((r) => {
      remember(lists, key, r.projects)
      return r.projects
    })
    .finally(() => {
      listFlights.delete(key)
    })
  listFlights.set(key, request)
  return request
}

export function peekProject(id: string): PeekResult<ProjectDetail> | null {
  const hit = details.get(id)
  if (!hit) return null
  return { data: hit.data, fresh: Date.now() - hit.at < DETAIL_TTL_MS, source: 'cache' }
}

export function loadProject(id: string, force = false): Promise<ProjectDetail> {
  const hit = details.get(id)
  if (!force && hit && Date.now() - hit.at < DETAIL_TTL_MS) return Promise.resolve(hit.data)
  const inFlight = detailFlights.get(id)
  if (inFlight) return inFlight
  const request = api
    .project(id)
    .then((r) => {
      remember(details, id, r.project)
      return r.project
    })
    .finally(() => {
      detailFlights.delete(id)
    })
  detailFlights.set(id, request)
  return request
}

/** Warms the detail cache (hover/focus on a card) so navigation feels instant. */
export function prefetchProject(id: string) {
  if (peekProject(id)?.fresh) return
  loadProject(id).catch(() => {})
}

export function clearClientCache() {
  lists.clear()
  details.clear()
}
