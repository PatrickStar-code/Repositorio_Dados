export interface ParsedGitHubRepo {
  owner: string
  repo: string
  branch?: string
  repoUrl: string
}

export interface NotebookCell {
  type: 'markdown' | 'code'
  source: string
  executionCount?: number | null
  outputs?: string[]
}

const IGNORED_SEGMENTS = new Set([
  'node_modules',
  '.git',
  '.next',
  '.venv',
  'venv',
  '__pycache__',
  'dist',
  'build',
  'coverage',
  '.ipynb_checkpoints',
])

const IGNORED_FILES = new Set([
  'package-lock.json',
  'pnpm-lock.yaml',
  'yarn.lock',
  'bun.lock',
  'bun.lockb',
  'poetry.lock',
])

const ALLOWED_EXTENSIONS = new Set([
  'py',
  'ipynb',
  'sql',
  'ts',
  'tsx',
  'js',
  'jsx',
  'mjs',
  'cjs',
  'r',
  'rmd',
  'sh',
  'bash',
  'ps1',
  'json',
  'yaml',
  'yml',
  'toml',
  'md',
  'txt',
  'csv',
  'tsv',
  'html',
  'css',
  'dockerfile',
])

/**
 * Parses a GitHub repository URL into owner/repo/optional branch.
 * Rejects non-GitHub hosts to prevent SSRF.
 */
export function parseGitHubRepoUrl(rawUrl: string | null | undefined): ParsedGitHubRepo | null {
  if (!rawUrl) return null
  const trimmed = rawUrl.trim()
  if (!trimmed) return null
  try {
    const parsed = new URL(trimmed)
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null
    const host = parsed.hostname.toLowerCase()
    if (host !== 'github.com' && host !== 'www.github.com') return null

    const parts = parsed.pathname.split('/').filter(Boolean)
    if (parts.length < 2) return null

    const owner = parts[0]
    const repo = parts[1].replace(/\.git$/i, '')
    if (!/^[A-Za-z0-9_.-]+$/.test(owner) || !/^[A-Za-z0-9_.-]+$/.test(repo)) return null

    let branch: string | undefined
    if (parts[2] === 'tree' && parts[3]) {
      branch = parts[3]
    }

    return {
      owner,
      repo,
      branch,
      repoUrl: `https://github.com/${owner}/${repo}`,
    }
  } catch {
    return null
  }
}

export function isListableCodePath(filePath: string): boolean {
  const parts = filePath.split('/').filter(Boolean)
  if (parts.length === 0) return false
  for (const part of parts) {
    if (IGNORED_SEGMENTS.has(part.toLowerCase())) return false
  }
  const fileName = parts[parts.length - 1].toLowerCase()
  if (IGNORED_FILES.has(fileName)) return false
  if (fileName === 'dockerfile' || fileName === 'makefile') return true

  const dot = fileName.lastIndexOf('.')
  if (dot === -1) return false
  const ext = fileName.slice(dot + 1)
  return ALLOWED_EXTENSIONS.has(ext)
}

export function parseNotebookCells(rawJson: string): NotebookCell[] | null {
  try {
    const nb = JSON.parse(rawJson) as {
      cells?: Array<{
        cell_type?: string
        source?: string[] | string
        execution_count?: number | null
        outputs?: Array<{
          output_type?: string
          text?: string[] | string
          data?: { 'text/plain'?: string[] | string }
          ename?: string
          evalue?: string
        }>
      }>
    }
    if (!Array.isArray(nb.cells)) return null

    return nb.cells
      .filter((c) => c.cell_type === 'markdown' || c.cell_type === 'code')
      .map((c) => {
        const source = Array.isArray(c.source) ? c.source.join('') : String(c.source ?? '')
        const outputs: string[] = []
        if (Array.isArray(c.outputs)) {
          for (const out of c.outputs) {
            if (out.text) {
              outputs.push(Array.isArray(out.text) ? out.text.join('') : String(out.text))
            } else if (out.data?.['text/plain']) {
              const plain = out.data['text/plain']
              outputs.push(Array.isArray(plain) ? plain.join('') : String(plain))
            } else if (out.ename) {
              outputs.push(`${out.ename}: ${out.evalue ?? ''}`.trim())
            }
          }
        }
        return {
          type: c.cell_type === 'markdown' ? 'markdown' : 'code',
          source,
          executionCount: c.execution_count ?? null,
          outputs: outputs.length > 0 ? outputs : undefined,
        }
      })
  } catch {
    return null
  }
}

/** Extracts the embed URL even if the admin pastes a full Power BI <iframe> snippet. */
export function extractPowerBiEmbedUrl(input: string): string {
  const trimmed = input.trim()
  const iframeMatch = trimmed.match(/<iframe[^>]+src=["']([^"']+)["']/i)
  return iframeMatch ? iframeMatch[1].trim() : trimmed
}
