import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { isAuthenticated } from '@/lib/auth'
import { invalidatePortfolioServerCache } from '@/lib/server-data'

interface RouteParams {
  params: Promise<{ id: string; excelId: string }>
}

function parseSheetData(sheetData: string | null | undefined) {
  if (!sheetData) return null
  try {
    return JSON.parse(sheetData)
  } catch {
    return null
  }
}

export async function PUT(req: NextRequest, { params }: RouteParams) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })
  }
  const { id, excelId } = await params
  const existing = await db.excelFile.findFirst({ where: { id: excelId, projectId: id } })
  if (!existing) {
    return NextResponse.json({ error: 'Planilha não encontrada.' }, { status: 404 })
  }

  const body = await req.json()
  const data: Record<string, unknown> = {}
  for (const k of ['name', 'fileName', 'description', 'externalUrl', 'downloadUrl']) {
    if (body[k] !== undefined) data[k] = body[k] || null
  }
  if (body.sheet !== undefined) {
    data.sheetData = body.sheet ? JSON.stringify(body.sheet) : null
    data.rowCount =
      body.sheet?.sheets?.reduce((total: number, item: { rows?: unknown[] }) => total + (item.rows?.length ?? 0), 0) ??
      body.sheet?.rows?.length ??
      0
  }
  const file = await db.excelFile.update({ where: { id: excelId }, data })
  await db.activity.create({
    data: { projectId: id, type: 'updated', message: `Planilha "${file.name}" atualizada.` },
  })
  invalidatePortfolioServerCache()
  return NextResponse.json({ file: { ...file, sheet: parseSheetData(file.sheetData) } })
}

export async function DELETE(_req: NextRequest, { params }: RouteParams) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })
  }
  const { id, excelId } = await params
  const existing = await db.excelFile.findFirst({ where: { id: excelId, projectId: id } })
  if (!existing) {
    return NextResponse.json({ error: 'Planilha não encontrada.' }, { status: 404 })
  }
  await db.excelFile.delete({ where: { id: excelId } })
  await db.activity.create({
    data: { projectId: id, type: 'updated', message: `Planilha "${existing.name}" removida.` },
  })
  invalidatePortfolioServerCache()
  return NextResponse.json({ ok: true })
}
