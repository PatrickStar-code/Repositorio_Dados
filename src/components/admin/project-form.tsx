'use client'

import { useEffect, useState } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { api } from '@/lib/api-client'
import { PROJECT_FORM_DEFAULTS, projectFormSchema, type ProjectFormValues } from '@/lib/schemas'
import type { ProjectCard, ProjectDetail, ApiEndpointView, StudyMaterialView, ExcelFileView, ProjectFileView, PowerBiConfigView } from '@/lib/types'
import { useAdminData } from './admin-data-context'
import { useAppCache } from '@/store/app-cache'
import { FormSkeleton } from '@/components/shared/skeletons'
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { CodeBlock } from '@/components/shared/code-block'
import { useToast } from '@/hooks/use-toast'
import { cn } from '@/lib/utils'
import { METHOD_COLORS } from '@/lib/constants'
import {
  Loader2,
  Save,
  X,
  Plus,
  Trash2,
  Upload,
  Server,
  TableIcon,
  BarChart3,
  FileCode2,
  BookOpen,
  Pencil,
  Star,
  Github,
  ExternalLink,
} from 'lucide-react'

const STATUS_OPTS = [
  { value: 'in_progress', label: 'Em andamento' },
  { value: 'completed', label: 'Concluído' },
  { value: 'paused', label: 'Pausado' },
  { value: 'planned', label: 'Planejado' },
]
const COMPLEXITY_OPTS = [
  { value: 'low', label: 'Baixa' },
  { value: 'medium', label: 'Média' },
  { value: 'high', label: 'Alta' },
  { value: 'expert', label: 'Especialista' },
]

