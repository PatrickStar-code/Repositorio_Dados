import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { isAuthenticated } from '@/lib/auth'
import { extractPowerBiEmbedUrl } from '@/lib/github'
import { invalidatePortfolioServerCache } from '@/lib/server-data'

interface RouteParams {
  params: Promise<{ id: string }>
}

function serializeKpis(kpis: unknown): string | null {
  if (kpis == null || kpis === '') return null
  if (typeof kpis === 'string') {
    const trimmed = kpis.trim()
    if (!trimmed) return null
    try {
      const parsed = JSON.parse(trimmed)
      return JSON.stringify(parsed)
    } catch {
      return null
    }
  }
  return JSON.stringify(kpis)
}

// Upsert Power BI config for project
export async function POST(req: NextRequest, { params }: RouteParams) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })
  }
  const { id } = await params
  const body = await req.json()
  const { embedUrl, reportId, accessToken, accessType, description, kpis } = body
  const cleanUrl = typeof embedUrl === 'string' ? extractPowerBiEmbedUrl(embedUrl) : ''
  if (!cleanUrl) return NextResponse.json({ error: 'URL de incorporação é obrigatória.' }, { status: 400 })
  try {
    const parsedUrl = new URL(cleanUrl)
    if (parsedUrl.protocol !== 'https:' && parsedUrl.protocol !== 'http:') {
      return NextResponse.json({ error: 'URL de incorporação deve usar HTTP(S).' }, { status: 400 })
    }
  } catch {
    return NextResponse.json({ error: 'URL de incorporação inválida.' }, { status: 400 })
  }

  const serializedKpis = serializeKpis(kpis)

  const config = await db.powerBiConfig.upsert({
    where: { projectId: id },
    update: {
      embedUrl: cleanUrl,
      reportId: reportId || null,
      accessToken: accessToken || null,
      accessType: accessType === 'authenticated' ? 'authenticated' : 'public',
      description: description || null,
      kpis: serializedKpis,
    },
    create: {
      projectId: id,
      embedUrl: cleanUrl,
      reportId: reportId || null,
      accessToken: accessToken || null,
      accessType: accessType === 'authenticated' ? 'authenticated' : 'public',
      description: description || null,
      kpis: serializedKpis,
    },
  })
  await db.activity.create({
    data: { projectId: id, type: 'updated', message: 'Dashboard do Power BI configurado.' },
  })
  invalidatePortfolioServerCache()
  return NextResponse.json({ config }, { status: 201 })
}

export async function DELETE(_req: NextRequest, { params }: RouteParams) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })
  }
  const { id } = await params
  await db.powerBiConfig.deleteMany({ where: { projectId: id } })
  await db.activity.create({
    data: { projectId: id, type: 'updated', message: 'Dashboard do Power BI removido.' },
  })
  invalidatePortfolioServerCache()
  return NextResponse.json({ ok: true })
}
