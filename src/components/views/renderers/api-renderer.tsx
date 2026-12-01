'use client'

import { useEffect, useMemo, useState } from 'react'
import type { ProjectDetail, ApiEndpointView } from '@/lib/types'
import { api } from '@/lib/api-client'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { CodeBlock } from '@/components/shared/code-block'
import { METHOD_COLORS } from '@/lib/constants'
import { cn } from '@/lib/utils'
import {
  Server,
  Play,
  Loader2,
  CheckCircle2,
  XCircle,
  ChevronRight,
  Code2,
  Terminal,
  BookOpen,
  ArrowRight,
} from 'lucide-react'

interface Param {
  name: string
  type?: string
  required?: boolean
  description?: string
  in?: string
}
interface HeaderItem {
  name: string
  value: string
  required?: boolean
}

function parseList<T>(raw: string | null): T[] {
  if (!raw) return []
  try {
    return JSON.parse(raw) as T[]
  } catch {
    return []
  }
}

export function ApiRenderer({ project, canEdit }: { project: ProjectDetail; canEdit: boolean }) {
  const endpoints = project.apiEndpoints
  const [selectedId, setSelectedId] = useState<string | null>(endpoints[0]?.id ?? null)
  const selected = endpoints.find((e) => e.id === selectedId) ?? endpoints[0]

  if (endpoints.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-border/60 p-8 text-center">
        <Server className="mx-auto h-8 w-8 text-muted-foreground/40" />
        <p className="mt-2 text-sm font-medium text-foreground">Nenhum endpoint documentado</p>
        <p className="text-xs text-muted-foreground">Este projeto ainda não cadastrou endpoints de API.</p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[260px_1fr]">
      {/* Endpoint list */}
      <div className="space-y-1">
        <div className="mb-2 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          <Terminal className="h-3 w-3" />
          Endpoints ({endpoints.length})
        </div>
        <div className="max-h-[28rem] space-y-1 overflow-y-auto scrollbar-thin lg:max-h-[36rem]">
          {endpoints.map((ep) => {
            const active = ep.id === selected?.id
            return (
              <button
                key={ep.id}
                onClick={() => setSelectedId(ep.id)}
                className={cn(
                  'group flex w-full items-start gap-2 rounded-lg border px-2.5 py-2 text-left text-xs transition-colors',
                  active
                    ? 'border-primary/40 bg-primary/10'
                    : 'border-transparent hover:border-border/60 hover:bg-muted/30',
                )}
              >
                <span
                  className={cn(
                    'mt-0.5 shrink-0 rounded px-1.5 py-0.5 font-mono text-[9px] font-bold',
                    METHOD_COLORS[ep.method] || 'bg-muted text-muted-foreground border',
                  )}
                >
                  {ep.method}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="truncate font-medium text-foreground">{ep.title}</div>
                  <div className="truncate font-mono text-[10px] text-muted-foreground">{ep.path}</div>
                </div>
                <ChevronRight className={cn('mt-1 h-3 w-3 shrink-0 text-muted-foreground/40', active && 'text-primary')} />
              </button>
            )
          })}
        </div>
      </div>

      {/* Detail */}
      <div className="min-w-0">
        {selected && <EndpointDetail endpoint={selected} project={project} canExecute={canEdit} />}
      </div>
    </div>
  )
}

