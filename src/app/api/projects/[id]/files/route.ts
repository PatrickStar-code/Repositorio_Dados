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
  const files = await db.projectFile.findMany({ where: { projectId: id }, orderBy: { createdAt: 'desc' } })
  return NextResponse.json({ files })
}

export async function POST(req: NextRequest, { params }: RouteParams) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })
  }
  const { id } = await params
  const body = await req.json()
  const { name, fileName, fileType, description, downloadUrl } = body
  if (!name || !fileType) return NextResponse.json({ error: 'Nome e tipo são obrigatórios.' }, { status: 400 })
  const file = await db.projectFile.create({
    data: {
      projectId: id,
      name,
      fileName: fileName || null,
      fileType,
      description: description || null,
      downloadUrl: downloadUrl || null,
    },
  })
  await db.activity.create({
    data: { projectId: id, type: 'updated', message: `Arquivo "${name}" adicionado.` },
  })
  return NextResponse.json({ file }, { status: 201 })
}
