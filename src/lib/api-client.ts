import type {
  ProjectCard,
  ProjectDetail,
  DashboardData,
  Category,
  Technology,
  Tag,
  ActivityView,
} from '@/lib/types'

async function apiFetch<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || `Erro ${res.status}`)
  }
  return data as T
}

export const api = {
  // Auth
  login: (username: string, password: string) =>
    apiFetch<{ ok: boolean; error?: string }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),
  logout: () => apiFetch<{ ok: boolean }>('/api/auth/logout', { method: 'POST' }),
  session: () => apiFetch<{ authenticated: boolean }>('/api/auth/session'),

  // Dashboard
  dashboard: () => apiFetch<DashboardData>('/api/dashboard'),

  // Projects
  projects: (params: Record<string, string> = {}, signal?: AbortSignal) => {
    const q = new URLSearchParams(params).toString()
    return apiFetch<{ projects: ProjectCard[] }>(`/api/projects${q ? `?${q}` : ''}`, { signal })
  },
  project: (id: string) => apiFetch<{ project: ProjectDetail }>(`/api/projects/${id}`),
  createProject: (data: Record<string, unknown>) =>
    apiFetch<{ project: ProjectCard }>('/api/projects', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  updateProject: (id: string, data: Record<string, unknown>) =>
    apiFetch<{ project: ProjectCard }>(`/api/projects/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  deleteProject: (id: string) =>
    apiFetch<{ ok: boolean }>(`/api/projects/${id}`, { method: 'DELETE' }),
  projectAction: (id: string, action: 'publish' | 'unpublish' | 'feature') => {
    const map = { publish: { isPublic: true }, unpublish: { isPublic: false }, feature: { isFeatured: true } }
    return apiFetch<{ project: ProjectCard }>(`/api/projects/${id}`, {
      method: 'PUT',
      body: JSON.stringify(map[action]),
    })
  },

  // Categories / Technologies / Tags
  categories: () => apiFetch<{ categories: Category[] }>('/api/categories'),
  createCategory: (data: { name: string; icon?: string; description?: string; order?: number }) =>
    apiFetch<{ category: Category }>('/api/categories', { method: 'POST', body: JSON.stringify(data) }),
  deleteCategory: (id: string) =>
    apiFetch<{ ok: boolean }>(`/api/categories/${id}`, { method: 'DELETE' }),
  technologies: () => apiFetch<{ technologies: Technology[] }>('/api/technologies'),
  createTechnology: (data: { name: string; color?: string }) =>
    apiFetch<{ technology: Technology }>('/api/technologies', { method: 'POST', body: JSON.stringify(data) }),
  tags: () => apiFetch<{ tags: Tag[] }>('/api/tags'),
  createTag: (data: { name: string }) =>
    apiFetch<{ tag: Tag }>('/api/tags', { method: 'POST', body: JSON.stringify(data) }),

  // Activities
  activities: (limit = 10) => apiFetch<{ activities: ActivityView[] }>(`/api/activities?limit=${limit}`),

  // Sub-resources
  endpoints: {
    list: (pid: string) => apiFetch<{ endpoints: unknown[] }>(`/api/projects/${pid}/endpoints`),
    create: (pid: string, data: Record<string, unknown>) =>
      apiFetch<{ endpoint: unknown }>(`/api/projects/${pid}/endpoints`, { method: 'POST', body: JSON.stringify(data) }),
    update: (pid: string, eid: string, data: Record<string, unknown>) =>
      apiFetch<{ endpoint: unknown }>(`/api/projects/${pid}/endpoints/${eid}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (pid: string, eid: string) =>
      apiFetch<{ ok: boolean }>(`/api/projects/${pid}/endpoints/${eid}`, { method: 'DELETE' }),
  },
  materials: {
    create: (pid: string, data: Record<string, unknown>) =>
      apiFetch<{ material: unknown }>(`/api/projects/${pid}/materials`, { method: 'POST', body: JSON.stringify(data) }),
    update: (pid: string, mid: string, data: Record<string, unknown>) =>
      apiFetch<{ material: unknown }>(`/api/projects/${pid}/materials/${mid}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (pid: string, mid: string) =>
      apiFetch<{ ok: boolean }>(`/api/projects/${pid}/materials/${mid}`, { method: 'DELETE' }),
  },
  excel: {
    create: (pid: string, data: Record<string, unknown>) =>
      apiFetch<{ file: unknown }>(`/api/projects/${pid}/excel`, { method: 'POST', body: JSON.stringify(data) }),
    update: (pid: string, fid: string, data: Record<string, unknown>) =>
      apiFetch<{ file: unknown }>(`/api/projects/${pid}/excel/${fid}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (pid: string, fid: string) =>
      apiFetch<{ ok: boolean }>(`/api/projects/${pid}/excel/${fid}`, { method: 'DELETE' }),
  },
  powerbi: {
    save: (pid: string, data: Record<string, unknown>) =>
      apiFetch<{ config: unknown }>(`/api/projects/${pid}/powerbi`, { method: 'POST', body: JSON.stringify(data) }),
    remove: (pid: string) => apiFetch<{ ok: boolean }>(`/api/projects/${pid}/powerbi`, { method: 'DELETE' }),
  },
  files: {
    create: (pid: string, data: Record<string, unknown>) =>
      apiFetch<{ file: unknown }>(`/api/projects/${pid}/files`, { method: 'POST', body: JSON.stringify(data) }),
    update: (pid: string, fid: string, data: Record<string, unknown>) =>
      apiFetch<{ file: unknown }>(`/api/projects/${pid}/files/${fid}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (pid: string, fid: string) =>
      apiFetch<{ ok: boolean }>(`/api/projects/${pid}/files/${fid}`, { method: 'DELETE' }),
  },

  // Upload (multipart)
  upload: async (file: File, projectId?: string, name?: string, description?: string) => {
    const form = new FormData()
    form.append('file', file)
    if (projectId) form.append('projectId', projectId)
    if (name) form.append('name', name)
    if (description) form.append('description', description)
    const res = await fetch('/api/upload', { method: 'POST', body: form })
    const data = await res.json()
    if (!res.ok) throw new Error((data as { error?: string }).error || 'Erro no upload')
    return data as { file: { name: string; fileName: string; workbook: unknown; rowCount: number; size: number } }
  },

  // API proxy (try-it-out)
  proxy: (payload: { baseUrl: string; method: string; path: string; headers?: Record<string, string>; query?: Record<string, string>; body?: string; timeoutMs?: number }) =>
    apiFetch<{
      status: number
      statusText: string
      timeMs: number
      headers: Record<string, string>
      body: unknown
      ok: boolean
      error?: string
    }>('/api/proxy', { method: 'POST', body: JSON.stringify(payload) }),
}
