'use client'

import { useEffect, useState } from 'react'
import { api } from '@/lib/api-client'
import { useNav } from '@/store/nav'
import type { ProjectCard, Category, Technology, Tag } from '@/lib/types'
import { LoadingState, ErrorState } from '@/components/shared/states'
import { StatusBadge } from '@/components/shared/badges'
import { formatDate } from '@/lib/constants'
import { CategoryIcon } from '@/components/shared/category-icon'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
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
import { useToast } from '@/hooks/use-toast'

export function AdminPanel({ onLogout }: { onLogout: () => void }) {
  const { go } = useNav()
  const { toast } = useToast()
  const [tab, setTab] = useState('projects')

  const [projects, setProjects] = useState<ProjectCard[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [technologies, setTechnologies] = useState<Technology[]>([])
  const [tags, setTags] = useState<Tag[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [editing, setEditing] = useState<{ id: string | null; open: boolean }>({ id: null, open: false })

  const refresh = async () => {
    setLoading(true)
    setError(null)
    try {
      const [p, c, t, tg] = await Promise.all([
        api.projects(),
        api.categories(),
        api.technologies(),
        api.tags(),
      ])
      setProjects(p.projects)
      setCategories(c.categories)
      setTechnologies(t.technologies)
      setTags(tg.tags)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erro ao carregar dados.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    refresh()
  }, [])

  const onDelete = async (id: string, name: string) => {
    if (!window.confirm(`Excluir o projeto "${name}"? Esta ação não pode ser desfeita.`)) return
    try {
      await api.deleteProject(id)
      toast({ title: 'Projeto excluído' })
      refresh()
    } catch (e) {
      toast({ title: 'Erro ao excluir', description: e instanceof Error ? e.message : undefined, variant: 'destructive' })
    }
  }

  const onToggleFeatured = async (p: ProjectCard) => {
    try {
      await api.updateProject(p.id, { isFeatured: !p.isFeatured })
      toast({ title: !p.isFeatured ? 'Marcado como destaque' : 'Removido dos destaques' })
      refresh()
    } catch {
      toast({ title: 'Erro', variant: 'destructive' })
    }
  }

  const onTogglePublic = async (p: ProjectCard) => {
    try {
      await api.updateProject(p.id, { isPublic: !p.isPublic })
      toast({ title: !p.isPublic ? 'Projeto publicado' : 'Projeto tornado privado' })
      refresh()
    } catch {
      toast({ title: 'Erro', variant: 'destructive' })
    }
  }

  const onToggleConfidential = async (p: ProjectCard) => {
    try {
      await api.updateProject(p.id, { isConfidential: !p.isConfidential })
      toast({ title: !p.isConfidential ? 'Marcado como confidencial' : 'Removido de confidencial' })
      refresh()
    } catch {
      toast({ title: 'Erro', variant: 'destructive' })
    }
  }

  const onLogoutClick = async () => {
    await api.logout()
    onLogout()
    go({ name: 'dashboard' })
  }

  if (loading) return <LoadingState message="Carregando painel..." />
  if (error) return <ErrorState message={error} onRetry={refresh} />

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
                  {projects.map((p) => {
                    return (
                      <tr key={p.id} className="border-b border-border/40 last:border-0 hover:bg-muted/20">
                        <td className="px-4 py-2.5">
                          <button onClick={() => go({ name: 'project', id: p.id })} className="flex items-center gap-2 text-left">
                            <CategoryIcon name={p.category.icon} className="h-4 w-4 shrink-0 text-muted-foreground" />
                            <span className="font-medium text-foreground hover:text-primary">{p.name}</span>
                            {p.isFeatured && <Star className="h-3 w-3 fill-amber-400 text-amber-400" />}
                            {p.isConfidential && <Lock className="h-3 w-3 text-rose-400" />}
                          </button>
                        </td>
                        <td className="px-4 py-2.5 text-xs text-muted-foreground">{p.category.name}</td>
                        <td className="px-4 py-2.5"><StatusBadge status={p.status} /></td>
                        <td className="px-4 py-2.5 text-xs text-muted-foreground">{formatDate(p.updatedAt)}</td>
                        <td className="px-4 py-2.5">
                          <div className="flex items-center justify-end gap-1">
                            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => onToggleConfidential(p)} title={p.isConfidential ? 'Remover confidencial' : 'Marcar confidencial'}>
                              <Lock className={`h-3.5 w-3.5 ${p.isConfidential ? 'text-rose-400' : 'text-muted-foreground'}`} />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => onToggleFeatured(p)} title={p.isFeatured ? 'Remover destaque' : 'Destacar'}>
                              <Star className={`h-3.5 w-3.5 ${p.isFeatured ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground'}`} />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => onTogglePublic(p)} title={p.isPublic ? 'Tornar privado' : 'Publicar'}>
                              {p.isPublic ? <Eye className="h-3.5 w-3.5 text-muted-foreground" /> : <EyeOff className="h-3.5 w-3.5 text-amber-400" />}
                            </Button>
                            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => go({ name: 'project', id: p.id })} title="Visualizar">
                              <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setEditing({ id: p.id, open: true })} title="Editar">
                              <Pencil className="h-3.5 w-3.5 text-primary" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => onDelete(p.id, p.name)} title="Excluir">
                              <Trash2 className="h-3.5 w-3.5 text-destructive" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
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
              await fetch('/api/categories', { method: 'POST', body: JSON.stringify({ name }), headers: { 'Content-Type': 'application/json' } })
              refresh()
            }}
            onDelete={async (id) => {
              await fetch(`/api/categories/${id}`, { method: 'DELETE' })
              refresh()
            }}
          />
        </TabsContent>

        {/* Technologies tab */}
        <TabsContent value="techs" className="mt-0">
          <SimpleManager
            title="Tecnologias"
            items={technologies.map((t) => ({ id: t.id, name: t.name, sub: `${t.projectCount ?? 0} projetos`, color: t.color }))}
            onAdd={async (name) => {
              await fetch('/api/technologies', { method: 'POST', body: JSON.stringify({ name }), headers: { 'Content-Type': 'application/json' } })
              refresh()
            }}
          />
        </TabsContent>

        {/* Tags tab */}
        <TabsContent value="tags" className="mt-0">
          <SimpleManager
            title="Tags"
            items={tags.map((t) => ({ id: t.id, name: t.name, sub: `${t.projectCount ?? 0} projetos` }))}
            onAdd={async (name) => {
              await fetch('/api/tags', { method: 'POST', body: JSON.stringify({ name }), headers: { 'Content-Type': 'application/json' } })
              refresh()
            }}
          />
        </TabsContent>
      </Tabs>

      {/* Project form modal */}
      {editing.open && (
        <ProjectForm
          projectId={editing.id}
          categories={categories}
          technologies={technologies}
          onClose={() => setEditing({ id: null, open: false })}
          onSaved={() => {
            setEditing({ id: null, open: false })
            refresh()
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
  const { toast } = useToast()

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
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
    if (!window.confirm(`Excluir "${n}"?`)) return
    try {
      await onDelete?.(id)
      toast({ title: 'Removido' })
    } catch (err) {
      toast({ title: 'Erro', description: err instanceof Error ? err.message : undefined, variant: 'destructive' })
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
                <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0" onClick={() => remove(item.id, item.name)}>
                  <Trash2 className="h-3.5 w-3.5 text-destructive" />
                </Button>
              )}
            </Card>
          )
        })}
      </div>
    </div>
  )
}