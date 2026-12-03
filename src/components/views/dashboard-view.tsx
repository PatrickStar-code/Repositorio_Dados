'use client'

import { useFetch } from '@/components/shared/states'
import { api } from '@/lib/api-client'
import type { DashboardData, Technology } from '@/lib/types'
import { useNav } from '@/store/nav'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { ChartTooltip } from '@/components/shared/chart-tooltip'
import { relativeTime, STATUS_META } from '@/lib/constants'
import { CategoryIcon } from '@/components/shared/category-icon'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import {
  FolderKanban,
  CheckCircle2,
  Loader2,
  Star,
  TrendingUp,
  ArrowRight,
  Activity as ActivityIcon,
} from 'lucide-react'
import { useState, useEffect } from 'react'
import { ProjectCardItem } from '@/components/shared/project-card'

const STATUS_COLORS: Record<string, string> = {
  completed: '#34d399',
  in_progress: '#38bdf8',
  paused: '#fbbf24',
  planned: '#a78bfa',
}

function StarfishMascot({ scale = 7, className = '' }: { scale?: number; className?: string }) {
  const [html, setHtml] = useState('')

  useEffect(() => {
    const STAR = [
      '......c......',
      '......c......',
      '.....ccc.....',
      'c....ccc....c',
      'cc..ccccc..cc',
      'ccccccccccccc',
      'ccccccccccccc',
      '.ccwkccwkccc.',
      '.ccccccccccc.',
      '..ccccccccc..',
      '..ccccccccc..',
      '.ccc.....ccc.',
      '.cc.......cc.',
    ]
    const PAL = { c: '#FF7F50', d: '#B23A16', w: '#FFFFFF', k: '#0B1E2E' }
    const s = scale
    const box: string[] = []
    STAR.forEach((row, y) => {
      [...row].forEach((ch, x) => {
        const col = PAL[ch as keyof typeof PAL]
        if (!col) return
        box.push(`${(x + 1) * s}px ${(y + 1) * s}px 0 0 ${col}`)
      })
    })
    const d = document.createElement('i')
    d.style.boxShadow = box.join(',')
    const w = Math.max(...STAR.map(r => r.length))
    const h = STAR.length
    const wrap = document.createElement('span')
    wrap.className = `sprite ${className}`
    wrap.style.width = `${w * s}px`
    wrap.style.height = `${h * s}px`
    d.style.width = `${s}px`
    d.style.height = `${s}px`
    d.style.left = `${-s}px`
    d.style.top = `${-s}px`
    wrap.appendChild(d)
    setHtml(wrap.outerHTML)
  }, [scale, className])

  return <span dangerouslySetInnerHTML={{ __html: html }} />
}

function TerminalLog() {
  const [lines] = useState<string[]>([
    '<span class="prompt">$</span> ocean-shell --list=projetos',
    '<span class="dim">pipeline-vendas-2025.bi  api-estoque  orcamento.xlsx  rh-headcount.bi ...</span>',
    '<span class="prompt">$</span> status --expedicao',
    '<span class="ok">✔ 8 tesouros concluídos</span> · <span class="coral">4 em exploração</span> · <span class="dim">último mergulho há 3 dias</span>',
  ])
  const [currentLine, setCurrentLine] = useState(0)
  const [charIndex, setCharIndex] = useState(0)

  useEffect(() => {
    if (currentLine >= lines.length) return
    const line = lines[currentLine]
    const interval = setInterval(() => {
      setCharIndex(prev => prev + 6)
    }, 16)
    if (charIndex >= line.length) {
      clearInterval(interval)
      setTimeout(() => {
        setCurrentLine(prev => prev + 1)
        setCharIndex(0)
      }, 280)
    }
    return () => clearInterval(interval)
  }, [charIndex, currentLine, lines])

  return (
    <div className="term-body p-4 font-mono text-sm text-sand leading-relaxed">
      {lines.slice(0, currentLine).map((line, i) => (
        <div key={i} dangerouslySetInnerHTML={{ __html: line }} />
      ))}
      {currentLine < lines.length && (
        <div dangerouslySetInnerHTML={{ __html: lines[currentLine].slice(0, charIndex) }} />
      )}
    </div>
  )
}

