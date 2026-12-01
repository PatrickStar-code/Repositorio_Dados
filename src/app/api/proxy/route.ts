import { lookup } from 'node:dns/promises'
import { isIP } from 'node:net'
import { NextRequest, NextResponse } from 'next/server'
import { isAuthenticated } from '@/lib/auth'

export const runtime = 'nodejs'

const MAX_TIMEOUT_MS = 30_000
const MAX_RESPONSE_BYTES = 1_000_000
const MAX_REDIRECTS = 3

function allowedHosts() {
  return new Set((process.env.PROXY_ALLOWED_HOSTS ?? '').split(',').map((host) => host.trim().toLowerCase()).filter(Boolean))
}

function isPrivateAddress(address: string) {
  if (isIP(address) === 6) return true
  const [a, b] = address.split('.').map(Number)
  return a === 0 || a === 10 || a === 127 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168)
}

async function validateTarget(url: URL, hosts: Set<string>) {
  if (url.protocol !== 'https:' && url.protocol !== 'http:') throw new Error('Protocolo não permitido.')
  if (url.username || url.password) throw new Error('Credenciais na URL não são permitidas.')
  if (url.port && url.port !== '80' && url.port !== '443') throw new Error('Porta não permitida.')
  if (!hosts.has(url.hostname.toLowerCase())) throw new Error('Domínio não autorizado para o proxy.')
  const addresses = await lookup(url.hostname, { all: true, verbatim: true })
  if (!addresses.length || addresses.some(({ address }) => isPrivateAddress(address))) throw new Error('O domínio não pode apontar para uma rede privada.')
}

async function readResponseBody(response: Response) {
  const declaredLength = Number(response.headers.get('content-length') ?? 0)
  if (Number.isFinite(declaredLength) && declaredLength > MAX_RESPONSE_BYTES) throw new Error('A resposta excede o limite de 1 MB.')
  const reader = response.body?.getReader()
  if (!reader) return ''
  const chunks: Uint8Array[] = []
  let total = 0
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    total += value.byteLength
    if (total > MAX_RESPONSE_BYTES) {
      await reader.cancel()
      throw new Error('A resposta excede o limite de 1 MB.')
    }
    chunks.push(value)
  }
  const bytes = new Uint8Array(total)
  let offset = 0
  for (const chunk of chunks) {
    bytes.set(chunk, offset)
    offset += chunk.byteLength
  }
  return new TextDecoder().decode(bytes)
}

async function fetchAllowed(url: URL, init: RequestInit, hosts: Set<string>, redirects = 0): Promise<Response> {
  await validateTarget(url, hosts)
  const response = await fetch(url, { ...init, redirect: 'manual' })
  if (![301, 302, 303, 307, 308].includes(response.status)) return response
  if (redirects >= MAX_REDIRECTS) throw new Error('Número máximo de redirecionamentos atingido.')
  const location = response.headers.get('location')
  if (!location) throw new Error('Redirecionamento sem destino.')
  return fetchAllowed(new URL(location, url), init, hosts, redirects + 1)
}

// Authenticated API tester. Destinations must be configured explicitly to avoid SSRF.
export async function POST(req: NextRequest) {
  if (!(await isAuthenticated())) return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })
  const hosts = allowedHosts()
  if (!hosts.size) return NextResponse.json({ error: 'Proxy não configurado: defina PROXY_ALLOWED_HOSTS.' }, { status: 503 })

  try {
    const body = await req.json()
    const baseUrl = String(body.baseUrl ?? '').trim().replace(/\/$/, '')
    const method = String(body.method ?? 'GET').toUpperCase()
    const path = String(body.path ?? '/')
    const headers: Record<string, string> = body.headers ?? {}
    const query: Record<string, string> = body.query ?? {}
    const requestBody = body.body ?? null
    const requestedTimeout = Number(body.timeoutMs ?? 15_000)
    const timeoutMs = Number.isFinite(requestedTimeout) ? Math.max(1_000, Math.min(requestedTimeout, MAX_TIMEOUT_MS)) : 15_000
    if (!baseUrl) return NextResponse.json({ error: 'URL base é obrigatória.' }, { status: 400 })

    const url = new URL(path.startsWith('/') ? path : `/${path}`, baseUrl)
    for (const [key, value] of Object.entries(query)) url.searchParams.set(key, value)
    const fetchHeaders = new Headers()
    for (const [key, value] of Object.entries(headers)) {
      if (['host', 'content-length', 'cookie', 'connection', 'transfer-encoding'].includes(key.toLowerCase())) continue
      fetchHeaders.set(key, value)
    }

    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), timeoutMs)
    const start = performance.now()
    try {
      const response = await fetchAllowed(url, { method, headers: fetchHeaders, body: requestBody && method !== 'GET' && method !== 'HEAD' ? String(requestBody) : undefined, signal: controller.signal }, hosts)
      const responseText = await readResponseBody(response)
      const responseHeaders: Record<string, string> = {}
      response.headers.forEach((value, key) => { responseHeaders[key] = value })
      let responseBody: unknown = responseText
      if (response.headers.get('content-type')?.includes('application/json')) {
        try { responseBody = JSON.parse(responseText) } catch { /* preserve text */ }
      }
      return NextResponse.json({ status: response.status, statusText: response.statusText, timeMs: Math.round(performance.now() - start), headers: responseHeaders, body: responseBody, ok: response.ok })
    } finally {
      clearTimeout(timer)
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Falha ao conectar à API.'
    const status = message.includes('não permitido') || message.includes('não autorizado') || message.includes('rede privada') ? 400 : 502
    return NextResponse.json({ error: message }, { status })
  }
}
