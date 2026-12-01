import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { isAuthenticated } from '@/lib/auth'

interface RouteParams {
  params: Promise<{ id: string; fileId: string }>
}

export async function PUT(req: NextRequest, { params }: RouteParams) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })
  }
  const { fileId } = await params
  const body = await req.json()
  const data: Record<string, unknown> = {}
  for (const k of ['name', 'fileName', 'fileType', 'description', 'downloadUrl']) {
    if (body[k] !== undefined) data[k] = body[k] || null
  }
  const file = await db.projectFile.update({ where: { id: fileId }, data })
  return NextResponse.json({ file })
}

export async function DELETE(_req: NextRequest, { params }: RouteParams) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })
  }
  const { fileId } = await params
  await db.projectFile.delete({ where: { id: fileId } })
  return NextResponse.json({ ok: true })
}
