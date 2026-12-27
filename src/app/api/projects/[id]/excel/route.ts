import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { isAuthenticated } from '@/lib/auth'
import { projectIsReadable } from '@/lib/visibility'
import { invalidatePortfolioServerCache } from '@/lib/server-data'

interface RouteParams {
  params: Promise<{ id: string }>
}

function parseSheetData(sheetData: string | null | undefined) {
  if (!sheetData) return null
  try {
    return JSON.parse(sheetData)
  } catch {
    return null
  }
}

export async function GET(_req: NextRequest, { params }: RouteParams) {
  const { id } = await params
  if (!(await projectIsReadable(id, await isAuthenticated()))) {
    return NextResponse.json({ error: 'Projeto não encontrado.' }, { status: 404 })
  }
  const files = await db.excelFile.findMany({ where: { projectId: id }, orderBy: { createdAt: 'desc' } })
  return NextResponse.json({
    files: files.map((f) => ({ ...f, sheet: parseSheetData(f.sheetData) })),
  })
}

// Create excel file entry (with pre-parsed sheet data) or external embed link
export async function POST(req: NextRequest, { params }: RouteParams) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })
  }
  const { id } = await params
  const body = await req.json()
  const { name, fileName, description, externalUrl, downloadUrl, sheet, rowCount } = body
  const cleanName = typeof name === 'string' ? name.trim() : ''
  if (!cleanName) return NextResponse.json({ error: 'Nome é obrigatório.' }, { status: 400 })

  const file = await db.excelFile.create({
    data: {
      projectId: id,
      name: cleanName,
      fileName: fileName || null,
      description: description || null,
      externalUrl: externalUrl || null,
      downloadUrl: downloadUrl || null,
      sheetData: sheet ? JSON.stringify(sheet) : null,
      rowCount:
        rowCount ??
        (sheet?.sheets?.reduce((total: number, item: { rows?: unknown[] }) => total + (item.rows?.length ?? 0), 0) ??
          sheet?.rows?.length ??
          0),
    },
  })
  await db.activity.create({
    data: { projectId: id, type: 'updated', message: `Planilha "${cleanName}" adicionada.` },
  })
  invalidatePortfolioServerCache()
  return NextResponse.json({ file: { ...file, sheet: parseSheetData(file.sheetData) } }, { status: 201 })
}
