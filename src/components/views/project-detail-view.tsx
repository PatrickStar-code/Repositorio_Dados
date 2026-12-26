'use client'

import { useCallback, useEffect, useState } from 'react'
import { loadProject, peekProject } from '@/lib/client-cache'
import { useNav } from '@/store/nav'
import { useAppCache } from '@/store/app-cache'
import type { ProjectDetail } from '@/lib/types'
import { ErrorState } from '@/components/shared/states'
import { ProjectDetailSkeleton } from '@/components/shared/skeletons'
import { StatusBadge, ComplexityBadge, TechBadge, ConfidentialBadge } from '@/components/shared/badges'
import { CategoryIcon } from '@/components/shared/category-icon'
import { formatDate, relativeTime } from '@/lib/constants'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  ArrowLeft,
  Github,
  ExternalLink,
  Star,
  Target,
  AlertTriangle,
  Lightbulb,
  FlaskConical,
  Trophy,
  FileText,
  History,
  Lock,
} from 'lucide-react'
import { ExcelRenderer } from './renderers/excel-renderer'
import { PowerBiRenderer } from './renderers/powerbi-renderer'
import { ApiRenderer } from './renderers/api-renderer'
import { CodeRenderer } from './renderers/code-renderer'
import { StudiesRenderer } from './renderers/studies-renderer'

const CATEGORY_TAB_LABEL: Record<string, string> = {
  excel: 'Planilhas',
  powerbi: 'Dashboard',
  'power-bi': 'Dashboard',
  api: 'Endpoints',
  python: 'Códigos & Notebooks',
  sql: 'Scripts & Consultas',
  automacao: 'Arquivos',
  estudos: 'Materiais',
  outros: 'Arquivos',
}

function rendererFor(slug: string, project: ProjectDetail, canEdit: boolean, onMutated: () => void) {
  switch (slug) {
    case 'excel':
      return <ExcelRenderer project={project} canEdit={canEdit} onMutated={onMutated} />
    case 'powerbi':
    case 'power-bi':
      return <PowerBiRenderer project={project} canEdit={canEdit} onMutated={onMutated} />
    case 'api':
      return <ApiRenderer project={project} canEdit={canEdit} />
    case 'python':
    case 'sql':
      return <CodeRenderer project={project} canEdit={canEdit} />
    case 'estudos':
      return <StudiesRenderer project={project} canEdit={canEdit} />
    default:
      return <CodeRenderer project={project} canEdit={canEdit} />
  }
}

