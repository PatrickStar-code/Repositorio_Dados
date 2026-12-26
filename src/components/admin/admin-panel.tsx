'use client'

import { memo, useCallback, useState } from 'react'
import { api } from '@/lib/api-client'
import { useNav } from '@/store/nav'
import { useAppCache } from '@/store/app-cache'
import type { ProjectCard } from '@/lib/types'
import { ErrorState } from '@/components/shared/states'
import { AdminTableSkeleton } from '@/components/shared/skeletons'
import { StatusBadge } from '@/components/shared/badges'
import { formatDate } from '@/lib/constants'
import { CategoryIcon } from '@/components/shared/category-icon'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Plus,
  Pencil,
  Trash2,
  Star,
  Eye,
  EyeOff,
  Loader2,
  FolderKanban,
  Tags as TagsIcon,
  Boxes,
  Hash,
  LogOut,
  ExternalLink,
  Lock,
} from 'lucide-react'
import { ProjectForm } from './project-form'
import { AdminDataProvider, useAdminData } from './admin-data-context'
import { useToast } from '@/hooks/use-toast'

type PendingAction = 'featured' | 'public' | 'confidential' | 'delete'
type ToggleField = 'isFeatured' | 'isPublic' | 'isConfidential'

const ACTION_BY_FIELD: Record<ToggleField, Exclude<PendingAction, 'delete'>> = {
  isFeatured: 'featured',
  isPublic: 'public',
  isConfidential: 'confidential',
}

export function AdminPanel({ onLogout }: { onLogout: () => void }) {
  return (
    <AdminDataProvider>
      <AdminPanelContent onLogout={onLogout} />
    </AdminDataProvider>
  )
}

const ProjectTableRow = memo(function ProjectTableRow({
  project,
  pendingAction,
  onOpen,
  onEdit,
  onToggleConfidential,
  onToggleFeatured,
  onTogglePublic,
  onDelete,
}: {
  project: ProjectCard
  pendingAction?: PendingAction
  onOpen: (id: string) => void
  onEdit: (id: string) => void
  onToggleConfidential: (p: ProjectCard) => void
  onToggleFeatured: (p: ProjectCard) => void
  onTogglePublic: (p: ProjectCard) => void
  onDelete: (id: string, name: string) => void
}) {
  const busy = Boolean(pendingAction)

  return (
    <tr
      className={`border-b border-border/40 last:border-0 transition-opacity ${
        busy ? 'bg-muted/20 opacity-75' : 'hover:bg-muted/20'
      }`}
      aria-busy={busy}
    >
      <td className="px-4 py-2.5">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onOpen(project.id)}
            className="flex items-center gap-2 text-left"
          >
            <CategoryIcon name={project.category.icon} className="h-4 w-4 shrink-0 text-muted-foreground" />
            <span className="font-medium text-foreground hover:text-primary">{project.name}</span>
            {project.isFeatured && <Star className="h-3 w-3 fill-amber-400 text-amber-400" />}
            {project.isConfidential && <Lock className="h-3 w-3 text-rose-400" />}
            {!project.isPublic && <EyeOff className="h-3 w-3 text-amber-400" />}
          </button>
          {pendingAction && (
            <span className="inline-flex items-center gap-1 rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-medium text-primary">
              <Loader2 className="h-2.5 w-2.5 animate-spin" />
              {pendingAction === 'delete' ? 'Excluindo...' : 'Salvando...'}
            </span>
          )}
        </div>
      </td>
      <td className="px-4 py-2.5 text-xs text-muted-foreground">{project.category.name}</td>
      <td className="px-4 py-2.5"><StatusBadge status={project.status} /></td>
      <td className="px-4 py-2.5 text-xs text-muted-foreground">{formatDate(project.updatedAt)}</td>
      <td className="px-4 py-2.5">
        <div className="flex items-center justify-end gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            disabled={busy}
            onClick={() => onToggleConfidential(project)}
            title={project.isConfidential ? 'Remover confidencial' : 'Marcar confidencial'}
            aria-label={project.isConfidential ? 'Remover confidencial' : 'Marcar confidencial'}
          >
            {pendingAction === 'confidential' ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
            ) : (
              <Lock className={`h-3.5 w-3.5 ${project.isConfidential ? 'text-rose-400' : 'text-muted-foreground'}`} />
            )}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            disabled={busy}
            onClick={() => onToggleFeatured(project)}
            title={project.isFeatured ? 'Remover destaque' : 'Destacar'}
            aria-label={project.isFeatured ? 'Remover destaque' : 'Destacar'}
          >
            {pendingAction === 'featured' ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
            ) : (
              <Star className={`h-3.5 w-3.5 ${project.isFeatured ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground'}`} />
            )}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            disabled={busy}
            onClick={() => onTogglePublic(project)}
            title={project.isPublic ? 'Tornar privado' : 'Publicar'}
            aria-label={project.isPublic ? 'Tornar privado' : 'Publicar'}
          >
            {pendingAction === 'public' ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
            ) : project.isPublic ? (
              <Eye className="h-3.5 w-3.5 text-muted-foreground" />
            ) : (
              <EyeOff className="h-3.5 w-3.5 text-amber-400" />
            )}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            disabled={busy}
            onClick={() => onOpen(project.id)}
            title="Visualizar"
            aria-label="Visualizar"
          >
            <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            disabled={busy}
            onClick={() => onEdit(project.id)}
            title="Editar"
            aria-label="Editar"
          >
            <Pencil className="h-3.5 w-3.5 text-primary" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            disabled={busy}
            onClick={() => onDelete(project.id, project.name)}
            title="Excluir"
            aria-label="Excluir"
          >
            {pendingAction === 'delete' ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-destructive" />
            ) : (
              <Trash2 className="h-3.5 w-3.5 text-destructive" />
            )}
          </Button>
        </div>
      </td>
    </tr>
  )
})

