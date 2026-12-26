'use client'

import { useEffect, useState } from 'react'
import type { ProjectDetail, ProjectFileView } from '@/lib/types'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { CodeBlock } from '@/components/shared/code-block'
import { cn } from '@/lib/utils'
import {
  FileCode2,
  FileText,
  Database,
  Notebook,
  Download,
  Eye,
  Loader2,
  FileBox,
  Github,
} from 'lucide-react'

const FILE_TYPE_META: Record<string, { icon: typeof FileCode2; label: string; color: string }> = {
  notebook: { icon: Notebook, label: 'Notebook', color: 'text-orange-400' },
  script: { icon: FileCode2, label: 'Script', color: 'text-sky-400' },
  data: { icon: Database, label: 'Dados', color: 'text-emerald-400' },
  document: { icon: FileText, label: 'Documento', color: 'text-violet-400' },
  image: { icon: FileBox, label: 'Imagem', color: 'text-amber-400' },
}

function extToLang(fileName: string): string {
  const ext = fileName.toLowerCase().split('.').pop() ?? ''
  return ext === 'py' ? 'python' : ext === 'sql' ? 'sql' : ext === 'js' ? 'javascript' : ext === 'ts' ? 'typescript' : ext === 'json' || ext === 'ipynb' ? 'json' : ext === 'md' ? 'markdown' : 'text'
}

export function CodeRenderer({ project }: { project: ProjectDetail; canEdit: boolean }) {
  const files = project.projectFiles
  const [viewing, setViewing] = useState<string | null>(null)
  const [content, setContent] = useState<string>('')
  const [loadingContent, setLoadingContent] = useState(false)
  const [contentError, setContentError] = useState<string | null>(null)

  const viewable = (f: ProjectFileView) => {
    if (!f.downloadUrl) return false
    const ext = (f.fileName ?? '').toLowerCase().split('.').pop() ?? ''
    return ['py', 'sql', 'js', 'ts', 'json', 'ipynb', 'md', 'txt', 'csv'].includes(ext)
  }

  const loadContent = async (f: ProjectFileView) => {
    if (!f.downloadUrl) return
    if (viewing === f.id) {
      setViewing(null)
      return
    }
    setViewing(f.id)
    setLoadingContent(true)
    setContentError(null)
    setContent('')
    try {
      const res = await fetch(f.downloadUrl)
      if (!res.ok) throw new Error('Não foi possível carregar o conteúdo.')
      const text = await res.text()
      // For notebooks, render a summary of cells
      if ((f.fileName ?? '').endsWith('.ipynb')) {
        try {
          const nb = JSON.parse(text)
          const cells = (nb.cells ?? []).map((c: { cell_type: string; source: string[] }) => {
            const src = Array.isArray(c.source) ? c.source.join('') : String(c.source)
            return `# [${c.cell_type}]\n${src}`
          })
          setContent(cells.join('\n\n'))
        } catch {
          setContent(text)
        }
      } else {
        setContent(text)
      }
    } catch (e) {
      setContentError(e instanceof Error ? e.message : 'Erro ao carregar.')
    } finally {
      setLoadingContent(false)
    }
  }

  if (files.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-border/60 p-8 text-center">
        <FileCode2 className="mx-auto h-8 w-8 text-muted-foreground/40" />
        <p className="mt-2 text-sm font-medium text-foreground">Nenhum arquivo disponível</p>
        <p className="text-xs text-muted-foreground">Este projeto ainda não disponibilizou códigos ou notebooks.</p>
      </div>
    )
  }

  const grouped = files.reduce<Record<string, ProjectFileView[]>>((acc, f) => {
    const t = f.fileType
    ;(acc[t] ??= []).push(f)
    return acc
  }, {})

  return (
    <div className="space-y-5">
      {project.githubUrl && (
        <Card className="border-border/60 bg-card/40 p-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted/40 text-foreground">
                <Github className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">Repositório completo</p>
                <p className="text-xs text-muted-foreground">Acesse o código-fonte, histórico e documentação no GitHub.</p>
              </div>
            </div>
            <a href={project.githubUrl} target="_blank" rel="noopener noreferrer">
              <Button variant="outline" size="sm" className="gap-1.5">
                <Github className="h-3.5 w-3.5" /> Abrir repositório
              </Button>
            </a>
          </div>
        </Card>
      )}

      {Object.entries(grouped).map(([type, list]) => {
        const meta = FILE_TYPE_META[type] ?? FILE_TYPE_META.document
        const Icon = meta.icon
        return (
          <div key={type}>
            <h3 className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <Icon className={cn('h-3.5 w-3.5', meta.color)} />
              {meta.label}s ({list.length})
            </h3>
            <div className="space-y-2">
              {list.map((f) => (
                <Card key={f.id} className="border-border/60 bg-card/40 p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <Icon className={cn('h-4 w-4 shrink-0', meta.color)} />
                        <span className="truncate text-sm font-medium text-foreground">{f.name}</span>
                        {f.fileName && (
                          <code className="rounded bg-muted/40 px-1.5 py-0.5 text-[10px] font-mono text-muted-foreground">
                            {f.fileName}
                          </code>
                        )}
                      </div>
                      {f.description && <p className="mt-1 text-xs text-muted-foreground">{f.description}</p>}
                    </div>
                    <div className="flex shrink-0 gap-1">
                      {viewable(f) && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 gap-1 text-xs"
                          onClick={() => loadContent(f)}
                        >
                          {viewing === f.id ? <Eye className="h-3.5 w-3.5 text-primary" /> : <Eye className="h-3.5 w-3.5" />}
                          {viewing === f.id ? 'Ocultar' : 'Visualizar'}
                        </Button>
                      )}
                      {f.downloadUrl && (
                        <a href={f.downloadUrl} target="_blank" rel="noopener noreferrer">
                          <Button variant="outline" size="sm" className="h-8 gap-1 text-xs">
                            <Download className="h-3.5 w-3.5" /> Baixar
                          </Button>
                        </a>
                      )}
                    </div>
                  </div>

                  {viewing === f.id && (
                    <div className="mt-3">
                      {loadingContent ? (
                        <div className="flex items-center gap-2 rounded-md bg-muted/30 px-3 py-6 text-xs text-muted-foreground">
                          <Loader2 className="h-3.5 w-3.5 animate-spin" /> Carregando conteúdo...
                        </div>
                      ) : contentError ? (
                        <div className="rounded-md bg-destructive/10 px-3 py-4 text-xs text-destructive">{contentError}</div>
                      ) : (
                        <CodeBlock
                          code={content}
                          language={extToLang(f.fileName ?? '')}
                          title={f.fileName ?? undefined}
                          maxHeight="28rem"
                        />
                      )}
                    </div>
                  )}
                </Card>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}
