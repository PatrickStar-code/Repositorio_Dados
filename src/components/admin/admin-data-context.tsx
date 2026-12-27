'use client'

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { api } from '@/lib/api-client'
import type { ProjectCard, Category, Technology, Tag } from '@/lib/types'
import { applyRemoveProject, applyUpsertProject, type AdminCollections } from '@/lib/admin-state'

interface AdminDataContextValue extends AdminCollections {
  loading: boolean
  error: string | null
  reload: () => Promise<void>
  upsertProject: (project: ProjectCard) => void
  removeProject: (id: string) => void
  addCategory: (category: Category) => void
  removeCategory: (id: string) => void
  addTechnology: (technology: Technology) => void
  addTag: (tag: Tag) => void
}

const AdminDataContext = createContext<AdminDataContextValue | null>(null)

const EMPTY_STATE: AdminCollections = {
  projects: [],
  categories: [],
  technologies: [],
  tags: [],
}

export function AdminDataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AdminCollections>(EMPTY_STATE)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const reload = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [p, c, t, tg] = await Promise.all([
        api.projects(),
        api.categories(),
        api.technologies(),
        api.tags(),
      ])
      setData({
        projects: p.projects,
        categories: c.categories,
        technologies: t.technologies,
        tags: tg.tags,
      })
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erro ao carregar dados.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    reload()
  }, [reload])

  const upsertProject = useCallback((project: ProjectCard) => {
    setData((prev) => applyUpsertProject(prev, project))
  }, [])

  const removeProject = useCallback((id: string) => {
    setData((prev) => applyRemoveProject(prev, id))
  }, [])

  const addCategory = useCallback((category: Category) => {
    setData((prev) => ({
      ...prev,
      categories: [...prev.categories, { ...category, projectCount: category.projectCount ?? 0 }],
    }))
  }, [])

  const removeCategory = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      categories: prev.categories.filter((c) => c.id !== id),
    }))
  }, [])

  const addTechnology = useCallback((technology: Technology) => {
    setData((prev) => ({
      ...prev,
      technologies: [...prev.technologies, { ...technology, projectCount: technology.projectCount ?? 0 }].sort((a, b) =>
        a.name.localeCompare(b.name, 'pt-BR'),
      ),
    }))
  }, [])

  const addTag = useCallback((tag: Tag) => {
    setData((prev) => ({
      ...prev,
      tags: [...prev.tags, { ...tag, projectCount: tag.projectCount ?? 0 }].sort((a, b) =>
        a.name.localeCompare(b.name, 'pt-BR'),
      ),
    }))
  }, [])

  return (
    <AdminDataContext.Provider
      value={{
        ...data,
        loading,
        error,
        reload,
        upsertProject,
        removeProject,
        addCategory,
        removeCategory,
        addTechnology,
        addTag,
      }}
    >
      {children}
    </AdminDataContext.Provider>
  )
}

export function useAdminData(): AdminDataContextValue {
  const ctx = useContext(AdminDataContext)
  if (!ctx) {
    throw new Error('useAdminData deve ser usado dentro de <AdminDataProvider>.')
  }
  return ctx
}
