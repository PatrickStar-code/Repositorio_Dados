import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { isAuthenticated } from '@/lib/auth'

interface RouteParams {
  params: Promise<{ id: string }>
}

// Upsert Power BI config for project
export async function POST(req: NextRequest, { params }: RouteParams) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })
  }
  const { id } = await params
  const body = await req.json()
  const { embedUrl, reportId, accessToken, accessType, description, kpis } = body
  if (!embedUrl) return NextResponse.json({ error: 'URL de incorporação é obrigatória.' }, { status: 400 })

  const config = await db.powerBiConfig.upsert({
    where: { projectId: id },
    update: {
      embedUrl,
      reportId: reportId || null,
      accessToken: accessToken || null,
      accessType: accessType || 'public',
      description: description || null,
      kpis: kpis ? JSON.stringify(kpis) : null,
    },
    create: {
      projectId: id,
      embedUrl,
      reportId: reportId || null,
      accessToken: accessToken || null,
      accessType: accessType || 'public',
      description: description || null,
      kpis: kpis ? JSON.stringify(kpis) : null,
    },
  })
  await db.activity.create({
    data: { projectId: id, type: 'updated', message: 'Configuração do Power BI atualizada.' },
  })
  return NextResponse.json({ config }, { status: 201 })
}

export async function DELETE(_req: NextRequest, { params }: RouteParams) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })
  }
  const { id } = await params
  await db.powerBiConfig.deleteMany({ where: { projectId: id } })
  return NextResponse.json({ ok: true })
}