function AdminPanelContent({ onLogout }: { onLogout: () => void }) {
  const go = useNav((s) => s.go)
  const invalidatePortfolio = useAppCache((s) => s.invalidatePortfolio)
  const { toast } = useToast()
  const [tab, setTab] = useState('projects')
  const [editing, setEditing] = useState<{ id: string | null; open: boolean }>({ id: null, open: false })
  const [pendingByProject, setPendingByProject] = useState<Record<string, PendingAction>>({})

  const {
    projects,
    categories,
    technologies,
    tags,
    loading,
    error,
    reload,
    upsertProject,
    removeProject,
    addCategory,
    removeCategory,
    addTechnology,
    addTag,
  } = useAdminData()

  const setProjectPending = useCallback((id: string, action?: PendingAction) => {
    setPendingByProject((prev) => {
      if (!action) {
        if (!(id in prev)) return prev
        const next = { ...prev }
        delete next[id]
        return next
      }
      return { ...prev, [id]: action }
    })
  }, [])

  const toggleProjectField = useCallback(
    async (
      p: ProjectCard,
      field: ToggleField,
      enabledTitle: string,
      disabledTitle: string,
    ) => {
      if (pendingByProject[p.id]) return
      const action = ACTION_BY_FIELD[field]
      const previous = p
      const nextValue = !p[field]
      const optimistic: ProjectCard = { ...p, [field]: nextValue }

      setProjectPending(p.id, action)
      // Optimistic UI: reflect toggle immediately on the affected row only
      upsertProject(optimistic)

      try {
        const r = await api.updateProject(p.id, { [field]: nextValue })
        upsertProject(r.project)
        invalidatePortfolio()
        toast({ title: nextValue ? enabledTitle : disabledTitle })
      } catch (e) {
        // Roll back to previous snapshot on failure
        upsertProject(previous)
        toast({
          title: 'Falha ao atualizar projeto',
          description: e instanceof Error ? e.message : 'Alteração revertida.',
          variant: 'destructive',
        })
      } finally {
        setProjectPending(p.id, undefined)
      }
    },
    [pendingByProject, setProjectPending, upsertProject, invalidatePortfolio, toast],
  )

  const onToggleFeatured = useCallback(
    (p: ProjectCard) => toggleProjectField(p, 'isFeatured', 'Marcado como destaque', 'Removido dos destaques'),
    [toggleProjectField],
  )

  const onTogglePublic = useCallback(
    (p: ProjectCard) => toggleProjectField(p, 'isPublic', 'Projeto publicado', 'Projeto tornado privado'),
    [toggleProjectField],
  )

  const onToggleConfidential = useCallback(
    (p: ProjectCard) => toggleProjectField(p, 'isConfidential', 'Marcado como confidencial', 'Removido de confidencial'),
    [toggleProjectField],
  )

  const onDelete = useCallback(
    async (id: string, name: string) => {
      if (pendingByProject[id]) return
      if (!window.confirm(`Excluir o projeto "${name}"? Esta ação não pode ser desfeita.`)) return
      setProjectPending(id, 'delete')
      try {
        await api.deleteProject(id)
        removeProject(id)
        invalidatePortfolio()
        toast({ title: 'Projeto excluído' })
      } catch (e) {
        toast({
          title: 'Erro ao excluir projeto',
          description: e instanceof Error ? e.message : undefined,
          variant: 'destructive',
        })
      } finally {
        setProjectPending(id, undefined)
      }
    },
    [pendingByProject, setProjectPending, removeProject, invalidatePortfolio, toast],
  )

  const onOpenProject = useCallback((id: string) => go({ name: 'project', id }), [go])
  const onEditProject = useCallback((id: string) => setEditing({ id, open: true }), [])

  const onLogoutClick = async () => {
    await api.logout()
    onLogout()
    go({ name: 'dashboard' })
  }

  if (loading) return <AdminTableSkeleton />
  if (error) return <ErrorState message={error} onRetry={reload} />

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 md:px-6 md:py-8">
      {/* Header */}
      <div className="admin-head mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-bold tracking-tight text-foreground md:text-2xl">
            Painel administrativo
          </h1>
          <p className="text-sm text-muted-foreground">Gerencie projetos, categorias, tecnologias e tags da plataforma.</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => setEditing({ id: null, open: true })} className="gap-2">
            <Plus className="h-4 w-4" /> Novo projeto
          </Button>
          <Button variant="outline" onClick={onLogoutClick} className="gap-2">
            <LogOut className="h-4 w-4" /> Sair
          </Button>
        </div>
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="utabs mb-4 flex h-auto w-full flex-wrap gap-1 bg-muted/30 p-1">
          <TabsTrigger value="projects" className="gap-1.5 text-xs">
            <FolderKanban className="h-3.5 w-3.5" /> Projetos ({projects.length})
          </TabsTrigger>
          <TabsTrigger value="categories" className="gap-1.5 text-xs">
            <Boxes className="h-3.5 w-3.5" /> Categorias ({categories.length})
          </TabsTrigger>
          <TabsTrigger value="techs" className="gap-1.5 text-xs">
            <TagsIcon className="h-3.5 w-3.5" /> Tecnologias ({technologies.length})
          </TabsTrigger>
          <TabsTrigger value="tags" className="gap-1.5 text-xs">
            <Hash className="h-3.5 w-3.5" /> Tags ({tags.length})
          </TabsTrigger>
        </TabsList>

        {/* Projects tab */}
        <TabsContent value="projects" className="mt-0">
          <Card className="overflow-hidden border-border/60 bg-card/40 glass-card">
            <div className="overflow-x-auto scrollbar-thin">
              <table className="w-full text-sm">
                <thead className="border-b border-border/60 bg-muted/30">
                  <tr className="text-left text-xs text-muted-foreground">
                    <th className="px-4 py-2.5 font-medium">Projeto</th>
                    <th className="px-4 py-2.5 font-medium">Categoria</th>
                    <th className="px-4 py-2.5 font-medium">Status</th>
                    <th className="px-4 py-2.5 font-medium">Atualizado</th>
                    <th className="px-4 py-2.5 text-right font-medium">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {projects.map((p) => (
                    <ProjectTableRow
                      key={p.id}
                      project={p}
                      pendingAction={pendingByProject[p.id]}
                      onOpen={onOpenProject}
                      onEdit={onEditProject}
                      onToggleConfidential={onToggleConfidential}
                      onToggleFeatured={onToggleFeatured}
                      onTogglePublic={onTogglePublic}
                      onDelete={onDelete}
                    />
                  ))}
                  {projects.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-sm text-muted-foreground">
                        Nenhum projeto cadastrado.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </TabsContent>

        {/* Categories tab */}
        <TabsContent value="categories" className="mt-0">
          <SimpleManager
            title="Categorias"
            items={categories.map((c) => ({ id: c.id, name: c.name, sub: `${c.projectCount ?? 0} projetos`, iconName: c.icon }))}
            onAdd={async (name) => {
              const r = await api.createCategory({ name })
              addCategory(r.category)
              invalidatePortfolio()
            }}
            onDelete={async (id) => {
              await api.deleteCategory(id)
              removeCategory(id)
              invalidatePortfolio()
            }}
          />
        </TabsContent>

        {/* Technologies tab */}
        <TabsContent value="techs" className="mt-0">
          <SimpleManager
            title="Tecnologias"
            items={technologies.map((t) => ({ id: t.id, name: t.name, sub: `${t.projectCount ?? 0} projetos`, color: t.color }))}
            onAdd={async (name) => {
              const r = await api.createTechnology({ name })
              addTechnology(r.technology)
              invalidatePortfolio()
            }}
          />
        </TabsContent>

        {/* Tags tab */}
        <TabsContent value="tags" className="mt-0">
          <SimpleManager
            title="Tags"
            items={tags.map((t) => ({ id: t.id, name: t.name, sub: `${t.projectCount ?? 0} projetos` }))}
            onAdd={async (name) => {
              const r = await api.createTag({ name })
              addTag(r.tag)
              invalidatePortfolio()
            }}
          />
        </TabsContent>
      </Tabs>

      {/* Project form modal */}
      {editing.open && (
        <ProjectForm
          projectId={editing.id}
          onClose={() => {
            // Sub-resources (planilhas, endpoints...) are saved independently inside the modal
            invalidatePortfolio()
            setEditing({ id: null, open: false })
          }}
          onSaved={(savedProject) => {
            upsertProject(savedProject)
            invalidatePortfolio()
            setEditing({ id: null, open: false })
          }}
        />
      )}
    </div>
  )
}

