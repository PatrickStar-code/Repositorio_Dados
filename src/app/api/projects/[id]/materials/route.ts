import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { isAuthenticated } from '@/lib/auth'
import { projectIsReadable } from '@/lib/visibility'

interface RouteParams {
  params: Promise<{ id: string }>
}

export async function GET(_req: NextRequest, { params }: RouteParams) {
  const { id } = await params
  if (!(await projectIsReadable(id, await isAuthenticated()))) {
    return NextResponse.json({ error: 'Projeto não encontrado.' }, { status: 404 })
  }
  const materials = await db.studyMaterial.findMany({ where: { projectId: id }, orderBy: { createdAt: 'desc' } })
  return NextResponse.json({ materials })
}

export async function POST(req: NextRequest, { params }: RouteParams) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })
  }
  const { id } = await params
  const body = await req.json()
  const { title, type, content, url, fileName, status } = body
  if (!title || !type) return NextResponse.json({ error: 'Título e tipo são obrigatórios.' }, { status: 400 })
  const material = await db.studyMaterial.create({
    data: {
      projectId: id,
      title,
      type,
      content: content || null,
      url: url || null,
      fileName: fileName || null,
      status: status || 'completed',
    },
  })
  await db.activity.create({
    data: { projectId: id, type: 'updated', message: `Material "${title}" adicionado.` },
  })
  return NextResponse.json({ material }, { status: 201 })
}
