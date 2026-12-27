'use client'

import { useEffect, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import type { PowerBiConfigView, ProjectDetail } from '@/lib/types'
import { api } from '@/lib/api-client'
import { powerBiFormSchema, type PowerBiFormValues } from '@/lib/schemas'
import { useAppCache } from '@/store/app-cache'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useToast } from '@/hooks/use-toast'
import { ShieldCheck, ExternalLink, BarChart3, Lock, Gauge, Save, Trash2, Loader2, Pencil } from 'lucide-react'

function parseKpis(kpis: string | null) {
  if (!kpis) return []
  try {
    const parsed = JSON.parse(kpis)
    return Array.isArray(parsed) ? (parsed as { label: string; value: string; description?: string }[]) : []
  } catch {
    return []
  }
}

export function PowerBiRenderer({
  project,
  canEdit,
  onMutated,
}: {
  project: ProjectDetail
  canEdit: boolean
  onMutated?: () => void
}) {
  const { toast } = useToast()
  const invalidatePortfolio = useAppCache((s) => s.invalidatePortfolio)
  const [config, setConfig] = useState<PowerBiConfigView | null>(project.powerbiConfig)
  const [editing, setEditing] = useState(!project.powerbiConfig && canEdit)
  const [removing, setRemoving] = useState(false)

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PowerBiFormValues>({
    resolver: zodResolver(powerBiFormSchema),
    defaultValues: {
      embedUrl: project.powerbiConfig?.embedUrl ?? '',
      accessType: project.powerbiConfig?.accessType ?? 'public',
      description: project.powerbiConfig?.description ?? '',
      kpis: project.powerbiConfig?.kpis ?? '',
    },
  })

  useEffect(() => {
    setConfig(project.powerbiConfig)
    reset({
      embedUrl: project.powerbiConfig?.embedUrl ?? '',
      accessType: project.powerbiConfig?.accessType ?? 'public',
      description: project.powerbiConfig?.description ?? '',
      kpis: project.powerbiConfig?.kpis ?? '',
    })
    setEditing(!project.powerbiConfig && canEdit)
  }, [project.powerbiConfig, canEdit, reset])

  const onSubmit = async (values: PowerBiFormValues) => {
    try {
      const res = await api.powerbi.save(project.id, {
        embedUrl: values.embedUrl,
        accessType: values.accessType,
        description: values.description.trim() || null,
        kpis: values.kpis.trim() ? JSON.parse(values.kpis) : undefined,
      })
      const saved = res.config as PowerBiConfigView
      setConfig(saved)
      reset({
        embedUrl: saved.embedUrl,
        accessType: saved.accessType,
        description: saved.description ?? '',
        kpis: saved.kpis ?? '',
      })
      setEditing(false)
      invalidatePortfolio()
      onMutated?.()
      toast({ title: 'Dashboard Power BI salvo' })
    } catch (e) {
      toast({
        title: 'Erro ao salvar dashboard',
        description: e instanceof Error ? e.message : undefined,
        variant: 'destructive',
      })
    }
  }

  const remove = async () => {
    if (removing) return
    if (!window.confirm('Remover a configuração do dashboard Power BI?')) return
    setRemoving(true)
    try {
      await api.powerbi.remove(project.id)
      setConfig(null)
      reset({ embedUrl: '', accessType: 'public', description: '', kpis: '' })
      setEditing(canEdit)
      invalidatePortfolio()
      onMutated?.()
      toast({ title: 'Dashboard Power BI removido' })
    } catch (e) {
      toast({
        title: 'Erro ao remover',
        description: e instanceof Error ? e.message : undefined,
        variant: 'destructive',
      })
    } finally {
      setRemoving(false)
    }
  }

  const kpis = parseKpis(config?.kpis ?? null)

  if (!config && !canEdit) {
    return (
      <div className="rounded-lg border border-dashed border-border/60 p-8 text-center">
        <BarChart3 className="mx-auto h-8 w-8 text-muted-foreground/40" />
        <p className="mt-2 text-sm font-medium text-foreground">Nenhum dashboard configurado</p>
        <p className="text-xs text-muted-foreground">Este projeto ainda não incorporou um relatório do Power BI.</p>
      </div>
    )
  }

  const isAuth = config?.accessType === 'authenticated'

  return (
    <div className="space-y-4">
      {canEdit && (
        <Card className="border-dashed border-border/60 bg-card/60 p-4 glass-card">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="text-sm font-semibold text-foreground">
                {config ? 'Configuração do dashboard Power BI' : 'Incorporar dashboard Power BI'}
              </h4>
              <p className="text-xs text-muted-foreground">
                Cole a URL de incorporação (ou o código &lt;iframe&gt; completo) publicada no Power BI.
              </p>
            </div>
            {config && (
              <Button type="button" variant="outline" size="sm" className="gap-1.5" onClick={() => setEditing((v) => !v)}>
                <Pencil className="h-3.5 w-3.5" /> {editing ? 'Fechar edição' : 'Editar dashboard'}
              </Button>
            )}
          </div>

          {editing && (
            <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-3 border-t border-border/50 pt-4" noValidate>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">URL de incorporação (ou código iframe) *</Label>
                <Input placeholder="https://app.powerbi.com/view?r=..." className="h-9 text-xs" {...register('embedUrl')} />
                {errors.embedUrl && <p className="text-[11px] text-destructive">{errors.embedUrl.message}</p>}
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="min-w-0 space-y-1.5">
                  <Label className="text-xs text-muted-foreground">Tipo de acesso</Label>
                  <Controller
                    control={control}
                    name="accessType"
                    render={({ field }) => (
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="public">Público (dados anonimizados)</SelectItem>
                          <SelectItem value="authenticated">Autenticado (somente admin)</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>
                <div className="min-w-0 space-y-1.5">
                  <Label className="text-xs text-muted-foreground">Descrição / contexto</Label>
                  <Input placeholder="Contexto da análise" className="h-9 text-xs" {...register('description')} />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">KPIs opcionais (JSON array)</Label>
                <Textarea
                  placeholder='[{"label":"Faturamento","value":"R$ 1M","description":"Total anual"}]'
                  className="min-h-[60px] font-mono text-[11px]"
                  {...register('kpis')}
                />
                {errors.kpis && <p className="text-[11px] text-destructive">{errors.kpis.message}</p>}
              </div>
              <div className="flex justify-end gap-2">
                {config && (
                  <Button type="button" size="sm" variant="ghost" onClick={remove} disabled={removing || isSubmitting} className="gap-1 text-destructive">
                    {removing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                    Remover
                  </Button>
                )}
                <Button type="submit" size="sm" disabled={isSubmitting || removing} className="gap-1.5">
                  {isSubmitting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                  Salvar dashboard
                </Button>
              </div>
            </form>
          )}
        </Card>
      )}

      {config && (
        <>
          {config.description && (
            <Card className="border-border/60 bg-card/40 p-4">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-500/15 text-amber-500 dark:text-amber-400">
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

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border/60 bg-muted/20 px-3 py-2">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              {isAuth ? (
                <>
                  <Lock className="h-3.5 w-3.5 text-amber-500 dark:text-amber-400" />
                  <span>Relatório com acesso controlado por autenticação. Dados privados não são publicados publicamente.</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-500 dark:text-emerald-400" />
                  <span>Relatório público com dados anonimizados para demonstração.</span>
                </>
              )}
            </div>
            <Badge variant="outline" className="text-[10px]">
              {isAuth ? 'Autenticado' : 'Público'}
            </Badge>
          </div>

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
        </>
      )}
    </div>
  )
}