function SimpleManager({
  title,
  items,
  onAdd,
  onDelete,
}: {
  title: string
  items: { id: string; name: string; sub?: string; color?: string | null; iconName?: string | null }[]
  onAdd: (name: string) => Promise<void>
  onDelete?: (id: string) => Promise<void>
}) {
  const [name, setName] = useState('')
  const [adding, setAdding] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const { toast } = useToast()

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || adding) return
    setAdding(true)
    try {
      await onAdd(name.trim())
      setName('')
      toast({ title: `${title.slice(0, -1)} adicionada` })
    } catch (err) {
      toast({ title: 'Erro', description: err instanceof Error ? err.message : undefined, variant: 'destructive' })
    } finally {
      setAdding(false)
    }
  }

  const remove = async (id: string, n: string) => {
    if (deletingId) return
    if (!window.confirm(`Excluir "${n}"?`)) return
    setDeletingId(id)
    try {
      await onDelete?.(id)
      toast({ title: 'Removido' })
    } catch (err) {
      toast({ title: 'Erro', description: err instanceof Error ? err.message : undefined, variant: 'destructive' })
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="space-y-4">
      <Card className="border-border/60 bg-card/40 p-4 glass-card">
        <form onSubmit={submit} className="flex gap-2">
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder={`Nova ${title.slice(0, -1).toLowerCase()}...`} className="h-9" />
          <Button type="submit" disabled={adding} className="gap-2">
            {adding ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            Adicionar
          </Button>
        </form>
      </Card>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => {
          const deleting = deletingId === item.id
          return (
            <Card key={item.id} className="flex items-center justify-between border-border/60 bg-card/40 p-3 glass-card">
              <div className="flex min-w-0 items-center gap-2">
                {item.iconName ? (
                  <CategoryIcon name={item.iconName} className="h-4 w-4 shrink-0 text-muted-foreground" />
                ) : (
                  <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: item.color || 'var(--primary)' }} />
                )}
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-foreground">{item.name}</p>
                  {item.sub && <p className="text-[11px] text-muted-foreground">{item.sub}</p>}
                </div>
              </div>
              {onDelete && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  disabled={deleting}
                  className="h-7 w-7 shrink-0"
                  onClick={() => remove(item.id, item.name)}
                >
                  {deleting ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-destructive" />
                  ) : (
                    <Trash2 className="h-3.5 w-3.5 text-destructive" />
                  )}
                </Button>
              )}
            </Card>
          )
        })}
      </div>
    </div>
  )
}