export function ProjectDetailView({ projectId }: { projectId: string }) {
  const go = useNav((s) => s.go)
  const authenticated = useAppCache((s) => s.authenticated)
  const loadSession = useAppCache((s) => s.loadSession)
  const [project, setProject] = useState<ProjectDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    // Stale-while-revalidate: show the cached project instantly (prefetched on card hover), refresh in background
    const cached = peekProject(projectId)
    setProject(cached ? cached.data : null)
    setLoading(!cached)
    setError(null)
    Promise.all([loadProject(projectId), loadSession()])
      .then(([data]) => {
        if (!active) return
        setProject(data)
      })
      .catch((e) => active && setError(e instanceof Error ? e.message : 'Erro ao carregar projeto.'))
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [projectId, loadSession])

  const refreshProject = useCallback(() => {
    loadProject(projectId, true)
      .then((data) => setProject(data))
      .catch(() => {})
  }, [projectId])

  const canEdit = Boolean(authenticated)

  if (loading && !project) return <ProjectDetailSkeleton />
  if (error || !project) return <ErrorState message={error || 'Projeto não encontrado.'} onRetry={() => go({ name: 'projects' })} />

  const tabLabel = CATEGORY_TAB_LABEL[project.category.slug] ?? 'Conteúdo'

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 md:px-6 md:py-8">
      {/* Back */}
      <button
        onClick={() => go({ name: 'projects', category: project.category.slug })}
        className="back mb-4 inline-flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Voltar para {project.category.name}
      </button>

      {/* Header / cover */}
      <Card className="phero mb-6 overflow-hidden border-border/60 bg-card/40 p-0 glass-card">
        <div className="phero-top flex flex-col gap-4 overflow-hidden bg-gradient-to-br from-primary/10 via-card to-sky-500/5 p-6 md:flex-row md:items-center md:justify-between md:p-8">
          <div className="absolute inset-0 bg-grid opacity-20" />
          <div className="absolute -right-20 -top-20 h-56 w-56 rounded-full bg-primary/10 blur-3xl" />
          <div className="relative flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary shadow-lg shadow-primary/10">
              <CategoryIcon name={project.category.icon} className="h-6 w-6" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <span className="font-medium uppercase tracking-wider">{project.category.name}</span>
                {project.isConfidential && <ConfidentialBadge size="md" />}
                {!project.isPublic && (
                  <Badge variant="outline" className="gap-1 text-[10px] text-amber-400">
                    <Lock className="h-2.5 w-2.5" /> Privado
                  </Badge>
                )}
                {project.isFeatured && (
                  <Badge variant="outline" className="gap-1 text-[10px] text-amber-400">
                    <Star className="h-2.5 w-2.5 fill-amber-400" /> Destaque
                  </Badge>
                )}
              </div>
              <h1 className="mt-1 text-xl font-bold tracking-tight text-foreground md:text-2xl">{project.name}</h1>
              <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{project.summary}</p>
            </div>
          </div>
          <div className="relative flex flex-wrap items-center gap-2">
            {project.githubUrl && (
              <a href={project.githubUrl} target="_blank" rel="noopener noreferrer">
                <Button variant="outline" size="sm" className="gap-1.5">
                  <Github className="h-3.5 w-3.5" /> GitHub
                </Button>
              </a>
            )}
            {project.demoUrl && (
              <a href={project.demoUrl} target="_blank" rel="noopener noreferrer">
                <Button size="sm" className="gap-1.5">
                  <ExternalLink className="h-3.5 w-3.5" /> Demo
                </Button>
              </a>
            )}
            {project.externalUrl && project.category.slug === 'api' && (
              <a href={project.externalUrl} target="_blank" rel="noopener noreferrer">
                <Button variant="ghost" size="sm" className="gap-1.5">
                  <ExternalLink className="h-3.5 w-3.5" /> API base
                </Button>
              </a>
            )}
          </div>
        </div>

        {/* Meta bar */}
        <div className="pmeta flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-border/60 px-6 py-3 text-xs">
          <StatusBadge status={project.status} />
          <ComplexityBadge complexity={project.complexity} />
          <span className="flex items-center gap-1.5 text-muted-foreground">
            <span>Criado:</span>
            <span className="text-foreground">{formatDate(project.createdAt)}</span>
          </span>
          <span className="flex items-center gap-1.5 text-muted-foreground">
            <span>Atualizado:</span>
            <span className="text-foreground">{relativeTime(project.updatedAt)}</span>
          </span>
        </div>
      </Card>

      {/* Confidential notice */}
      {project.isConfidential && (
        <Card className="confid mb-6 border-rose-500/30 bg-rose-500/5 p-4 glass-card">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-rose-500/30 bg-rose-500/10 text-rose-400 dark:text-rose-300">
              <Lock className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-rose-400 dark:text-rose-300">Projeto confidencial — ambiente corporativo</h3>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Esta solução foi desenvolvida em contexto de trabalho profissional. Por questões de
                confidencialidade, dados sensíveis, fontes, repositórios e detalhes específicos da
                implementação não são divulgados. O conteúdo apresentado a seguir descreve a abordagem
                técnica, a metodologia e os resultados obtidos de forma anonimizada, com o objetivo de
                demonstrar a capacidade de resolução de problemas reais.
              </p>
            </div>
          </div>
        </Card>
      )}

      {/* Tabs */}
      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="utabs mb-4 flex h-auto w-full flex-wrap justify-start gap-1 bg-muted/30 p-1">
          <TabsTrigger value="overview" className="gap-1.5 text-xs">Visão geral</TabsTrigger>
          <TabsTrigger value="interactive" className="gap-1.5 text-xs">{tabLabel}</TabsTrigger>
          <TabsTrigger value="tech" className="gap-1.5 text-xs">Tecnologias</TabsTrigger>
          <TabsTrigger value="activity" className="gap-1.5 text-xs">Atividade</TabsTrigger>
        </TabsList>

        {/* Overview */}
        <TabsContent value="overview" className="mt-0 space-y-4">
          <Section icon={FileText} title="Descrição">
            <p className="text-sm leading-relaxed text-foreground/90">{project.description}</p>
          </Section>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {project.problem && (
              <Section icon={AlertTriangle} title="Problema identificado" accent="amber">
                <p className="text-sm leading-relaxed text-muted-foreground">{project.problem}</p>
              </Section>
            )}
            {project.objective && (
              <Section icon={Target} title="Objetivo do projeto" accent="primary">
                <p className="text-sm leading-relaxed text-muted-foreground">{project.objective}</p>
              </Section>
            )}
          </div>

          {project.methodology && (
            <Section icon={Lightbulb} title="Desenvolvimento e metodologia">
              <p className="text-sm leading-relaxed text-muted-foreground">{project.methodology}</p>
            </Section>
          )}

          {project.results && (
            <Section icon={Trophy} title="Resultados obtidos" accent="emerald">
              <p className="text-sm leading-relaxed text-muted-foreground">{project.results}</p>
            </Section>
          )}
        </TabsContent>

        {/* Interactive (category-specific) */}
        <TabsContent value="interactive" className="mt-0">
          {rendererFor(project.category.slug, project, canEdit, refreshProject)}
        </TabsContent>

        {/* Technologies */}
        <TabsContent value="tech" className="mt-0 space-y-4">
          <Section icon={FlaskConical} title="Tecnologias utilizadas">
            {project.technologies.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nenhuma tecnologia cadastrada.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {project.technologies.map((t) => (
                  <button key={t.id} onClick={() => go({ name: 'projects', technology: t.slug })}>
                    <TechBadge name={t.name} color={t.color} />
                  </button>
                ))}
              </div>
            )}
          </Section>

          {project.tags.length > 0 && (
            <Section icon={FileText} title="Tags">
              <div className="flex flex-wrap gap-2">
                {project.tags.map((t) => (
                  <Badge key={t.id} variant="secondary" className="text-xs">
                    {t.name}
                  </Badge>
                ))}
              </div>
            </Section>
          )}
        </TabsContent>

        {/* Activity */}
        <TabsContent value="activity" className="mt-0">
          <Section icon={History} title="Atividade recente">
            {project.recentActivity.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nenhuma atividade registrada.</p>
            ) : (
              <div className="space-y-3">
                {project.recentActivity.map((a) => (
                  <div key={a.id} className="flex items-start gap-3 border-l-2 border-border/60 pl-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-foreground">{a.message}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">{relativeTime(a.createdAt)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Section>
        </TabsContent>
      </Tabs>
    </div>
  )
}

function Section({
  icon: Icon,
  title,
  children,
  accent = 'default',
}: {
  icon: typeof FileText
  title: string
  children: React.ReactNode
  accent?: 'default' | 'amber' | 'primary' | 'emerald'
}) {
  const accentMap = {
    default: 'text-muted-foreground bg-muted/40',
    amber: 'text-amber-400 bg-amber-500/10',
    primary: 'text-primary bg-primary/10',
    emerald: 'text-emerald-400 bg-emerald-500/10',
  }
  return (
    <Card className="card border-border/60 bg-card/40 p-5 glass-card">
      <div className="mb-3 flex items-center gap-2">
        <div className={`flex h-7 w-7 items-center justify-center rounded-md ${accentMap[accent]}`}>
          <Icon className="h-3.5 w-3.5" />
        </div>
        <h3 className="text-sm font-semibold text-foreground">{title}</h3>
      </div>
      {children}
    </Card>
  )
}