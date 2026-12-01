import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { isAuthenticated } from '@/lib/auth'

interface RouteParams {
  params: Promise<{ id: string; excelId: string }>
}

export async function PUT(req: NextRequest, { params }: RouteParams) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })
  }
  const { excelId } = await params
  const body = await req.json()
  const data: Record<string, unknown> = {}
  for (const k of ['name', 'fileName', 'description', 'externalUrl', 'downloadUrl']) {
    if (body[k] !== undefined) data[k] = body[k] || null
  }
  if (body.sheet !== undefined) {
    data.sheetData = body.sheet ? JSON.stringify(body.sheet) : null
    data.rowCount = body.sheet?.sheets?.reduce((total: number, item: { rows?: unknown[] }) => total + (item.rows?.length ?? 0), 0) ?? body.sheet?.rows?.length ?? 0
  }
  const file = await db.excelFile.update({ where: { id: excelId }, data })
  return NextResponse.json({ file })
}

export async function DELETE(_req: NextRequest, { params }: RouteParams) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })
  }
  const { excelId } = await params
  await db.excelFile.delete({ where: { id: excelId } })
  return NextResponse.json({ ok: true })
}
