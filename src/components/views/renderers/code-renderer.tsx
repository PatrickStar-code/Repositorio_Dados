'use client'

import { useEffect, useMemo, useState } from 'react'
import type { ProjectDetail, ProjectFileView } from '@/lib/types'
import { parseGitHubRepoUrl, parseNotebookCells, type NotebookCell } from '@/lib/github'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { CodeBlock } from '@/components/shared/code-block'
import { ContentBlockSkeleton } from '@/components/shared/skeletons'
import { cn } from '@/lib/utils'
import {
  FileCode2,
  FileText,
  Database,
  Notebook,
  Download,
  Eye,
  FileBox,
  Github,
  ExternalLink,
  Search,
  AlertCircle,
  GitBranch,
} from 'lucide-react'

const FILE_TYPE_META: Record<string, { icon: typeof FileCode2; label: string; color: string }> = {
  notebook: { icon: Notebook, label: 'Notebook', color: 'text-orange-400' },
  script: { icon: FileCode2, label: 'Script', color: 'text-sky-400' },
  data: { icon: Database, label: 'Dados', color: 'text-emerald-400' },
  document: { icon: FileText, label: 'Documento', color: 'text-violet-400' },
  image: { icon: FileBox, label: 'Imagem', color: 'text-amber-400' },
}

interface GitHubTreeFile {
  path: string
  name: string
  size: number
  htmlUrl: string
}

interface GitHubTreeResponse {
  owner: string
  repo: string
  branch: string
  repoUrl: string
  truncated: boolean
  files: GitHubTreeFile[]
}

const repoTreeCache = new Map<string, GitHubTreeResponse>()
const repoFileCache = new Map<string, { content: string; htmlUrl: string }>()

function extToLang(fileName: string): string {
  const ext = fileName.toLowerCase().split('.').pop() ?? ''
  if (ext === 'py') return 'python'
  if (ext === 'sql') return 'sql'
  if (ext === 'js' || ext === 'jsx' || ext === 'mjs' || ext === 'cjs') return 'javascript'
  if (ext === 'ts' || ext === 'tsx') return 'typescript'
  if (ext === 'json' || ext === 'ipynb') return 'json'
  if (ext === 'md') return 'markdown'
  if (ext === 'yml' || ext === 'yaml') return 'yaml'
  if (ext === 'sh' || ext === 'bash' || ext === 'ps1') return 'bash'
  return 'text'
}

