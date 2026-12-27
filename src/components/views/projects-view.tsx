'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNav } from '@/store/nav'
import { useAppCache } from '@/store/app-cache'
import { loadProjects, peekProjects } from '@/lib/client-cache'
import type { ProjectCard } from '@/lib/types'
import { ProjectCardItem } from '@/components/shared/project-card'
import { ProjectGridSkeleton } from '@/components/shared/skeletons'
import { ErrorState, EmptyState } from '@/components/shared/states'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Search, X, FolderKanban, SlidersHorizontal } from 'lucide-react'

const STATUS_OPTIONS = [
  { value: 'all', label: 'Todos os status' },
  { value: 'completed', label: 'Concluídos' },
  { value: 'in_progress', label: 'Em andamento' },
  { value: 'paused', label: 'Pausados' },
  { value: 'planned', label: 'Planejados' },
]

function Chip({ children, onRemove }: { children: React.ReactNode; onRemove: () => void }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-2.5 py-0.5 text-primary">
      {children}
      <button onClick={onRemove} className="rounded-full hover:bg-primary/20" aria-label="Remover filtro">
        <X className="h-3 w-3" />
      </button>
    </span>
  )
}

export function ProjectsView() {
  const view = useNav((s) => s.view)
  const go = useNav((s) => s.go)
  const categories = useAppCache((s) => s.categories)
  const technologies = useAppCache((s) => s.technologies)
  const loadCategories = useAppCache((s) => s.loadCategories)
  const loadTechnologies = useAppCache((s) => s.loadTechnologies)

  const currentView = view.name === 'projects' ? view : { name: 'projects' as const }

  // null = nothing to show yet (skeleton). Previous results stay visible (dimmed) while a new query loads.
  const [projects, setProjects] = useState<ProjectCard[] | null>(null)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const category = ('category' in currentView && currentView.category) || 'all'
  const technology = ('technology' in currentView && currentView.technology) || 'all'
  const status = ('status' in currentView && currentView.status) || 'all'
  const search = ('search' in currentView && currentView.search) || ''

  const [searchInput, setSearchInput] = useState(search)

  useEffect(() => {
    setSearchInput(search)
  }, [search])

  useEffect(() => {
    loadCategories().catch(() => {})
    loadTechnologies().catch(() => {})
  }, [loadCategories, loadTechnologies])

  // Debounce live search typing (300ms) while preserving Enter submit
  useEffect(() => {
    const trimmed = searchInput.trim()
    if (trimmed === search) return
    const timer = setTimeout(() => {
      go({
        name: 'projects',
        category: category !== 'all' ? category : undefined,
        technology: technology !== 'all' ? technology : undefined,
        status: status !== 'all' ? status : undefined,
        search: trimmed || undefined,
      })
    }, 300)
    return () => clearTimeout(timer)
  }, [searchInput, search, category, technology, status, go])

  useEffect(() => {
    let active = true
    const params = { category, technology, status, search }
    const cached = peekProjects(params)

    setError(null)
    if (cached) {
      // Instant: from cache, or filtered locally from the cached full list
      setProjects(cached.data)
      setPending(false)
      if (cached.fresh) return
    } else {
      setPending(true)
    }

    loadProjects(params)
      .then((data) => {
        if (!active) return
        setProjects(data)
        setPending(false)
      })
      .catch((e) => {
        if (!active) return
        setError(e instanceof Error ? e.message : 'Erro ao carregar projetos.')
        setPending(false)
      })
    return () => {
      active = false
    }
  }, [category, technology, status, search])

  const activeFilterCount =
    (category !== 'all' ? 1 : 0) + (technology !== 'all' ? 1 : 0) + (status !== 'all' ? 1 : 0) + (search ? 1 : 0)

  const clearFilters = useCallback(() => go({ name: 'projects' }), [go])

  const updateFilter = useCallback(
    (key: 'category' | 'technology' | 'status', value: string) => {
      go({
        name: 'projects',
        category: key === 'category' ? (value !== 'all' ? value : undefined) : category !== 'all' ? category : undefined,
        technology: key === 'technology' ? (value !== 'all' ? value : undefined) : technology !== 'all' ? technology : undefined,
        status: key === 'status' ? (value !== 'all' ? value : undefined) : status !== 'all' ? status : undefined,
        search: search || undefined,
      })
    },
    [go, category, technology, status, search],
  )

  const onSearchSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault()
      go({
        name: 'projects',
        category: category !== 'all' ? category : undefined,
        technology: technology !== 'all' ? technology : undefined,
        status: status !== 'all' ? status : undefined,
        search: searchInput.trim() || undefined,
      })
    },
    [go, category, technology, status, searchInput],
  )

  const activeCategory = useMemo(
    () => (category !== 'all' && category !== 'featured' ? categories.find((c) => c.slug === category) : undefined),
    [categories, category],
  )

  const headerTitle = category === 'featured' ? 'Destaques' : activeCategory?.name ?? 'Projetos'
  const headerDescription =
    category === 'featured'
      ? 'Projetos selecionados como destaque na plataforma.'
      : activeCategory?.description ??
        'Explore todos os projetos cadastrados, com filtros por categoria, tecnologia e status.'

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 md:px-6 md:py-8">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-1">
        <h1 className="text-xl font-bold tracking-tight text-foreground md:text-2xl">{headerTitle}</h1>
        <p className="text-sm text-muted-foreground">{headerDescription}</p>
      </div>

      {/* Filter bar */}
      <Card className="filterbar mb-6 border-border/60 bg-card/40 p-3 glass-card">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <form onSubmit={onSearchSubmit} className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Buscar por nome ou descrição..."
              className="h-9 pl-9"
            />
          </form>
          <div className="flex flex-wrap gap-2">
            <Select value={category} onValueChange={(v) => updateFilter('category', v)}>
              <SelectTrigger className="h-9 w-full gap-2 text-xs sm:w-44">
                <SlidersHorizontal className="h-3.5 w-3.5 text-muted-foreground" />
                <SelectValue placeholder="Categoria" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas as categorias</SelectItem>
                <SelectItem value="featured">Destaques</SelectItem>
                {categories.map((c) => (
                  <SelectItem key={c.id} value={c.slug}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={technology} onValueChange={(v) => updateFilter('technology', v)}>
              <SelectTrigger className="h-9 w-full gap-2 text-xs sm:w-40">
                <SelectValue placeholder="Tecnologia" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tecnologias</SelectItem>
                {technologies.map((t) => (
                  <SelectItem key={t.id} value={t.slug}>
                    {t.name} {t.projectCount ? `(${t.projectCount})` : ''}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={status} onValueChange={(v) => updateFilter('status', v)}>
              <SelectTrigger className="h-9 w-full gap-2 text-xs sm:w-36">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                {STATUS_OPTIONS.map((s) => (
                  <SelectItem key={s.value} value={s.value}>
                    {s.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {activeFilterCount > 0 && (
              <Button variant="ghost" size="sm" onClick={clearFilters} className="h-9 gap-1 text-muted-foreground">
                <X className="h-3.5 w-3.5" /> Limpar
              </Button>
            )}
          </div>
        </div>
      </Card>

      {/* Active filter chips */}
      {activeFilterCount > 0 && (
        <div className="chips mb-4 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-muted-foreground">Filtros ativos:</span>
          {category !== 'all' && (
            <Chip onRemove={() => updateFilter('category', 'all')}>
              {category === 'featured' ? 'Destaques' : activeCategory?.name ?? category}
            </Chip>
          )}
          {technology !== 'all' && (
            <Chip onRemove={() => updateFilter('technology', 'all')}>
              {technologies.find((t) => t.slug === technology)?.name ?? technology}
            </Chip>
          )}
          {status !== 'all' && (
            <Chip onRemove={() => updateFilter('status', 'all')}>
              {STATUS_OPTIONS.find((s) => s.value === status)?.label}
            </Chip>
          )}
          {search && <Chip onRemove={() => go({ name: 'projects', category, technology, status })}>&quot;{search}&quot;</Chip>}
        </div>
      )}

      {/* Results count */}
      {projects && !error && (
        <div className="count-note mb-4 flex items-center gap-2 text-xs text-muted-foreground" aria-live="polite">
          {pending ? (
            <span className="animate-pulse">Buscando...</span>
          ) : (
            <>
              {projects.length} projeto{projects.length !== 1 ? 's' : ''} encontrado{projects.length !== 1 ? 's' : ''}
            </>
          )}
        </div>
      )}

      {/* Content */}
      {error ? (
        <ErrorState message={error} />
      ) : projects === null ? (
        <ProjectGridSkeleton />
      ) : projects.length === 0 && !pending ? (
        <EmptyState
          title="Nenhum projeto encontrado"
          description="Ajuste os filtros ou tente outra busca."
          icon={<FolderKanban className="h-10 w-10" />}
        />
      ) : (
        <div
          className={`grid grid-cols-1 gap-4 transition-opacity duration-150 sm:grid-cols-2 lg:grid-cols-3 ${pending ? 'opacity-50' : 'opacity-100'}`}
          aria-busy={pending}
        >
          {projects.map((p) => (
            <ProjectCardItem key={p.id} project={p} />
          ))}
        </div>
      )}
    </div>
  )
}
