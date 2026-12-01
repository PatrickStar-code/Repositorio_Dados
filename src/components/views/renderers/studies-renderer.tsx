'use client'

import type { ProjectDetail, StudyMaterialView } from '@/lib/types'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { CodeBlock } from '@/components/shared/code-block'
import { cn } from '@/lib/utils'
import {
  BookOpen,
  PencilLine,
  Dumbbell,
  FileText,
  Link2,
  CheckCircle2,
  Loader2,
  Circle,
  Clock,
  Download,
} from 'lucide-react'

const TYPE_META: Record<string, { icon: typeof BookOpen; label: string; color: string }> = {
  note: { icon: PencilLine, label: 'Anotação', color: 'text-sky-400' },
  exercise: { icon: Dumbbell, label: 'Exercício', color: 'text-amber-400' },
  reference: { icon: Link2, label: 'Referência', color: 'text-violet-400' },
  file: { icon: FileText, label: 'Material', color: 'text-emerald-400' },
}

const STATUS_META: Record<string, { label: string; icon: typeof CheckCircle2; color: string }> = {
  completed: { label: 'Concluído', icon: CheckCircle2, color: 'text-emerald-400' },
  in_progress: { label: 'Em andamento', icon: Loader2, color: 'text-sky-400' },
  planned: { label: 'Planejado', icon: Circle, color: 'text-muted-foreground' },
}

function detectLang(content: string): string {
  if (/^\s*(SELECT|INSERT|UPDATE|DELETE|CREATE|WITH|ALTER|DROP)\b/i.test(content)) return 'sql'
  if (/\b(def|import|from|class|print|return|for|if|while)\b/.test(content)) return 'python'
  if (/^\s*({|\[)/.test(content)) return 'json'
  return 'text'
}

export function StudiesRenderer({ project }: { project: ProjectDetail; canEdit: boolean }) {
  const materials = project.studyMaterials

  if (materials.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-border/60 p-8 text-center">
        <BookOpen className="mx-auto h-8 w-8 text-muted-foreground/40" />
        <p className="mt-2 text-sm font-medium text-foreground">Nenhum material registrado</p>
        <p className="text-xs text-muted-foreground">Este registro de estudos ainda não possui materiais.</p>
      </div>
    )
  }

  const grouped = materials.reduce<Record<string, StudyMaterialView[]>>((acc, m) => {
    ;(acc[m.type] ??= []).push(m)
    return acc
  }, {})

  const typeOrder = ['note', 'exercise', 'reference', 'file']

  return (
    <div className="space-y-5">
      {/* Progress summary */}
      <Card className="border-border/60 bg-card/40 p-4">
        <div className="flex flex-wrap items-center gap-4 text-xs">
          <span className="font-medium text-foreground">Progresso geral</span>
          {Object.entries(STATUS_META).map(([key, meta]) => {
            const Icon = meta.icon
            const count = materials.filter((m) => m.status === key).length
            return (
              <span key={key} className="flex items-center gap-1.5">
                <Icon className={cn('h-3.5 w-3.5', meta.color, key === 'in_progress' && 'animate-spin')} />
                <span className="text-muted-foreground">{meta.label}</span>
                <span className="font-semibold tabular-nums text-foreground">{count}</span>
              </span>
            )
          })}
        </div>
      </Card>

      {typeOrder.map((type) => {
        const list = grouped[type]
        if (!list?.length) return null
        const meta = TYPE_META[type]
        const Icon = meta.icon
        return (
          <div key={type}>
            <h3 className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <Icon className={cn('h-3.5 w-3.5', meta.color)} />
              {meta.label}s ({list.length})
            </h3>
            <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
              {list.map((m) => {
                const sMeta = STATUS_META[m.status] ?? STATUS_META.planned
                const SIcon = sMeta.icon
                return (
                  <Card key={m.id} className="border-border/60 bg-card/40 p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Icon className={cn('h-4 w-4 shrink-0', meta.color)} />
                        <h4 className="text-sm font-medium text-foreground">{m.title}</h4>
                      </div>
                      <span className="flex items-center gap-1 text-[10px]">
                        <SIcon className={cn('h-3 w-3', sMeta.color, m.status === 'in_progress' && 'animate-spin')} />
                        <span className={sMeta.color}>{sMeta.label}</span>
                      </span>
                    </div>

                    {m.content && type === 'exercise' && (
                      <div className="mt-2">
                        <CodeBlock code={m.content} language={detectLang(m.content)} maxHeight="12rem" />
                      </div>
                    )}
                    {m.content && type === 'note' && (
                      <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{m.content}</p>
                    )}
                    {m.content && type === 'file' && !m.url && (
                      <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{m.content}</p>
                    )}

                    <div className="mt-2 flex items-center gap-2">
                      {m.url && (
                        <a href={m.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[11px] text-primary hover:underline">
                          <Link2 className="h-3 w-3" /> Abrir referência
                        </a>
                      )}
                      {m.fileName && type === 'file' && (
                        <Badge variant="outline" className="text-[10px]">
                          <FileText className="h-2.5 w-2.5" /> {m.fileName}
                        </Badge>
                      )}
                      <span className="ml-auto flex items-center gap-1 text-[10px] text-muted-foreground">
                        <Clock className="h-2.5 w-2.5" />
                        {new Date(m.createdAt).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}
                      </span>
                    </div>
                  </Card>
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}
