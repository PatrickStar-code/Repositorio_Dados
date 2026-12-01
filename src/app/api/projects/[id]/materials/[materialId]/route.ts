import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { isAuthenticated } from '@/lib/auth'

interface RouteParams {
  params: Promise<{ id: string; materialId: string }>
}

export async function PUT(req: NextRequest, { params }: RouteParams) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })
  }
  const { materialId } = await params
  const body = await req.json()
  const data: Record<string, unknown> = {}
  for (const k of ['title', 'type', 'content', 'url', 'fileName', 'status']) {
    if (body[k] !== undefined) data[k] = body[k] || null
  }
  const material = await db.studyMaterial.update({ where: { id: materialId }, data })
  return NextResponse.json({ material })
}

export async function DELETE(_req: NextRequest, { params }: RouteParams) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })
  }
  const { materialId } = await params
  await db.studyMaterial.delete({ where: { id: materialId } })
  return NextResponse.json({ ok: true })
}