function EndpointDetail({ endpoint, project, canExecute }: { endpoint: ApiEndpointView; project: ProjectDetail; canExecute: boolean }) {
  const params = parseList<Param>(endpoint.parameters)
  const headers = parseList<HeaderItem>(endpoint.headers)

  const [baseUrl, setBaseUrl] = useState(project.externalUrl || '')
  const [pathParams, setPathParams] = useState<Record<string, string>>({})
  const [queryParams, setQueryParams] = useState<Record<string, string>>({})
  const [headerValues, setHeaderValues] = useState<Record<string, string>>({})
  const [body, setBody] = useState(endpoint.bodyExample || '')

  useEffect(() => {
    setBody(endpoint.bodyExample || '')
    setPathParams({})
    setQueryParams({})
    setHeaderValues({})
  }, [endpoint.id, endpoint.bodyExample])

  const pathParams_ = params.filter((p) => p.in === 'path' || endpoint.path.includes(`{${p.name}}`))
  const queryParams_ = params.filter((p) => !pathParams_.includes(p))

  const resolvedPath = useMemo(() => {
    let p = endpoint.path
    for (const [k, v] of Object.entries(pathParams)) {
      p = p.replace(`{${k}}`, encodeURIComponent(v || `{${k}}`))
    }
    return p
  }, [endpoint.path, pathParams])

  const [response, setResponse] = useState<{
    status: number
    statusText: string
    timeMs: number
    headers: Record<string, string>
    body: unknown
    ok: boolean
  } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const execute = async () => {
    if (!baseUrl) {
      setError('Informe a URL base da API.')
      return
    }
    setLoading(true)
    setError(null)
    setResponse(null)
    try {
      const cleanHeaders: Record<string, string> = {}
      for (const h of headers) {
        const val = headerValues[h.name] ?? h.value
        if (val) cleanHeaders[h.name] = val.replace('{token}', '')
      }
      const res = await api.proxy({
        baseUrl,
        method: endpoint.method,
        path: resolvedPath,
        headers: cleanHeaders,
        query: queryParams,
        body: body || undefined,
      })
      if (res.error) setError(res.error)
      else setResponse(res)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erro ao executar requisição.')
    } finally {
      setLoading(false)
    }
  }

  const responseText = useMemo(() => {
    if (!response) return ''
    return typeof response.body === 'string' ? response.body : JSON.stringify(response.body, null, 2)
  }, [response])

  return (
    <div className="space-y-4">
      {/* Title bar */}
      <div className="rounded-lg border border-border/60 bg-card/40 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={cn(
              'rounded px-2 py-1 font-mono text-xs font-bold',
              METHOD_COLORS[endpoint.method] || 'bg-muted text-muted-foreground border',
            )}
          >
            {endpoint.method}
          </span>
          <code className="font-mono text-sm text-foreground">{endpoint.path}</code>
        </div>
        <h3 className="mt-2 text-sm font-semibold text-foreground">{endpoint.title}</h3>
        {endpoint.description && <p className="mt-1 text-xs text-muted-foreground">{endpoint.description}</p>}
      </div>

      {/* Try it out */}
      <Card className="border-border/60 bg-card/40 p-4">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <Play className="h-4 w-4 text-primary" />
            Testar endpoint
          </div>
          <Button onClick={execute} disabled={loading || !canExecute} size="sm" className="gap-1.5">
            {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}
            Executar
          </Button>
        </div>
        {!canExecute && <p className="mb-3 text-xs text-muted-foreground">Entre como administrador para executar chamadas de teste.</p>}

        <div className="space-y-3">
          {/* Base URL */}
          <div>
            <Label className="mb-1 block text-xs font-medium text-muted-foreground">URL base</Label>
            <Input
              value={baseUrl}
              onChange={(e) => setBaseUrl(e.target.value)}
              placeholder="https://api.exemplo.com"
              className="h-8 font-mono text-xs"
            />
          </div>

          {/* Path params */}
          {pathParams_.length > 0 && (
            <div>
              <Label className="mb-1.5 block text-xs font-medium text-muted-foreground">Parâmetros de caminho</Label>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {pathParams_.map((p) => (
                  <div key={p.name}>
                    <Label className="mb-0.5 flex items-center gap-1 text-[11px] text-muted-foreground">
                      {p.name}
                      {p.required && <span className="text-rose-400">*</span>}
                    </Label>
                    <Input
                      value={pathParams[p.name] ?? ''}
                      onChange={(e) => setPathParams((s) => ({ ...s, [p.name]: e.target.value }))}
                      placeholder={p.description || p.name}
                      className="h-8 text-xs"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Query params */}
          {queryParams_.length > 0 && (
            <div>
              <Label className="mb-1.5 block text-xs font-medium text-muted-foreground">Parâmetros de query</Label>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {queryParams_.map((p) => (
                  <div key={p.name}>
                    <Label className="mb-0.5 flex items-center gap-1 text-[11px] text-muted-foreground">
                      {p.name}
                      {p.required && <span className="text-rose-400">*</span>}
                    </Label>
                    <Input
                      value={queryParams[p.name] ?? ''}
                      onChange={(e) => setQueryParams((s) => ({ ...s, [p.name]: e.target.value }))}
                      placeholder={p.description || p.name}
                      className="h-8 text-xs"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Headers */}
          {headers.length > 0 && (
            <div>
              <Label className="mb-1.5 block text-xs font-medium text-muted-foreground">Headers</Label>
              <div className="space-y-1.5">
                {headers.map((h) => (
                  <div key={h.name} className="grid grid-cols-[140px_1fr] gap-2">
                    <div className="flex items-center gap-1 truncate text-[11px] font-mono text-muted-foreground">
                      {h.name}
                      {h.required && <span className="text-rose-400">*</span>}
                    </div>
                    <Input
                      value={headerValues[h.name] ?? h.value}
                      onChange={(e) => setHeaderValues((s) => ({ ...s, [h.name]: e.target.value }))}
                      placeholder={h.value}
                      className="h-8 text-xs"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Body */}
          {endpoint.method !== 'GET' && endpoint.method !== 'DELETE' && (
            <div>
              <Label className="mb-1 block text-xs font-medium text-muted-foreground">Corpo da requisição (JSON)</Label>
              <Textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="{}"
                className="min-h-[100px] resize-y font-mono text-xs"
              />
            </div>
          )}

          {/* Resolved URL preview */}
          <div className="rounded-md bg-muted/40 px-3 py-2">
            <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
              <ArrowRight className="h-3 w-3" />
              <span className="font-medium">URL final:</span>
              <code className="truncate font-mono text-foreground">
                {baseUrl || '<base>'}
                {resolvedPath}
                {Object.keys(queryParams).length > 0 && `?${Object.entries(queryParams).filter(([, v]) => v).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&')}`}
              </code>
            </div>
          </div>
        </div>
      </Card>

      {/* Error */}
      {error && (
        <Card className="border-destructive/40 bg-destructive/5 p-4">
          <div className="flex items-start gap-2">
            <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
            <div>
              <p className="text-sm font-medium text-destructive">Erro na requisição</p>
              <p className="text-xs text-muted-foreground">{error}</p>
            </div>
          </div>
        </Card>
      )}

      {/* Response */}
      {response && (
        <Card className="border-border/60 bg-card/40 p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
              {response.ok ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              ) : (
                <XCircle className="h-4 w-4 text-amber-400" />
              )}
              Resposta
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className={cn('rounded px-2 py-0.5 font-mono font-bold', response.ok ? 'bg-emerald-500/15 text-emerald-300' : 'bg-amber-500/15 text-amber-300')}>
                {response.status} {response.statusText}
              </span>
              <span className="text-muted-foreground tabular-nums">{response.timeMs}ms</span>
            </div>
          </div>
          <CodeBlock code={responseText} language="json" title="Corpo da resposta" maxHeight="20rem" />
          {Object.keys(response.headers).length > 0 && (
            <details className="mt-2">
              <summary className="cursor-pointer text-[11px] text-muted-foreground hover:text-foreground">
                Ver headers da resposta ({Object.keys(response.headers).length})
              </summary>
              <div className="mt-2 max-h-40 overflow-auto scrollbar-thin rounded-md bg-muted/30 p-2 text-[11px]">
                {Object.entries(response.headers).map(([k, v]) => (
                  <div key={k} className="flex gap-2 py-0.5">
                    <span className="font-mono text-muted-foreground">{k}:</span>
                    <span className="font-mono text-foreground/80 break-all">{v}</span>
                  </div>
                ))}
              </div>
            </details>
          )}
        </Card>
      )}

      {/* Documentation examples */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {endpoint.bodyExample && (
          <Card className="border-border/60 bg-card/40 p-4">
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-foreground">
              <Code2 className="h-3.5 w-3.5 text-primary" />
              Exemplo de requisição
            </div>
            <CodeBlock code={endpoint.bodyExample} language="json" maxHeight="16rem" />
          </Card>
        )}
        {endpoint.responseExample && (
          <Card className="border-border/60 bg-card/40 p-4">
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-foreground">
              <BookOpen className="h-3.5 w-3.5 text-emerald-400" />
              Exemplo de resposta
            </div>
            <CodeBlock code={endpoint.responseExample} language="json" maxHeight="16rem" />
          </Card>
        )}
      </div>
    </div>
  )
}
