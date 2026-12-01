'use client'

import { useFetch } from '@/components/shared/states'
import { api } from '@/lib/api-client'
import type { DashboardData } from '@/lib/types'
import { useNav } from '@/store/nav'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { ProjectCardItem } from '@/components/shared/project-card'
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
  PieChart,
  Pie,
  Cell,
  Legend,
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

const STATUS_COLORS: Record<string, string> = {
  completed: '#34d399',
  in_progress: '#38bdf8',
  paused: '#fbbf24',
  planned: '#a78bfa',
}

export function DashboardView() {
  const { data, loading, error, refetch } = useFetch(() => api.dashboard(), [])
  const { go } = useNav()

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-muted-foreground">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-sm">Carregando dashboard...</p>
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
  const maxTech = Math.max(...topTechnologies.map((t) => t.count), 1)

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
      <div className="relative mb-8 overflow-hidden rounded-xl border border-border/60 bg-gradient-to-br from-card via-card to-primary/5 p-6 md:p-8">
        <div className="absolute inset-0 bg-grid opacity-20" />
        <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-primary/10 blur-3xl" />
        <div className="relative max-w-2xl">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
            <TrendingUp className="h-3 w-3" />
            Hub interativo de projetos
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
            Portfólio de <span className="text-gradient">Projetos de Dados</span>
          </h1>
          <p className="mt-2 text-sm text-muted-foreground md:text-base">
            Explore dashboards, planilhas, APIs, códigos e estudos. Uma plataforma que vai além da
            apresentação — permitindo utilizar e testar os trabalhos desenvolvidos.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button onClick={() => go({ name: 'projects' })} size="sm" className="gap-2">
              Explorar projetos <ArrowRight className="h-4 w-4" />
            </Button>
            <Button onClick={() => go({ name: 'projects', category: 'powerbi' })} variant="outline" size="sm">
              Dashboards Power BI
            </Button>
          </div>
        </div>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {kpis.map((k) => {
          const Icon = k.icon
          return (
            <Card key={k.label} className="relative overflow-hidden border-border/60 bg-card/60 p-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">{k.label}</p>
                  <p className="mt-1 text-2xl font-bold tabular-nums text-foreground">{k.value}</p>
                </div>
                <div className={`flex h-9 w-9 items-center justify-center rounded-lg bg-muted/40 ring-1 ${k.ring}`}>
                  <Icon className={`h-4 w-4 ${k.color}`} />
                </div>
              </div>
            </Card>
          )
        })}
      </div>

      {/* Charts row */}
      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Category distribution */}
        <Card className="border-border/60 bg-card/60 p-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-foreground">Distribuição por categoria</h2>
              <p className="text-xs text-muted-foreground">Projetos agrupados por área</p>
            </div>
          </div>
          <div className="h-64">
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
                <Tooltip
                  cursor={{ fill: 'var(--accent)', fillOpacity: 0.4 }}
                  content={<ChartTooltip />}
                />
                <Bar dataKey="count" name="Projetos" radius={[4, 4, 0, 0]} fill="var(--primary)" maxBarSize={48} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Status pie */}
        <Card className="border-border/60 bg-card/60 p-5">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-foreground">Status dos projetos</h2>
            <p className="text-xs text-muted-foreground">Distribuição atual</p>
          </div>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={byStatus}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={42}
                  outerRadius={64}
                  paddingAngle={2}
                >
                  {byStatus.map((s) => (
                    <Cell key={s.status} fill={STATUS_COLORS[s.status]} stroke="transparent" />
                  ))}
                </Pie>
                <Tooltip content={<ChartTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-1.5">
            {byStatus.map((s) => (
              <div key={s.status} className="flex items-center gap-1.5 text-[11px]">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: STATUS_COLORS[s.status] }} />
                <span className="text-muted-foreground">{s.name}</span>
                <span className="ml-auto font-semibold text-foreground tabular-nums">{s.value}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Top technologies + activities */}
      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="border-border/60 bg-card/60 p-5">
          <h2 className="mb-4 text-sm font-semibold text-foreground">Tecnologias mais usadas</h2>
          <div className="space-y-3">
            {topTechnologies.map((t) => (
              <button
                key={t.id}
                onClick={() => go({ name: 'projects', technology: t.slug })}
                className="group block w-full text-left"
              >
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5 font-medium text-foreground group-hover:text-primary">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: t.color || 'var(--primary)' }} />
                    {t.name}
                  </span>
                  <span className="tabular-nums text-muted-foreground">{t.count}</span>
                </div>
                <Progress value={(t.count / maxTech) * 100} className="h-1.5" />
              </button>
            ))}
          </div>
        </Card>

        <Card className="border-border/60 bg-card/60 p-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <ActivityIcon className="h-4 w-4 text-primary" />
              Atividades recentes
            </h2>
          </div>
          <div className="space-y-3">
            {recentActivities.map((a) => (
              <div key={a.id} className="flex items-start gap-3">
                <div className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary/50" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-foreground">{a.message}</p>
                  <div className="mt-0.5 flex items-center gap-2 text-[11px] text-muted-foreground">
                    {a.project && (
                      <button
                        onClick={() => go({ name: 'project', id: a.project!.id })}
                        className="hover:text-primary"
                      >
                        {a.project.name}
                      </button>
                    )}
                    <span>· {relativeTime(a.createdAt)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Featured projects */}
      {featuredProjects.length > 0 && (
        <section className="mt-8">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="flex items-center gap-2 text-base font-semibold text-foreground">
                <Star className="h-4 w-4 text-amber-400" />
                Projetos em destaque
              </h2>
              <p className="text-xs text-muted-foreground">Trabalhos selecionados como relevância</p>
            </div>
            <Button onClick={() => go({ name: 'projects' })} variant="ghost" size="sm" className="gap-1 text-muted-foreground">
              Ver todos <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featuredProjects.map((p) => (
              <Card
                key={p.id}
                onClick={() => go({ name: 'project', id: p.id })}
                className="group flex cursor-pointer items-center gap-4 border-border/60 bg-card/60 p-4 transition-all hover:border-primary/40 hover:bg-card"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-primary/20 bg-primary/10 text-primary">
                  <CategoryIcon name={p.category.icon} className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-sm font-semibold text-foreground group-hover:text-primary">{p.name}</h3>
                  <p className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
                    {p.category.name} · {relativeTime(p.createdAt)}
                  </p>
                  <div className="mt-1.5 flex items-center gap-2 text-[11px]">
                    <span className={STATUS_META[p.status].color}>{STATUS_META[p.status].label}</span>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground/40 transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Recent projects */}
      <section className="mt-8">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-foreground">Projetos recentes</h2>
            <p className="text-xs text-muted-foreground">Adicionados mais recentemente</p>
          </div>
          <Button onClick={() => go({ name: 'projects' })} variant="ghost" size="sm" className="gap-1 text-muted-foreground">
            Ver todos <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {recentProjects.slice(0, 6).map((p) => (
            <Card
              key={p.id}
              onClick={() => go({ name: 'project', id: p.id })}
              className="group flex cursor-pointer items-center gap-4 border-border/60 bg-card/60 p-4 transition-all hover:border-primary/40 hover:bg-card"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-border bg-muted/30 text-muted-foreground group-hover:border-primary/30 group-hover:text-primary">
                <CategoryIcon name={p.category.icon} className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="truncate text-sm font-semibold text-foreground group-hover:text-primary">{p.name}</h3>
                <p className="mt-0.5 truncate text-xs text-muted-foreground">{p.category.name}</p>
                <p className="mt-1 text-[11px] text-muted-foreground">{relativeTime(p.createdAt)}</p>
              </div>
            </Card>
          ))}
        </div>
      </section>
    </div>
  )
}
