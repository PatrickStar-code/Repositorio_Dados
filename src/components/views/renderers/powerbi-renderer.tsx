'use client'

import type { ProjectDetail } from '@/lib/types'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ShieldCheck, ExternalLink, BarChart3, Lock, Gauge } from 'lucide-react'

function parseKpis(kpis: string | null) {
  if (!kpis) return []
  try {
    return JSON.parse(kpis) as { label: string; value: string; description: string }[]
  } catch {
    return []
  }
}

export function PowerBiRenderer({ project }: { project: ProjectDetail; canEdit: boolean }) {
  const config = project.powerbiConfig
  const kpis = parseKpis(config?.kpis ?? null)

  if (!config) {
    return (
      <div className="rounded-lg border border-dashed border-border/60 p-8 text-center">
        <BarChart3 className="mx-auto h-8 w-8 text-muted-foreground/40" />
        <p className="mt-2 text-sm font-medium text-foreground">Nenhum dashboard configurado</p>
        <p className="text-xs text-muted-foreground">Este projeto ainda não incorporou um relatório do Power BI.</p>
      </div>
    )
  }

  const isAuth = config.accessType === 'authenticated'

  return (
    <div className="space-y-4">
      {/* Context + KPIs */}
      {config.description && (
        <Card className="border-border/60 bg-card/40 p-4">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-500/15 text-amber-400">
              <Gauge className="h-4 w-4" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-foreground">Contexto da análise</h4>
              <p className="mt-1 text-xs text-muted-foreground">{config.description}</p>
            </div>
          </div>
        </Card>
      )}

      {kpis.length > 0 && (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {kpis.map((k, i) => (
            <Card key={i} className="border-border/60 bg-card/40 p-3">
              <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">{k.label}</p>
              <p className="mt-1 text-lg font-bold tabular-nums text-foreground">{k.value}</p>
              {k.description && <p className="mt-0.5 text-[11px] text-muted-foreground">{k.description}</p>}
            </Card>
          ))}
        </div>
      )}

      {/* Access notice */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border/60 bg-muted/20 px-3 py-2">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          {isAuth ? (
            <>
              <Lock className="h-3.5 w-3.5 text-amber-400" />
              <span>Relatório com acesso controlado por autenticação. Dados privados não são publicados publicamente.</span>
            </>
          ) : (
            <>
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              <span>Relatório público com dados anonimizados para demonstração.</span>
            </>
          )}
        </div>
        <Badge variant="outline" className="text-[10px]">
          {isAuth ? 'Autenticado' : 'Público'}
        </Badge>
      </div>

      {/* Embed */}
      <div className="overflow-hidden rounded-lg border border-border/60 bg-background">
        <div className="flex items-center justify-between border-b border-border/60 bg-muted/30 px-3 py-2">
          <div className="flex items-center gap-2 text-xs font-medium text-foreground">
            <BarChart3 className="h-3.5 w-3.5 text-primary" />
            Relatório interativo
          </div>
          <a href={config.embedUrl} target="_blank" rel="noopener noreferrer">
            <Button variant="ghost" size="sm" className="h-7 gap-1 text-xs">
              <ExternalLink className="h-3 w-3" /> Abrir em nova aba
            </Button>
          </a>
        </div>
        <div className="relative aspect-video w-full bg-muted/20">
          <iframe
            src={config.embedUrl}
            className="absolute inset-0 h-full w-full"
            title={project.name}
            allowFullScreen
            loading="lazy"
          />
        </div>
      </div>

      <p className="text-[11px] text-muted-foreground">
        O relatório acima é renderizado diretamente do serviço Power BI. Navegue entre as páginas e
        utilize os filtros disponíveis na barra superior do relatório.
      </p>
    </div>
  )
}
