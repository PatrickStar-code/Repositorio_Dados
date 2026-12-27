import { NextRequest, NextResponse } from 'next/server'
import { isListableCodePath, parseGitHubRepoUrl } from '@/lib/github'

const MAX_FILES = 120
const MAX_FILE_BYTES = 512 * 1024
const CACHE_SECONDS = 300

function githubHeaders(): HeadersInit {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'Plataforma-Dados-Portfolio',
  }
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`
  }
  return headers
}

// GET /api/github/repo?url=<githubUrl>[&path=<filePath>&branch=<branch>]
export async function GET(req: NextRequest) {
  const sp = new URL(req.url).searchParams
  const rawUrl = sp.get('url')
  const filePath = sp.get('path')
  const requestedBranch = sp.get('branch')

  const parsed = parseGitHubRepoUrl(rawUrl)
  if (!parsed) {
    return NextResponse.json({ error: 'URL do GitHub inválida.', reason: 'invalid_url' }, { status: 400 })
  }

  const { owner, repo, repoUrl } = parsed
  const headers = githubHeaders()

  try {
    // 1. Fetch single file content
    if (filePath) {
      if (filePath.includes('..') || filePath.startsWith('/')) {
        return NextResponse.json({ error: 'Caminho de arquivo inválido.' }, { status: 400 })
      }
      const branch = requestedBranch || parsed.branch || 'main'
      const encodedPath = filePath.split('/').map(encodeURIComponent).join('/')
      const contentRes = await fetch(
        `https://api.github.com/repos/${owner}/${repo}/contents/${encodedPath}?ref=${encodeURIComponent(branch)}`,
        { headers, next: { revalidate: CACHE_SECONDS } },
      )

      if (contentRes.status === 403 || contentRes.status === 429) {
        return NextResponse.json(
          { error: 'Limite de requisições da API do GitHub atingido.', reason: 'rate_limit', repoUrl },
          { status: 429 },
        )
      }
      if (!contentRes.ok) {
        return NextResponse.json(
          { error: 'Não foi possível carregar o arquivo no GitHub.', reason: 'not_found', repoUrl },
          { status: contentRes.status === 404 ? 404 : 502 },
        )
      }

      const data = (await contentRes.json()) as {
        size?: number
        encoding?: string
        content?: string
        html_url?: string
        download_url?: string | null
      }

      if ((data.size ?? 0) > MAX_FILE_BYTES) {
        return NextResponse.json(
          {
            error: 'Arquivo muito grande para visualização inline (limite de 512 KB).',
            reason: 'too_large',
            htmlUrl: data.html_url || `${repoUrl}/blob/${branch}/${encodedPath}`,
          },
          { status: 413 },
        )
      }

      let text = ''
      if (data.encoding === 'base64' && data.content) {
        text = Buffer.from(data.content.replace(/\n/g, ''), 'base64').toString('utf8')
      } else if (data.download_url) {
        const rawRes = await fetch(data.download_url, { headers, next: { revalidate: CACHE_SECONDS } })
        if (!rawRes.ok) throw new Error('Falha ao baixar conteúdo bruto.')
        text = await rawRes.text()
      }

      return NextResponse.json(
        {
          path: filePath,
          branch,
          size: data.size ?? text.length,
          htmlUrl: data.html_url || `${repoUrl}/blob/${branch}/${encodedPath}`,
          content: text,
        },
        { headers: { 'Cache-Control': `public, s-maxage=${CACHE_SECONDS}, stale-while-revalidate=600` } },
      )
    }

    // 2. List repository tree (respecting default branch)
    const repoRes = await fetch(`https://api.github.com/repos/${owner}/${repo}`, {
      headers,
      next: { revalidate: CACHE_SECONDS },
    })

    if (repoRes.status === 403 || repoRes.status === 429) {
      return NextResponse.json(
        { error: 'Limite de requisições da API do GitHub atingido.', reason: 'rate_limit', repoUrl },
        { status: 429 },
      )
    }
    if (repoRes.status === 404) {
      return NextResponse.json(
        { error: 'Repositório privado ou não encontrado no GitHub.', reason: 'private_or_missing', repoUrl },
        { status: 404 },
      )
    }
    if (!repoRes.ok) {
      return NextResponse.json(
        { error: 'Não foi possível consultar o repositório no GitHub.', reason: 'api_error', repoUrl },
        { status: 502 },
      )
    }

    const repoMeta = (await repoRes.json()) as {
      default_branch?: string
      html_url?: string
      private?: boolean
    }
    const branch = requestedBranch || parsed.branch || repoMeta.default_branch || 'main'

    const treeRes = await fetch(
      `https://api.github.com/repos/${owner}/${repo}/git/trees/${encodeURIComponent(branch)}?recursive=1`,
      { headers, next: { revalidate: CACHE_SECONDS } },
    )

    if (!treeRes.ok) {
      return NextResponse.json(
        { error: 'Não foi possível listar os arquivos da branch principal.', reason: 'tree_error', repoUrl, branch },
        { status: 502 },
      )
    }

    const treeData = (await treeRes.json()) as {
      truncated?: boolean
      tree?: Array<{ path?: string; type?: string; size?: number }>
    }

    const files = (treeData.tree ?? [])
      .filter((entry) => entry.type === 'blob' && entry.path && isListableCodePath(entry.path))
      .slice(0, MAX_FILES)
      .map((entry) => {
        const p = entry.path!
        const encoded = p.split('/').map(encodeURIComponent).join('/')
        return {
          path: p,
          name: p.split('/').pop() ?? p,
          size: entry.size ?? 0,
          htmlUrl: `${repoUrl}/blob/${branch}/${encoded}`,
        }
      })
      .sort((a, b) => {
        // Notebooks & root READMEs first, then alphabetical
        const aNb = a.name.endsWith('.ipynb') ? 0 : 1
        const bNb = b.name.endsWith('.ipynb') ? 0 : 1
        if (aNb !== bNb) return aNb - bNb
        return a.path.localeCompare(b.path)
      })

    return NextResponse.json(
      {
        owner,
        repo,
        branch,
        repoUrl: repoMeta.html_url || repoUrl,
        truncated: Boolean(treeData.truncated) || (treeData.tree?.length ?? 0) > MAX_FILES,
        files,
      },
      { headers: { 'Cache-Control': `public, s-maxage=${CACHE_SECONDS}, stale-while-revalidate=600` } },
    )
  } catch {
    return NextResponse.json(
      { error: 'Falha de conexão com a API do GitHub.', reason: 'network_error', repoUrl },
      { status: 502 },
    )
  }
}