function formatBytes(bytes: number): string {
  if (!bytes || bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function NotebookView({ cells, fileName }: { cells: NotebookCell[]; fileName: string }) {
  return (
    <div className="space-y-3">
      {cells.map((cell, index) => (
        <div key={index} className="overflow-hidden rounded-lg border border-border/60 bg-card/40">
          {cell.type === 'markdown' ? (
            <div className="whitespace-pre-wrap px-4 py-3 text-xs leading-relaxed text-foreground/90">
              {cell.source}
            </div>
          ) : (
            <div className="space-y-2 p-2">
              <CodeBlock
                code={cell.source}
                language="python"
                title={`${fileName} · In [${cell.executionCount ?? index + 1}]`}
                maxHeight="20rem"
              />
              {cell.outputs && cell.outputs.length > 0 && (
                <pre className="max-h-40 overflow-auto rounded-md border border-border/50 bg-muted/40 p-2.5 font-mono text-[11px] text-muted-foreground scrollbar-thin">
                  {cell.outputs.join('\n')}
                </pre>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

export function CodeRenderer({ project }: { project: ProjectDetail; canEdit: boolean }) {
  const manualFiles = project.projectFiles
  const parsedRepo = useMemo(() => parseGitHubRepoUrl(project.githubUrl), [project.githubUrl])

  // GitHub repository state
  const [repoData, setRepoData] = useState<GitHubTreeResponse | null>(() =>
    parsedRepo ? (repoTreeCache.get(parsedRepo.repoUrl) ?? null) : null,
  )
  const [repoLoading, setRepoLoading] = useState(Boolean(parsedRepo && !repoTreeCache.get(parsedRepo.repoUrl)))
  const [repoError, setRepoError] = useState<string | null>(null)
  const [fileFilter, setFileFilter] = useState('')

  // Selected GitHub file preview
  const [selectedGhPath, setSelectedGhPath] = useState<string | null>(null)
  const [ghFileContent, setGhFileContent] = useState<string>('')
  const [ghFileHtmlUrl, setGhFileHtmlUrl] = useState<string>('')
  const [ghFileLoading, setGhFileLoading] = useState(false)
  const [ghFileError, setGhFileError] = useState<string | null>(null)

  // Manual file preview
  const [viewing, setViewing] = useState<string | null>(null)
  const [content, setContent] = useState<string>('')
  const [loadingContent, setLoadingContent] = useState(false)
  const [contentError, setContentError] = useState<string | null>(null)

  useEffect(() => {
    if (!parsedRepo) {
      setRepoData(null)
      setRepoLoading(false)
      setRepoError(null)
      return
    }
    const cached = repoTreeCache.get(parsedRepo.repoUrl)
    if (cached) {
      setRepoData(cached)
      setRepoLoading(false)
      setRepoError(null)
      return
    }
    let active = true
    setRepoLoading(true)
    setRepoError(null)
    fetch(`/api/github/repo?url=${encodeURIComponent(project.githubUrl!)}`)
      .then(async (res) => {
        const json = await res.json().catch(() => ({}))
        if (!res.ok) throw new Error(json.error || 'Não foi possível listar arquivos do repositório.')
        return json as GitHubTreeResponse
      })
      .then((data) => {
        if (!active) return
        repoTreeCache.set(parsedRepo.repoUrl, data)
        setRepoData(data)
      })
      .catch((err) => {
        if (!active) return
        setRepoError(err instanceof Error ? err.message : 'Erro ao consultar GitHub.')
      })
      .finally(() => active && setRepoLoading(false))
    return () => {
      active = false
    }
  }, [parsedRepo, project.githubUrl])

  const filteredGhFiles = useMemo(() => {
    if (!repoData) return []
    const q = fileFilter.trim().toLowerCase()
    if (!q) return repoData.files
    return repoData.files.filter((f) => f.path.toLowerCase().includes(q))
  }, [repoData, fileFilter])

  const openGitHubFile = async (file: GitHubTreeFile) => {
    if (!repoData || !project.githubUrl) return
    if (selectedGhPath === file.path) {
      setSelectedGhPath(null)
      return
    }
    setSelectedGhPath(file.path)
    setGhFileError(null)
    setGhFileHtmlUrl(file.htmlUrl)

    const cacheKey = `${repoData.repoUrl}@${repoData.branch}:${file.path}`
    const cached = repoFileCache.get(cacheKey)
    if (cached) {
      setGhFileContent(cached.content)
      setGhFileHtmlUrl(cached.htmlUrl)
      setGhFileLoading(false)
      return
    }

    setGhFileLoading(true)
    setGhFileContent('')
    try {
      const qs = new URLSearchParams({
        url: project.githubUrl,
        path: file.path,
        branch: repoData.branch,
      })
      const res = await fetch(`/api/github/repo?${qs.toString()}`)
      const json = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(json.error || 'Não foi possível carregar o arquivo.')
      const next = { content: String(json.content ?? ''), htmlUrl: String(json.htmlUrl ?? file.htmlUrl) }
      repoFileCache.set(cacheKey, next)
      setGhFileContent(next.content)
      setGhFileHtmlUrl(next.htmlUrl)
    } catch (e) {
      setGhFileError(e instanceof Error ? e.message : 'Erro ao carregar arquivo.')
    } finally {
      setGhFileLoading(false)
    }
  }

  const viewable = (f: ProjectFileView) => {
    if (!f.downloadUrl) return false
    const ext = (f.fileName ?? '').toLowerCase().split('.').pop() ?? ''
    return ['py', 'sql', 'js', 'ts', 'json', 'ipynb', 'md', 'txt', 'csv'].includes(ext)
  }

  const loadManualContent = async (f: ProjectFileView) => {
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
      setContent(await res.text())
    } catch (e) {
      setContentError(e instanceof Error ? e.message : 'Erro ao carregar.')
    } finally {
      setLoadingContent(false)
    }
  }

  const groupedManual = useMemo(() => {
    return manualFiles.reduce<Record<string, ProjectFileView[]>>((acc, f) => {
      ;(acc[f.fileType] ??= []).push(f)
      return acc
    }, {})
  }, [manualFiles])

  // Neither GitHub repo nor manual files exist
  if (!project.githubUrl && manualFiles.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-border/60 p-8 text-center">
        <FileCode2 className="mx-auto h-8 w-8 text-muted-foreground/40" />
        <p className="mt-2 text-sm font-medium text-foreground">Nenhum arquivo disponível</p>
        <p className="text-xs text-muted-foreground">
          Este projeto ainda não vinculou um repositório GitHub nem cadastrou códigos ou notebooks.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      {/* GitHub repository header & file explorer */}
      {project.githubUrl && (
        <Card className="border-border/60 bg-card/60 p-4 glass-card">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary">
                <Github className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="truncate text-sm font-semibold text-foreground">
                    {parsedRepo ? `${parsedRepo.owner}/${parsedRepo.repo}` : 'Repositório GitHub'}
                  </p>
                  {repoData?.branch && (
                    <Badge variant="outline" className="gap-1 font-mono text-[10px]">
                      <GitBranch className="h-2.5 w-2.5" /> {repoData.branch}
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  Navegue pelos códigos e notebooks diretamente ou abra o repositório completo no GitHub.
                </p>
              </div>
            </div>
            <a href={project.githubUrl} target="_blank" rel="noopener noreferrer">
              <Button variant="outline" size="sm" className="gap-1.5">
                <Github className="h-3.5 w-3.5" /> Abrir no GitHub
                <ExternalLink className="h-3 w-3" />
              </Button>
            </a>
          </div>

          {repoLoading && (
            <div className="mt-4">
              <ContentBlockSkeleton lines={6} />
            </div>
          )}

          {!repoLoading && repoError && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-3 text-xs">
              <div className="flex items-start gap-2 text-foreground">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                <div>
                  <p className="font-medium">{repoError}</p>
                  <p className="mt-0.5 text-muted-foreground">
                    Você ainda pode acessar todos os arquivos diretamente no repositório do GitHub.
                  </p>
                </div>
              </div>
              <a href={project.githubUrl} target="_blank" rel="noopener noreferrer">
                <Button size="sm" variant="secondary" className="gap-1.5 text-xs">
                  <ExternalLink className="h-3 w-3" /> Ver arquivos no GitHub
                </Button>
              </a>
            </div>
          )}

          {!repoLoading && !repoError && repoData && repoData.files.length === 0 && (
            <div className="mt-4 rounded-lg border border-dashed border-border/60 p-4 text-center text-xs text-muted-foreground">
              Nenhum arquivo de código ou notebook listável encontrado na branch principal.{' '}
              <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="font-medium text-primary underline">
                Abrir repositório no GitHub
              </a>
            </div>
          )}

          {!repoLoading && !repoError && repoData && repoData.files.length > 0 && (
            <div className="mt-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="relative min-w-[200px] flex-1">
                  <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={fileFilter}
                    onChange={(e) => setFileFilter(e.target.value)}
                    placeholder={`Filtrar ${repoData.files.length} arquivos do repositório...`}
                    className="h-8 pl-8 text-xs"
                  />
                </div>
                <span className="text-[11px] text-muted-foreground">
                  {filteredGhFiles.length} arquivo{filteredGhFiles.length !== 1 ? 's' : ''}
                </span>
              </div>

              <div className="max-h-72 space-y-1.5 overflow-y-auto pr-1 scrollbar-thin">
                {filteredGhFiles.map((file) => {
                  const isNotebook = file.name.toLowerCase().endsWith('.ipynb')
                  const isOpen = selectedGhPath === file.path
                  const Icon = isNotebook ? Notebook : FileCode2
                  const notebookCells = isOpen && isNotebook && ghFileContent ? parseNotebookCells(ghFileContent) : null

                  return (
                    <div key={file.path} className="rounded-lg border border-border/60 bg-background/60">
                      <div className="flex items-center justify-between gap-2 px-3 py-2">
                        <button
                          type="button"
                          onClick={() => openGitHubFile(file)}
                          className="flex min-w-0 flex-1 items-center gap-2 text-left"
                        >
                          <Icon className={cn('h-3.5 w-3.5 shrink-0', isNotebook ? 'text-orange-400' : 'text-primary')} />
                          <span className="truncate font-mono text-xs text-foreground hover:text-primary">{file.path}</span>
                          {file.size > 0 && (
                            <span className="shrink-0 text-[10px] text-muted-foreground">{formatBytes(file.size)}</span>
                          )}
                        </button>
                        <div className="flex shrink-0 items-center gap-1">
                          <Button type="button" variant="ghost" size="sm" className="h-7 gap-1 px-2 text-xs" onClick={() => openGitHubFile(file)}>
                            <Eye className={cn('h-3 w-3', isOpen && 'text-primary')} />
                            {isOpen ? 'Ocultar' : 'Abrir'}
                          </Button>
                          <a href={file.htmlUrl} target="_blank" rel="noopener noreferrer" title="Abrir arquivo no GitHub">
                            <Button type="button" variant="ghost" size="icon" className="h-7 w-7">
                              <ExternalLink className="h-3 w-3 text-muted-foreground" />
                            </Button>
                          </a>
                        </div>
                      </div>

                      {isOpen && (
                        <div className="border-t border-border/50 p-3">
                          {ghFileLoading ? (
                            <ContentBlockSkeleton lines={8} />
                          ) : ghFileError ? (
                            <div className="flex flex-wrap items-center justify-between gap-2 rounded-md bg-destructive/10 px-3 py-3 text-xs text-destructive">
                              <span>{ghFileError}</span>
                              <a href={ghFileHtmlUrl || file.htmlUrl} target="_blank" rel="noopener noreferrer">
                                <Button size="sm" variant="outline" className="h-7 gap-1 text-xs">
                                  <ExternalLink className="h-3 w-3" /> Abrir no GitHub
                                </Button>
                              </a>
                            </div>
                          ) : notebookCells ? (
                            <NotebookView cells={notebookCells} fileName={file.name} />
                          ) : (
                            <CodeBlock
                              code={ghFileContent}
                              language={extToLang(file.name)}
                              title={file.path}
                              maxHeight="28rem"
                            />
                          )}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </Card>
      )}

      {/* Manually registered project files */}
      {Object.entries(groupedManual).map(([type, list]) => {
        const meta = FILE_TYPE_META[type] ?? FILE_TYPE_META.document
        const Icon = meta.icon
        return (
          <div key={type}>
            <h3 className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <Icon className={cn('h-3.5 w-3.5', meta.color)} />
              {meta.label}s ({list.length})
            </h3>
            <div className="space-y-2">
              {list.map((f) => {
                const isNotebook = (f.fileName ?? '').toLowerCase().endsWith('.ipynb')
                const manualNbCells = viewing === f.id && isNotebook && content ? parseNotebookCells(content) : null
                return (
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
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="h-8 gap-1 text-xs"
                            onClick={() => loadManualContent(f)}
                          >
                            <Eye className={cn('h-3.5 w-3.5', viewing === f.id && 'text-primary')} />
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
                          <ContentBlockSkeleton lines={8} />
                        ) : contentError ? (
                          <div className="rounded-md bg-destructive/10 px-3 py-4 text-xs text-destructive">{contentError}</div>
                        ) : manualNbCells ? (
                          <NotebookView cells={manualNbCells} fileName={f.fileName ?? f.name} />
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
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}