export function ProjectForm({
  projectId,
  onClose,
  onSaved,
}: {
  projectId: string | null
  onClose: () => void
  onSaved: (project: ProjectCard) => void
}) {
  const { categories, technologies, tags } = useAdminData()
  const { toast } = useToast()
  const [loading, setLoading] = useState(!!projectId)
  const [project, setProject] = useState<ProjectDetail | null>(null)
  const [techInput, setTechInput] = useState('')
  const [tagInput, setTagInput] = useState('')

  const {
    register,
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ProjectFormValues>({
    resolver: zodResolver(projectFormSchema),
    defaultValues: {
      ...PROJECT_FORM_DEFAULTS,
      categoryId: categories[0]?.id ?? '',
    },
  })

  const categoryId = useWatch({ control, name: 'categoryId' })
  const isConfidential = useWatch({ control, name: 'isConfidential' })
  const selectedTechs = useWatch({ control, name: 'technologies' })
  const selectedTags = useWatch({ control, name: 'tags' })

  // Sub-resources
  const [endpoints, setEndpoints] = useState<ApiEndpointView[]>([])
  const [materials, setMaterials] = useState<StudyMaterialView[]>([])
  const [excelFiles, setExcelFiles] = useState<ExcelFileView[]>([])
  const [powerbi, setPowerbi] = useState<PowerBiConfigView | null>(null)
  const [projFiles, setProjFiles] = useState<ProjectFileView[]>([])

  useEffect(() => {
    if (!projectId) {
      reset({
        ...PROJECT_FORM_DEFAULTS,
        categoryId: categories[0]?.id ?? '',
      })
      return
    }
    let active = true
    setLoading(true)
    api.project(projectId)
      .then((r) => {
        if (!active) return
        const p = r.project
        setProject(p)
        reset({
          name: p.name,
          summary: p.summary,
          description: p.description,
          categoryId: p.categoryId,
          status: p.status,
          complexity: p.complexity,
          isPublic: p.isPublic,
          isFeatured: p.isFeatured,
          isConfidential: p.isConfidential,
          githubUrl: p.githubUrl ?? '',
          demoUrl: p.demoUrl ?? '',
          externalUrl: p.externalUrl ?? '',
          coverImage: p.coverImage ?? '',
          problem: p.problem ?? '',
          objective: p.objective ?? '',
          methodology: p.methodology ?? '',
          results: p.results ?? '',
          technologies: p.technologies.map((t) => t.name),
          tags: p.tags.map((t) => t.name),
        })
        setEndpoints(p.apiEndpoints)
        setMaterials(p.studyMaterials)
        setExcelFiles(p.excelFiles)
        setPowerbi(p.powerbiConfig)
        setProjFiles(p.projectFiles)
      })
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [projectId, reset])

  const selectedCategory = categories.find((c) => c.id === categoryId)
  const catSlug = selectedCategory?.slug ?? ''

  const onSubmit = async (values: ProjectFormValues) => {
    try {
      const r = projectId
        ? await api.updateProject(projectId, values)
        : await api.createProject(values)
      toast({ title: projectId ? 'Projeto atualizado' : 'Projeto criado' })
      onSaved(r.project)
    } catch (e) {
      toast({ title: 'Erro ao salvar', description: e instanceof Error ? e.message : undefined, variant: 'destructive' })
    }
  }

  const addTech = () => {
    const v = techInput.trim()
    if (v && !selectedTechs.includes(v)) setValue('technologies', [...selectedTechs, v])
    setTechInput('')
  }
  const addTag = () => {
    const v = tagInput.trim()
    if (v && !selectedTags.includes(v)) setValue('tags', [...selectedTags, v])
    setTagInput('')
  }

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="flex max-h-[92vh] max-w-4xl flex-col gap-0 overflow-hidden border-border/60 p-0">
        <div className="flex shrink-0 items-center justify-between border-b border-border/60 bg-card/40 px-5 py-3">
          <div>
            <DialogTitle className="text-base font-semibold text-foreground">
              {projectId ? 'Editar projeto' : 'Novo projeto'}
            </DialogTitle>
            <DialogDescription className="text-xs">
              {projectId ? project?.name : 'Preencha os campos abaixo para criar um projeto.'}
            </DialogDescription>
          </div>
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        {loading ? (
          <div className="flex-1">
            <FormSkeleton />
          </div>
        ) : (
          <div className="min-h-0 flex-1 overflow-y-auto scrollbar-thin px-5 py-4">
            <form id="project-editor-form" onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
              {/* Basic */}
              <FormSection title="Informações básicas">
                <Field label="Nome" required error={errors.name?.message}>
                  <Input placeholder="Nome do projeto" {...register('name')} />
                </Field>
                <Field label="Resumo" required error={errors.summary?.message}>
                  <Input placeholder="Breve descrição (uma linha)" {...register('summary')} />
                </Field>
                <Field label="Descrição" required full error={errors.description?.message}>
                  <Textarea placeholder="Descrição detalhada do projeto" className="min-h-[80px]" {...register('description')} />
                </Field>
                <Field label="Categoria" required error={errors.categoryId?.message}>
                  <Controller
                    control={control}
                    name="categoryId"
                    render={({ field }) => (
                      <Select value={field.value} onValueChange={field.onChange} disabled={categories.length === 0}>
                        <SelectTrigger><SelectValue placeholder={categories.length === 0 ? 'Nenhuma categoria cadastrada' : 'Selecione...'} /></SelectTrigger>
                        <SelectContent>
                          {categories.map((c) => (
                            <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </Field>
                {categories.length === 0 && (
                  <p className="col-span-2 rounded-md border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-[11px] leading-relaxed text-amber-400">
                    Nenhuma categoria encontrada. Crie ao menos uma categoria (ou execute <code>prisma/seed.sql</code>) antes de criar um projeto.
                  </p>
                )}
                <Field label="Status">
                  <Controller
                    control={control}
                    name="status"
                    render={({ field }) => (
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {STATUS_OPTS.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </Field>
                <Field label="Complexidade">
                  <Controller
                    control={control}
                    name="complexity"
                    render={({ field }) => (
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {COMPLEXITY_OPTS.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </Field>
                <div className="col-span-2 flex flex-wrap gap-6 pt-1">
                  <Controller
                    control={control}
                    name="isPublic"
                    render={({ field }) => (
                      <label className="flex items-center gap-2 text-sm">
                        <Switch checked={field.value} onCheckedChange={field.onChange} />
                        <span className="text-muted-foreground">Público</span>
                      </label>
                    )}
                  />
                  <Controller
                    control={control}
                    name="isFeatured"
                    render={({ field }) => (
                      <label className="flex items-center gap-2 text-sm">
                        <Switch checked={field.value} onCheckedChange={field.onChange} />
                        <span className="text-muted-foreground">Destaque</span>
                      </label>
                    )}
                  />
                  <Controller
                    control={control}
                    name="isConfidential"
                    render={({ field }) => (
                      <label className="flex items-center gap-2 text-sm">
                        <Switch checked={field.value} onCheckedChange={field.onChange} />
                        <span className="text-muted-foreground">Confidencial</span>
                      </label>
                    )}
                  />
                </div>
                {isConfidential && (
                  <p className="col-span-2 rounded-md border border-rose-500/30 bg-rose-500/5 px-3 py-2 text-[11px] leading-relaxed text-rose-400 dark:text-rose-300">
                    Projetos confidenciais exibem um selo e um aviso explicando que a solução foi
                    desenvolvida em ambiente corporativo. Descreva a abordagem e os resultados de forma
                    anonimizada — evite incluir dados sensíveis, URLs reais de repositórios privados ou
                    informações que identifiquem o cliente/empresa.
                  </p>
                )}
              </FormSection>

              {/* Links */}
              <FormSection title="Links e mídia">
                <Field label="GitHub URL" error={errors.githubUrl?.message}>
                  <Input placeholder="https://github.com/..." {...register('githubUrl')} />
                </Field>
                <Field label="Demo URL" error={errors.demoUrl?.message}>
                  <Input placeholder="https://..." {...register('demoUrl')} />
                </Field>
                {catSlug === 'api' && (
                  <Field label="URL base da API (para testes)" error={errors.externalUrl?.message}>
                    <Input placeholder="https://api.exemplo.com" {...register('externalUrl')} />
                  </Field>
                )}
                <Field label="Imagem de capa (URL)" error={errors.coverImage?.message}>
                  <Input placeholder="https://.../cover.png" {...register('coverImage')} />
                </Field>
              </FormSection>

              {/* Narrative */}
              <FormSection title="Conteúdo narrativo">
                <Field label="Problema identificado" full>
                  <Textarea placeholder="Descreva o problema que o projeto resolve..." className="min-h-[60px]" {...register('problem')} />
                </Field>
                <Field label="Objetivo" full>
                  <Textarea placeholder="Qual o objetivo do projeto?" className="min-h-[60px]" {...register('objective')} />
                </Field>
                <Field label="Metodologia" full>
                  <Textarea placeholder="Como o projeto foi desenvolvido?" className="min-h-[60px]" {...register('methodology')} />
                </Field>
                <Field label="Resultados obtidos" full>
                  <Textarea placeholder="Quais os resultados e impactos?" className="min-h-[60px]" {...register('results')} />
                </Field>
              </FormSection>

              {/* Techs & Tags */}
              <FormSection title="Tecnologias e tags">
                <Field label="Tecnologias" full>
                  <div className="flex gap-2">
                    <Input value={techInput} onChange={(e) => setTechInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTech())} placeholder="Digite e Enter..." list="tech-list" />
                    <datalist id="tech-list">
                      {technologies.map((t) => <option key={t.id} value={t.name} />)}
                    </datalist>
                    <Button type="button" variant="outline" onClick={addTech} className="gap-1"><Plus className="h-3.5 w-3.5" /></Button>
                  </div>
                  <TagList items={selectedTechs} onRemove={(v) => setValue('technologies', selectedTechs.filter((x) => x !== v))} />
                </Field>
                <Field label="Tags" full>
                  <div className="flex gap-2">
                    <Input value={tagInput} onChange={(e) => setTagInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())} placeholder="Digite e Enter..." list="tag-list" />
                    <datalist id="tag-list">
                      {tags.map((t) => <option key={t.id} value={t.name} />)}
                    </datalist>
                    <Button type="button" variant="outline" onClick={addTag} className="gap-1"><Plus className="h-3.5 w-3.5" /></Button>
                  </div>
                  <TagList items={selectedTags} onRemove={(v) => setValue('tags', selectedTags.filter((x) => x !== v))} />
                </Field>
              </FormSection>

              {/* Category-specific — only when editing existing project */}
              {projectId && catSlug && (
                <FormSection title={`Conteúdo específico — ${selectedCategory?.name}`}>
                  <div className="col-span-2">
                    {catSlug === 'excel' && <ExcelEditor projectId={projectId} files={excelFiles} onChange={setExcelFiles} />}
                    {(catSlug === 'powerbi' || catSlug === 'power-bi') && <PowerBiEditor projectId={projectId} config={powerbi} onChange={setPowerbi} />}
                    {catSlug === 'api' && <EndpointEditor projectId={projectId} endpoints={endpoints} onChange={setEndpoints} />}
                    {catSlug === 'estudos' && <MaterialEditor projectId={projectId} materials={materials} onChange={setMaterials} />}
                    {(catSlug === 'python' || catSlug === 'sql' || catSlug === 'automacao' || catSlug === 'outros') && (
                      <FileEditor projectId={projectId} files={projFiles} onChange={setProjFiles} />
                    )}
                  </div>
                </FormSection>
              )}

              {!projectId && (
                <p className="rounded-md bg-muted/30 px-3 py-2 text-xs text-muted-foreground">
                  Salve o projeto primeiro para adicionar conteúdo específico da categoria (endpoints, planilhas, materiais, etc.).
                </p>
              )}
            </form>
          </div>
        )}

        <div className="flex shrink-0 items-center justify-end gap-2 border-t border-border/60 bg-card/95 px-5 py-3">
          <Button type="button" variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button type="submit" form="project-editor-form" disabled={isSubmitting || categories.length === 0} className="gap-2">
            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            {projectId ? 'Salvar alterações' : 'Criar projeto'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function FormSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-lg border border-border/60 bg-card/20 p-4">
      <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{title}</h3>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">{children}</div>
    </section>
  )
}

function Field({
  label,
  children,
  required,
  full,
  error,
}: {
  label: string
  children: React.ReactNode
  required?: boolean
  full?: boolean
  error?: string
}) {
  return (
    <div className={cn('min-w-0 space-y-1.5', full && 'sm:col-span-2')}>
      <Label className="text-xs font-medium text-muted-foreground">
        {label} {required && <span className="text-destructive">*</span>}
      </Label>
      {children}
      {error && <p className="text-[11px] text-destructive">{error}</p>}
    </div>
  )
}

function TagList({ items, onRemove }: { items: string[]; onRemove: (v: string) => void }) {
  if (items.length === 0) return null
  return (
    <div className="mt-2 flex flex-wrap gap-1.5">
      {items.map((t) => (
        <Badge key={t} variant="secondary" className="gap-1 text-xs">
          {t}
          <button onClick={() => onRemove(t)} className="rounded-full hover:bg-muted-foreground/20">
            <X className="h-3 w-3" />
          </button>
        </Badge>
      ))}
    </div>
  )
}

// ---------- Endpoint editor ----------
function EndpointEditor({ projectId, endpoints, onChange }: { projectId: string; endpoints: ApiEndpointView[]; onChange: (e: ApiEndpointView[]) => void }) {
  const { toast } = useToast()
  const [editing, setEditing] = useState<Partial<ApiEndpointView> | null>(null)

  const blank = (): Partial<ApiEndpointView> => ({ method: 'GET', path: '/', title: '', description: '', parameters: '[]', headers: '[]', bodyExample: '', responseExample: '' })

  const save = async () => {
    if (!editing) return
    if (!editing.method || !editing.path || !editing.title) {
      toast({ title: 'Método, path e título obrigatórios', variant: 'destructive' })
      return
    }
    try {
      if (editing.id) {
        await api.endpoints.update(projectId, editing.id, {
          method: editing.method,
          path: editing.path,
          title: editing.title,
          description: editing.description,
          parameters: editing.parameters,
          headers: editing.headers,
          bodyExample: editing.bodyExample,
          responseExample: editing.responseExample,
        })
      } else {
        await api.endpoints.create(projectId, {
          method: editing.method,
          path: editing.path,
          title: editing.title,
          description: editing.description,
          parameters: editing.parameters,
          headers: editing.headers,
          bodyExample: editing.bodyExample,
          responseExample: editing.responseExample,
        })
      }
      const r = await fetch(`/api/projects/${projectId}/endpoints`).then((x) => x.json())
      onChange(r.endpoints)
      setEditing(null)
      toast({ title: 'Endpoint salvo' })
    } catch (e) {
      toast({ title: 'Erro', description: e instanceof Error ? e.message : undefined, variant: 'destructive' })
    }
  }

  const remove = async (id: string) => {
    if (!window.confirm('Excluir endpoint?')) return
    await api.endpoints.delete(projectId, id)
    onChange(endpoints.filter((e) => e.id !== id))
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground">Endpoints documentados para testes interativos.</p>
        <Button size="sm" variant="outline" className="gap-1" onClick={() => setEditing(blank())}>
          <Plus className="h-3.5 w-3.5" /> Endpoint
        </Button>
      </div>
      <div className="space-y-2">
        {endpoints.map((ep) => (
          <div key={ep.id} className="flex items-center gap-2 rounded-md border border-border/60 bg-muted/20 p-2">
            <span className={cn('rounded px-1.5 py-0.5 font-mono text-[10px] font-bold', METHOD_COLORS[ep.method])}>{ep.method}</span>
            <code className="truncate text-xs text-foreground">{ep.path}</code>
            <span className="truncate text-xs text-muted-foreground">{ep.title}</span>
            <Button variant="ghost" size="icon" className="ml-auto h-7 w-7" onClick={() => setEditing(ep)}><Pencil className="h-3 w-3" /></Button>
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => remove(ep.id)}><Trash2 className="h-3 w-3 text-destructive" /></Button>
          </div>
        ))}
        {endpoints.length === 0 && <p className="text-xs text-muted-foreground">Nenhum endpoint cadastrado.</p>}
      </div>

      {editing && (
        <div className="space-y-3 rounded-lg border border-primary/30 bg-primary/5 p-3">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-[100px_1fr]">
            <Select value={editing.method} onValueChange={(v) => setEditing({ ...editing, method: v })}>
              <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                {['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}
              </SelectContent>
            </Select>
            <Input value={editing.path} onChange={(e) => setEditing({ ...editing, path: e.target.value })} placeholder="/api/resource/{id}" className="h-8 font-mono text-xs" />
          </div>
          <Input value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} placeholder="Título do endpoint" className="h-8 text-xs" />
          <Input value={editing.description ?? ''} onChange={(e) => setEditing({ ...editing, description: e.target.value })} placeholder="Descrição" className="h-8 text-xs" />
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <div>
              <Label className="text-[11px] text-muted-foreground">Parâmetros (JSON array)</Label>
              <Textarea value={editing.parameters ?? ''} onChange={(e) => setEditing({ ...editing, parameters: e.target.value })} className="min-h-[60px] font-mono text-[11px]" placeholder='[{"name":"id","type":"string","required":true,"in":"path"}]' />
            </div>
            <div>
              <Label className="text-[11px] text-muted-foreground">Headers (JSON array)</Label>
              <Textarea value={editing.headers ?? ''} onChange={(e) => setEditing({ ...editing, headers: e.target.value })} className="min-h-[60px] font-mono text-[11px]" placeholder='[{"name":"Authorization","value":"Bearer {token}","required":true}]' />
            </div>
          </div>
          <div>
            <Label className="text-[11px] text-muted-foreground">Exemplo de corpo (JSON)</Label>
            <Textarea value={editing.bodyExample ?? ''} onChange={(e) => setEditing({ ...editing, bodyExample: e.target.value })} className="min-h-[60px] font-mono text-[11px]" placeholder='{"name":"exemplo"}' />
          </div>
          <div>
            <Label className="text-[11px] text-muted-foreground">Exemplo de resposta (JSON)</Label>
            <Textarea value={editing.responseExample ?? ''} onChange={(e) => setEditing({ ...editing, responseExample: e.target.value })} className="min-h-[60px] font-mono text-[11px]" placeholder='{"id":"1","name":"exemplo"}' />
          </div>
          <div className="flex justify-end gap-2">
            <Button size="sm" variant="ghost" onClick={() => setEditing(null)}>Cancelar</Button>
            <Button size="sm" onClick={save} className="gap-1"><Save className="h-3.5 w-3.5" /> Salvar endpoint</Button>
          </div>
        </div>
      )}
    </div>
  )
}

// ---------- Material editor ----------
function MaterialEditor({ projectId, materials, onChange }: { projectId: string; materials: StudyMaterialView[]; onChange: (m: StudyMaterialView[]) => void }) {
  const { toast } = useToast()
  const [editing, setEditing] = useState<Partial<StudyMaterialView> | null>(null)

  const blank = (): Partial<StudyMaterialView> => ({ title: '', type: 'note', content: '', url: '', status: 'completed' })

  const save = async () => {
    if (!editing || !editing.title || !editing.type) {
      toast({ title: 'Título e tipo obrigatórios', variant: 'destructive' })
      return
    }
    try {
      if (editing.id) {
        await api.materials.update(projectId, editing.id, { title: editing.title, type: editing.type, content: editing.content, url: editing.url, status: editing.status })
      } else {
        await api.materials.create(projectId, { title: editing.title, type: editing.type, content: editing.content, url: editing.url, status: editing.status })
      }
      const r = await fetch(`/api/projects/${projectId}`).then((x) => x.json())
      onChange(r.project.studyMaterials)
      setEditing(null)
      toast({ title: 'Material salvo' })
    } catch (e) {
      toast({ title: 'Erro', description: e instanceof Error ? e.message : undefined, variant: 'destructive' })
    }
  }

  const remove = async (id: string) => {
    if (!window.confirm('Excluir material?')) return
    await api.materials.delete(projectId, id)
    onChange(materials.filter((m) => m.id !== id))
  }

  const typeLabels: Record<string, string> = { note: 'Anotação', exercise: 'Exercício', reference: 'Referência', file: 'Arquivo' }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground">Materiais, anotações, exercícios e referências.</p>
        <Button size="sm" variant="outline" className="gap-1" onClick={() => setEditing(blank())}>
          <Plus className="h-3.5 w-3.5" /> Material
        </Button>
      </div>
      <div className="space-y-2">
        {materials.map((m) => (
          <div key={m.id} className="flex items-center gap-2 rounded-md border border-border/60 bg-muted/20 p-2">
            <Badge variant="outline" className="text-[10px]">{typeLabels[m.type]}</Badge>
            <span className="truncate text-xs text-foreground">{m.title}</span>
            <span className="ml-auto text-[10px] text-muted-foreground">{m.status}</span>
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setEditing(m)}><Pencil className="h-3 w-3" /></Button>
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => remove(m.id)}><Trash2 className="h-3 w-3 text-destructive" /></Button>
          </div>
        ))}
        {materials.length === 0 && <p className="text-xs text-muted-foreground">Nenhum material cadastrado.</p>}
      </div>

      {editing && (
        <div className="space-y-2 rounded-lg border border-primary/30 bg-primary/5 p-3">
          <Input value={editing.title ?? ''} onChange={(e) => setEditing({ ...editing, title: e.target.value })} placeholder="Título" className="h-8 text-xs" />
          <div className="grid grid-cols-2 gap-2">
            <Select value={editing.type} onValueChange={(v) => setEditing({ ...editing, type: v as StudyMaterialView['type'] })}>
              <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                {Object.entries(typeLabels).map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={editing.status} onValueChange={(v) => setEditing({ ...editing, status: v })}>
              <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="completed">Concluído</SelectItem>
                <SelectItem value="in_progress">Em andamento</SelectItem>
                <SelectItem value="planned">Planejado</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Textarea value={editing.content ?? ''} onChange={(e) => setEditing({ ...editing, content: e.target.value })} placeholder="Conteúdo / código / anotação" className="min-h-[70px] text-xs" />
          <Input value={editing.url ?? ''} onChange={(e) => setEditing({ ...editing, url: e.target.value })} placeholder="URL (para referências)" className="h-8 text-xs" />
          <div className="flex justify-end gap-2">
            <Button size="sm" variant="ghost" onClick={() => setEditing(null)}>Cancelar</Button>
            <Button size="sm" onClick={save} className="gap-1"><Save className="h-3.5 w-3.5" /> Salvar</Button>
          </div>
        </div>
      )}
    </div>
  )
}

// ---------- Excel editor ----------
function ExcelEditor({ projectId, files, onChange }: { projectId: string; files: ExcelFileView[]; onChange: (f: ExcelFileView[]) => void }) {
  const { toast } = useToast()
  const invalidatePortfolio = useAppCache((s) => s.invalidatePortfolio)
  const [uploading, setUploading] = useState(false)
  const [addingExternal, setAddingExternal] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const onUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const res = await api.upload(file, projectId, file.name.replace(/\.[^.]+$/, ''))
      const created = await api.excel.create(projectId, { name: res.file.name, fileName: res.file.fileName, sheet: res.file.workbook, rowCount: res.file.rowCount })
      onChange([created.file as ExcelFileView, ...files])
      invalidatePortfolio()
      toast({ title: 'Planilha adicionada', description: `${res.file.rowCount} linhas importadas.` })
    } catch (err) {
      toast({ title: 'Erro no upload', description: err instanceof Error ? err.message : undefined, variant: 'destructive' })
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  const addExternal = async () => {
    const url = window.prompt('URL da planilha externa:')
    if (!url) return
    const name = window.prompt('Nome:') || 'Planilha externa'
    setAddingExternal(true)
    try {
      const created = await api.excel.create(projectId, { name, externalUrl: url })
      onChange([created.file as ExcelFileView, ...files])
      invalidatePortfolio()
      toast({ title: 'Planilha externa adicionada' })
    } catch (err) {
      toast({ title: 'Erro ao adicionar planilha', description: err instanceof Error ? err.message : undefined, variant: 'destructive' })
    } finally {
      setAddingExternal(false)
    }
  }

  const remove = async (id: string, name: string) => {
    if (deletingId) return
    if (!window.confirm(`Excluir a planilha "${name}"?`)) return
    setDeletingId(id)
    try {
      await api.excel.delete(projectId, id)
      onChange(files.filter((f) => f.id !== id))
      invalidatePortfolio()
      toast({ title: 'Planilha removida', description: `"${name}" foi excluída com sucesso.` })
    } catch (err) {
      toast({ title: 'Erro ao remover planilha', description: err instanceof Error ? err.message : 'Tente novamente.', variant: 'destructive' })
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <label>
          <input type="file" accept=".xlsx,.xls,.csv,.tsv" onChange={onUpload} className="hidden" disabled={uploading} />
          <Button size="sm" variant="outline" className="gap-1 cursor-pointer" disabled={uploading} asChild>
            <span>{uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />} Enviar XLSX/CSV</span>
          </Button>
        </label>
        <Button size="sm" variant="ghost" className="gap-1" onClick={addExternal} disabled={addingExternal}>
          {addingExternal ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />} Link externo
        </Button>
      </div>
      <div className="space-y-2">
        {files.map((f) => {
          const isDeleting = deletingId === f.id
          return (
            <div
              key={f.id}
              className={`flex items-center gap-2 rounded-md border border-border/60 bg-muted/20 p-2 transition-opacity ${isDeleting ? 'opacity-60' : ''}`}
              aria-busy={isDeleting}
            >
              <TableIcon className="h-3.5 w-3.5 shrink-0 text-primary" />
              <span className="truncate text-xs text-foreground">{f.name}</span>
              <span className="ml-auto shrink-0 text-[10px] text-muted-foreground">
                {isDeleting ? 'Removendo...' : `${f.rowCount} linhas`}
              </span>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-7 w-7 shrink-0"
                disabled={Boolean(deletingId)}
                onClick={() => remove(f.id, f.name)}
                aria-label={`Excluir planilha ${f.name}`}
              >
                {isDeleting ? <Loader2 className="h-3 w-3 animate-spin text-destructive" /> : <Trash2 className="h-3 w-3 text-destructive" />}
              </Button>
            </div>
          )
        })}
        {files.length === 0 && <p className="text-xs text-muted-foreground">Nenhuma planilha cadastrada.</p>}
      </div>
    </div>
  )
}

// ---------- Power BI editor ----------
function PowerBiEditor({ projectId, config, onChange }: { projectId: string; config: PowerBiConfigView | null; onChange: (c: PowerBiConfigView | null) => void }) {
  const { toast } = useToast()
  const [embedUrl, setEmbedUrl] = useState(config?.embedUrl ?? '')
  const [accessType, setAccessType] = useState(config?.accessType ?? 'public')
  const [description, setDescription] = useState(config?.description ?? '')
  const [kpis, setKpis] = useState(config?.kpis ?? '')
  const [saving, setSaving] = useState(false)

  const save = async () => {
    if (!embedUrl) {
      toast({ title: 'URL de incorporação obrigatória', variant: 'destructive' })
      return
    }
    setSaving(true)
    try {
      await api.powerbi.save(projectId, { embedUrl, accessType, description, kpis })
      const r = await fetch(`/api/projects/${projectId}`).then((x) => x.json())
      onChange(r.project.powerbiConfig)
      toast({ title: 'Configuração salva' })
    } catch (e) {
      toast({ title: 'Erro', description: e instanceof Error ? e.message : undefined, variant: 'destructive' })
    } finally {
      setSaving(false)
    }
  }

  const remove = async () => {
    if (!window.confirm('Remover configuração do Power BI?')) return
    await api.powerbi.remove(projectId)
    onChange(null)
    setEmbedUrl('')
    toast({ title: 'Removido' })
  }

  return (
    <div className="space-y-3">
      <div className="space-y-2 rounded-lg border border-border/60 bg-muted/20 p-3">
        <Field label="URL de incorporação (embed URL)" full>
          <Input value={embedUrl} onChange={(e) => setEmbedUrl(e.target.value)} placeholder="https://app.powerbi.com/view?r=..." className="h-8 text-xs" />
        </Field>
        <div className="grid grid-cols-2 gap-2">
          <Field label="Tipo de acesso">
            <Select value={accessType} onValueChange={(v) => setAccessType(v as 'public' | 'authenticated')}>
              <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="public">Público (dados anonimizados)</SelectItem>
                <SelectItem value="authenticated">Autenticado (dados privados)</SelectItem>
              </SelectContent>
            </Select>
          </Field>
        </div>
        <Field label="Descrição / contexto" full>
          <Textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Contexto da análise" className="min-h-[50px] text-xs" />
        </Field>
        <Field label="KPIs (JSON array)" full>
          <Textarea value={kpis} onChange={(e) => setKpis(e.target.value)} placeholder='[{"label":"Faturação","value":"R$ 1M","description":"Total"}]' className="min-h-[60px] font-mono text-[11px]" />
        </Field>
        <div className="flex justify-end gap-2">
          {config && <Button size="sm" variant="ghost" onClick={remove} className="gap-1 text-destructive"><Trash2 className="h-3.5 w-3.5" /> Remover</Button>}
          <Button size="sm" onClick={save} disabled={saving} className="gap-1">{saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />} Salvar</Button>
        </div>
      </div>
    </div>
  )
}

// ---------- File editor ----------
function FileEditor({ projectId, files, onChange }: { projectId: string; files: ProjectFileView[]; onChange: (f: ProjectFileView[]) => void }) {
  const { toast } = useToast()
  const [editing, setEditing] = useState<Partial<ProjectFileView> | null>(null)

  const blank = (): Partial<ProjectFileView> => ({ name: '', fileName: '', fileType: 'script', description: '', downloadUrl: '' })

  const save = async () => {
    if (!editing || !editing.name || !editing.fileType) {
      toast({ title: 'Nome e tipo obrigatórios', variant: 'destructive' })
      return
    }
    try {
      if (editing.id) {
        await api.files.update(projectId, editing.id, { name: editing.name, fileName: editing.fileName, fileType: editing.fileType, description: editing.description, downloadUrl: editing.downloadUrl })
      } else {
        await api.files.create(projectId, { name: editing.name, fileName: editing.fileName, fileType: editing.fileType, description: editing.description, downloadUrl: editing.downloadUrl })
      }
      const r = await fetch(`/api/projects/${projectId}`).then((x) => x.json())
      onChange(r.project.projectFiles)
      setEditing(null)
      toast({ title: 'Arquivo salvo' })
    } catch (e) {
      toast({ title: 'Erro', description: e instanceof Error ? e.message : undefined, variant: 'destructive' })
    }
  }

  const remove = async (id: string) => {
    if (!window.confirm('Excluir arquivo?')) return
    await api.files.delete(projectId, id)
    onChange(files.filter((f) => f.id !== id))
  }

  const typeLabels: Record<string, string> = { notebook: 'Notebook', script: 'Script', data: 'Dados', document: 'Documento', image: 'Imagem' }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground">Arquivos, scripts e notebooks para download.</p>
        <Button size="sm" variant="outline" className="gap-1" onClick={() => setEditing(blank())}><Plus className="h-3.5 w-3.5" /> Arquivo</Button>
      </div>
      <div className="space-y-2">
        {files.map((f) => (
          <div key={f.id} className="flex items-center gap-2 rounded-md border border-border/60 bg-muted/20 p-2">
            <FileCode2 className="h-3.5 w-3.5 text-primary" />
            <span className="truncate text-xs text-foreground">{f.name}</span>
            <Badge variant="outline" className="ml-auto text-[10px]">{typeLabels[f.fileType] ?? f.fileType}</Badge>
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setEditing(f)}><Pencil className="h-3 w-3" /></Button>
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => remove(f.id)}><Trash2 className="h-3 w-3 text-destructive" /></Button>
          </div>
        ))}
        {files.length === 0 && <p className="text-xs text-muted-foreground">Nenhum arquivo cadastrado.</p>}
      </div>

      {editing && (
        <div className="space-y-2 rounded-lg border border-primary/30 bg-primary/5 p-3">
          <Input value={editing.name ?? ''} onChange={(e) => setEditing({ ...editing, name: e.target.value })} placeholder="Nome" className="h-8 text-xs" />
          <div className="grid grid-cols-2 gap-2">
            <Input value={editing.fileName ?? ''} onChange={(e) => setEditing({ ...editing, fileName: e.target.value })} placeholder="arquivo.py" className="h-8 text-xs" />
            <Select value={editing.fileType} onValueChange={(v) => setEditing({ ...editing, fileType: v })}>
              <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                {Object.entries(typeLabels).map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <Textarea value={editing.description ?? ''} onChange={(e) => setEditing({ ...editing, description: e.target.value })} placeholder="Descrição" className="min-h-[50px] text-xs" />
          <Input value={editing.downloadUrl ?? ''} onChange={(e) => setEditing({ ...editing, downloadUrl: e.target.value })} placeholder="URL de download (ou rota /api/files/...)" className="h-8 text-xs" />
          <div className="flex justify-end gap-2">
            <Button size="sm" variant="ghost" onClick={() => setEditing(null)}>Cancelar</Button>
            <Button size="sm" onClick={save} className="gap-1"><Save className="h-3.5 w-3.5" /> Salvar</Button>
          </div>
        </div>
      )}
    </div>
  )
}