type RecentProject = {
  id: string
  name: string
  slug: string
  status: 'in_progress' | 'completed' | 'paused' | 'planned'
  complexity: 'low' | 'medium' | 'high' | 'expert'
  isFeatured: boolean
  createdAt: string
  category: { id: string; name: string; slug: string; icon: string | null }
  summary?: string
  categoryId?: string
  coverImage?: string | null
  isPublic?: boolean
  isConfidential?: boolean
  githubUrl?: string | null
  demoUrl?: string | null
  technologies?: Technology[]
  tags?: { id: string; name: string; slug: string }[]
}

export function DashboardView() {
  const { data, loading, error, refetch } = useFetch(() => api.dashboard(), [])
  const { go } = useNav()

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-muted-foreground">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-sm">Carregando painel...</p>
      </div>
    )
  }
  if (error || !data) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-center">
        <p className="text-sm text-destructive">{error || 'Erro ao carregar dados.'}</p>
        <Button onClick={refetch} variant="outline" size="sm">Tentar novamente</Button>
      </div>
    )
  }

  const { totals, byCategory, byStatus, topTechnologies, recentProjects, recentActivities } = data
  const maxCat = Math.max(...byCategory.map((c) => c.count), 1)
  const maxTech = Math.max(...topTechnologies.map((t: Technology) => t.projectCount ?? 0), 1)

  const kpis = [
    { label: 'Total de projetos', value: totals.total, icon: FolderKanban, color: 'text-primary', ring: 'ring-primary/20' },
    { label: 'Concluídos', value: totals.completed, icon: CheckCircle2, color: 'text-emerald-400', ring: 'ring-emerald-500/20' },
    { label: 'Em andamento', value: totals.inProgress, icon: Loader2, color: 'text-sky-400', ring: 'ring-sky-500/20' },
    { label: 'Em destaque', value: totals.featured, icon: Star, color: 'text-amber-400', ring: 'ring-amber-500/20' },
  ]

  const featuredProjects = recentProjects.filter((p) => p.isFeatured)

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 md:px-6 md:py-8">
      {/* Hero */}
      <section className="hero relative mb-8 overflow-hidden rounded-xl border border-border/60 bg-gradient-to-br from-primary/10 via-card to-sky-500/5 p-4 sm:p-6 md:p-8">
        <div className="absolute inset-0 bg-grid opacity-20" />
        <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-primary/10 blur-3xl hidden sm:block" />
        <div className="relative max-w-2xl">
          <div className="eyebrow mb-3 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
            <span className="pulse-ring h-2 w-2 rounded-full bg-primary" />
            Hub interativo de projetos
          </div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground md:text-3xl">
            Portfólio de <span className="text-gradient">Dados</span> do <span className="text-gradient">Fundo do Mar</span>
          </h1>
          <p className="mt-2 text-sm text-muted-foreground sm:text-base md:text-base">
            Dashboards, planilhas, APIs, códigos e estudos — uma coleção que vai além da
            apresentação: cada projeto pode ser aberto, usado e testado por quem visita.
          </p>
          <div className="cta mt-4 flex flex-wrap gap-2">
            <Button onClick={() => go({ name: 'projects' })} size="sm" className="gap-2">
              Explorar projetos <ArrowRight className="h-4 w-4" />
            </Button>
            <Button onClick={() => go({ name: 'projects', category: 'powerbi' })} variant="outline" size="sm">
              Dashboards Power BI
            </Button>
          </div>
        </div>
        <div className="hero-mascot absolute right-6 bottom-6 md:right-8 md:bottom-8 flex items-end gap-3 hidden sm:block">
          <div className="hero-say font-mono text-sm text-muted-foreground bg-background/80 border border-border/60 rounded-lg px-3 py-2 max-w-[230px]">
            "Bem-vindo ao meu aquário! Escolha um tesouro."
          </div>
          <StarfishMascot scale={7} className="bob" />
        </div>
        {/* Mobile mascot - positioned below content */}
        <div className="hero-mascot-mobile flex justify-center items-center gap-3 mt-6 sm:hidden">
          <StarfishMascot scale={5} className="bob" />
        </div>
      </section>

      {/* KPI cards */}
      <div className="kpis grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
        {kpis.map((k) => {
          const Icon = k.icon
          return (
            <Card key={k.label} className="kpi relative overflow-hidden border-border/60 bg-card/60 p-3 sm:p-4 glass-card-hover transition-all duration-150">
              <div className="flex items-start justify-between">
                <div>
                  <p className="kpi-label text-xs font-medium text-muted-foreground">{k.label}</p>
                  <p className="mt-1 kpi-value font-mono text-xl sm:text-2xl font-bold tabular-nums text-foreground">{k.value}</p>
                </div>
                <div className={`flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-lg bg-muted/40 ring-1 ${k.ring}`}>
                  <Icon className={`h-4 w-4 ${k.color}`} />
                </div>
              </div>
            </Card>
          )
        })}
      </div>

      {/* Charts row */}
      <div className="duo mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Category distribution */}
        <Card className="panel border-border/60 bg-card/60 p-5 lg:col-span-2 glass-card">
          <div className="panel-head mb-4 flex items-baseline gap-2">
            <h2 className="text-sm font-semibold text-foreground">Distribuição por categoria</h2>
            <span className="px text-xs text-primary font-mono">SONAR</span>
          </div>
          <p className="panel-sub text-xs text-muted-foreground mb-4">Retornos do fundo — projetos por área de atuação</p>
          <div className="chart h-56 sm:h-64 lg:h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byCategory} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" strokeOpacity={0.6} vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: 'var(--muted-foreground)', fontSize: 10 }}
                  tickLine={false}
                  axisLine={false}
                  interval={0}
                  angle={-12}
                  textAnchor="end"
                  height={50}
                />
                <YAxis tick={{ fill: 'var(--muted-foreground)', fontSize: 10 }} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip cursor={{ fill: 'var(--accent)', fillOpacity: 0.4 }} content={<ChartTooltip />} />
                <Bar dataKey="count" name="Projetos" radius={[4, 4, 0, 0]} fill="var(--primary)" maxBarSize={48} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Status pie */}
        <Card className="panel border-border/60 bg-card/60 p-5 glass-card">
          <div className="panel-head mb-4 flex items-baseline gap-2">
            <h2 className="text-sm font-semibold text-foreground">Status da expedição</h2>
            <span className="px text-xs text-teal-400 font-mono">RADAR</span>
          </div>
          <p className="panel-sub text-xs text-muted-foreground mb-4">Ciclo de vida da coleção</p>
          <div className="donut-wrap flex flex-col sm:flex-row items-center gap-4 sm:gap-6">
            <div className="donut w-28 h-28 sm:w-32 sm:h-32 flex-none rounded-full relative">
              <svg viewBox="0 0 132 132" className="w-full h-full">
                {(() => {
                  const segments = byStatus.reduce((acc, s) => {
                    const angle = (s.value / totals.total) * 360
                    const start = acc.angle
                    const end = start + angle
                    const startRad = (start - 90) * Math.PI / 180
                    const endRad = (end - 90) * Math.PI / 180
                    const x1 = 66 + 64 * Math.cos(startRad)
                    const y1 = 66 + 64 * Math.sin(startRad)
                    const x2 = 66 + 64 * Math.cos(endRad)
                    const y2 = 66 + 64 * Math.sin(endRad)
                    const largeArc = angle > 180 ? 1 : 0
                    return {
                      angle: end,
                      paths: [...acc.paths, (
                        <path
                          key={s.status}
                          d={`M66,66 L${x1},${y1} A64,64 0 ${largeArc},1 ${x2},${y2} Z`}
                          fill={STATUS_COLORS[s.status]}
                          stroke="transparent"
                        />
                      )],
                    }
                  }, { angle: 0, paths: [] as React.ReactNode[] })
                  return segments.paths
                })()}
                <circle cx="66" cy="66" r="42" fill="var(--background)" />
              </svg>
              <div className="absolute inset-[22px] rounded-full bg-background flex items-center justify-center">
                <span className="font-mono text-base sm:text-lg text-foreground">{totals.total}</span>
              </div>
            </div>
            <div className="legend flex-1 grid gap-1.5 sm:gap-2 text-center sm:text-left">
              {byStatus.map((s) => (
                <div key={s.status} className="legend-row flex items-center gap-2 text-xs sm:text-sm text-muted-foreground justify-center sm:justify-start">
                  <span className="chip h-2 w-2 rounded-sm" style={{ backgroundColor: STATUS_COLORS[s.status] }} />
                  <span>{s.name}</span>
                  <span className="ml-auto font-semibold text-foreground tabular-nums">{s.value}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      {/* Top technologies + activities */}
      <div className="duo3 mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="panel border-border/60 bg-card/60 p-4 sm:p-5 glass-card lg:col-span-1">
          <div className="panel-head mb-4 flex items-baseline gap-2">
            <h2 className="text-sm font-semibold text-foreground">Tecnologias mais usadas</h2>
            <span className="px text-xs text-teal-400 font-mono">SONAR</span>
          </div>
          <p className="panel-sub text-xs text-muted-foreground mb-4">Clique para filtrar os projetos</p>
          <div className="space-y-2.5 sm:space-y-3" id="tech-progress">
            {topTechnologies.map((t: Technology) => {
              const count = t.projectCount ?? 0
              return (
                <button
                  key={t.id}
                  onClick={() => go({ name: 'projects', technology: t.slug })}
                  className="group block w-full text-left prog-row"
                >
                  <div className="prog-top flex justify-between text-xs sm:text-sm">
                    <span className="flex items-center gap-1.5 font-medium text-foreground group-hover:text-primary">
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: t.color || 'var(--primary)' }} />
                      {t.name}
                    </span>
                    <span className="tabular-nums text-muted-foreground">{count}</span>
                  </div>
                  <div className="prog-track h-1.5 rounded-full bg-muted overflow-hidden">
                    <div
                      className="prog-fill h-full rounded-full bg-gradient-to-r from-teal-400 to-sky-400"
                      style={{ width: maxTech > 0 ? `${(count / maxTech) * 100}%` : '0%' }}
                    />
                  </div>
                </button>
              )
            })}
          </div>
        </Card>

        <Card className="panel border-border/60 bg-card/60 p-4 sm:p-5 glass-card lg:col-span-2">
          <div className="panel-head mb-4 flex items-baseline gap-2">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <ActivityIcon className="h-4 w-4 text-primary" />
              Atividades recentes
            </h2>
          </div>
          <p className="panel-sub text-xs text-muted-foreground mb-4">Tudo o que aconteceu na última expedição</p>
          <div className="timeline max-h-[40vh] sm:max-h-[50vh] overflow-y-auto scrollbar-thin pr-1">
            {recentActivities.map((a) => (
              <div key={a.id} className="tl-item py-2 sm:py-3 border-b border-border/30 last:border-0">
                <p className="text-xs sm:text-sm text-foreground">{a.message}</p>
                <div className="t text-xs text-muted-foreground mt-1">
                  {a.project && (
                    <>
                      <button
                        onClick={() => go({ name: 'project', id: a.project!.id })}
                        className="hover:text-primary underline"
                      >
                        {a.project.name}
                      </button>
                      {' · '}
                    </>
                  )}
                  {relativeTime(a.createdAt)}
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Featured projects */}
      {featuredProjects.length > 0 && (
        <section className="mt-8">
          <div className="sec-head mb-4 flex items-center justify-between">
            <div>
              <h2 className="flex items-center gap-2 text-base font-semibold text-foreground">
                <Star className="h-4 w-4 text-amber-400" />
                Projetos em destaque
              </h2>
              <p className="text-xs text-muted-foreground">Tesouros raros, escolhidos a dedo</p>
            </div>
            <Button onClick={() => go({ name: 'projects' })} variant="ghost" size="sm" className="gap-1 text-muted-foreground">
              Ver todos <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featuredProjects.map((p) => (
              <ProjectCardItem key={p.id} project={p as any} />
            ))}
          </div>
        </section>
      )}

      {/* Recent projects */}
      <section className="mt-8">
        <div className="sec-head mb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-foreground">Mergulhos recentes</h2>
            <p className="text-xs text-muted-foreground">Adicionados mais recentemente</p>
          </div>
          <Button onClick={() => go({ name: 'projects' })} variant="ghost" size="sm" className="gap-1 text-muted-foreground w-full sm:w-auto">
            Ver todos <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {recentProjects.slice(0, 6).map((p) => (
            <ProjectCardItem key={p.id} project={p as any} />
          ))}
        </div>
      </section>

      {/* Terminal log */}
      <section className="term mt-8">
        <div className="term-bar flex items-center gap-2 px-4 py-3 bg-background/80 border-b border-border/60">
          <span className="b w-2.5 h-2.5 rounded-full bg-red-500" />
          <span className="b w-2.5 h-2.5 rounded-full bg-yellow-500" />
          <span className="b w-2.5 h-2.5 rounded-full bg-green-500" />
          <span className="term-title font-mono text-sm text-muted-foreground">ocean-shell — patrick@bikini-bottom: registro de atividades</span>
        </div>
        <TerminalLog />
      </section>
    </div>
  )
}