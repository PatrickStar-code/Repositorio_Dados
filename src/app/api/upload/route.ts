import { NextRequest, NextResponse } from 'next/server'
import { isAuthenticated } from '@/lib/auth'
import { parseSpreadsheet } from '@/lib/spreadsheet'

export const runtime = 'nodejs'

const MAX_FILE_BYTES = 10 * 1024 * 1024
const ACCEPTED_EXTENSIONS = new Set(['xlsx', 'xls', 'csv', 'tsv'])

export async function POST(req: NextRequest) {
  if (!(await isAuthenticated())) return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })
  try {
    const form = await req.formData()
    const uploaded = form.get('file')
    if (!(uploaded instanceof File)) return NextResponse.json({ error: 'Selecione um arquivo de planilha.' }, { status: 400 })
    if (uploaded.size > MAX_FILE_BYTES) return NextResponse.json({ error: 'O arquivo excede o limite de 10 MB.' }, { status: 413 })
    const extension = uploaded.name.split('.').pop()?.toLowerCase()
    if (!extension || !ACCEPTED_EXTENSIONS.has(extension)) {
      return NextResponse.json({ error: 'Formato inválido. Envie XLSX, XLS, CSV ou TSV.' }, { status: 400 })
    }
    const workbook = parseSpreadsheet(await uploaded.arrayBuffer())
    const name = String(form.get('name') ?? uploaded.name.replace(/\.[^.]+$/, '')).trim() || 'Planilha sem nome'
    return NextResponse.json({
      file: {
        name,
        fileName: uploaded.name,
        workbook,
        rowCount: workbook.sheets.reduce((total, sheet) => total + sheet.rows.length, 0),
        size: uploaded.size,
      },
    })
  } catch {
    return NextResponse.json({ error: 'Não foi possível ler a planilha. Verifique se o arquivo não está corrompido ou protegido por senha.' }, { status: 422 })
  }
}
