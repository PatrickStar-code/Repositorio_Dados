import * as XLSX from 'xlsx'
import { evaluateWorkbookFormulas } from './spreadsheet-formulas.ts'

const MAX_ROWS_PER_SHEET = 1_000
const MAX_COLUMNS_PER_SHEET = 100

export type SpreadsheetCellStyle = {
  backgroundColor?: string
  color?: string
  bold?: boolean
  italic?: boolean
  horizontal?: 'left' | 'center' | 'right'
  vertical?: 'top' | 'center' | 'bottom'
  wrapText?: boolean
  border?: string
}

export type SpreadsheetCell = {
  value: string
  formula?: string
  type?: string
  style?: SpreadsheetCellStyle
}

export type SpreadsheetSheet = {
  name: string
  rows: SpreadsheetCell[][]
  columnWidths: number[]
  rowHeights: number[]
  merges: { startRow: number; startColumn: number; endRow: number; endColumn: number }[]
  truncated: boolean
}

export type SpreadsheetWorkbook = {
  version: 1
  sheets: SpreadsheetSheet[]
  truncated: boolean
}

function color(value: unknown) {
  if (!value || typeof value !== 'object') return undefined
  const candidate = value as { rgb?: unknown }
  if (typeof candidate.rgb !== 'string' || !/^[0-9a-f]{6,8}$/i.test(candidate.rgb)) return undefined
  return `#${candidate.rgb.slice(-6)}`
}

function cellStyle(cell: XLSX.CellObject): SpreadsheetCellStyle | undefined {
  const raw = cell.s
  if (!raw || typeof raw !== 'object') return undefined
  const style = raw as {
    fill?: { fgColor?: unknown }
    font?: { color?: unknown; bold?: boolean; italic?: boolean }
    alignment?: { horizontal?: string; vertical?: string; wrapText?: boolean }
    border?: Record<string, unknown>
  }
  const horizontal = style.alignment?.horizontal
  const vertical = style.alignment?.vertical
  const hasBorder = style.border && Object.keys(style.border).some((key) => key !== 'diagonal' && Boolean(style.border?.[key]))
  const result: SpreadsheetCellStyle = {
    backgroundColor: color(style.fill?.fgColor),
    color: color(style.font?.color),
    bold: style.font?.bold || undefined,
    italic: style.font?.italic || undefined,
    horizontal: horizontal === 'left' || horizontal === 'center' || horizontal === 'right' ? horizontal : undefined,
    vertical: vertical === 'top' || vertical === 'center' || vertical === 'bottom' ? vertical : undefined,
    wrapText: style.alignment?.wrapText || undefined,
    border: hasBorder ? '1px solid rgba(148, 163, 184, 0.65)' : undefined,
  }
  return Object.values(result).some(Boolean) ? result : undefined
}

export function parseSpreadsheet(buffer: ArrayBuffer): SpreadsheetWorkbook {
  const workbook = XLSX.read(buffer, { type: 'array', cellFormula: true, cellStyles: true, cellDates: true })
  let anyTruncated = false
  const sheets = workbook.SheetNames.map((name) => {
    const worksheet = workbook.Sheets[name]
    const range = XLSX.utils.decode_range(worksheet['!ref'] ?? 'A1')
    const rowCount = Math.min(range.e.r - range.s.r + 1, MAX_ROWS_PER_SHEET)
    const columnCount = Math.min(range.e.c - range.s.c + 1, MAX_COLUMNS_PER_SHEET)
    const truncated = range.e.r - range.s.r + 1 > rowCount || range.e.c - range.s.c + 1 > columnCount
    anyTruncated ||= truncated
    const rows: SpreadsheetCell[][] = []
    for (let row = 0; row < rowCount; row++) {
      const cells: SpreadsheetCell[] = []
      for (let column = 0; column < columnCount; column++) {
        const cell = worksheet[XLSX.utils.encode_cell({ r: range.s.r + row, c: range.s.c + column })]
        cells.push(cell ? {
          value: cell.w ?? (cell.v == null ? '' : String(cell.v)),
          formula: cell.f ? `=${cell.f}` : undefined,
          type: cell.t,
          style: cellStyle(cell),
        } : { value: '' })
      }
      rows.push(cells)
    }
    const cols = worksheet['!cols'] ?? []
    const rowMeta = worksheet['!rows'] ?? []
    const merges = (worksheet['!merges'] ?? [])
      .filter((merge) => merge.s.r >= range.s.r && merge.s.c >= range.s.c && merge.e.r < range.s.r + rowCount && merge.e.c < range.s.c + columnCount)
      .map((merge) => ({ startRow: merge.s.r - range.s.r, startColumn: merge.s.c - range.s.c, endRow: merge.e.r - range.s.r, endColumn: merge.e.c - range.s.c }))
    return {
      name,
      rows,
      columnWidths: Array.from({ length: columnCount }, (_, index) => Math.max(64, Math.min(420, Math.round((cols[range.s.c + index]?.wch ?? 14) * 7.2)))),
      rowHeights: Array.from({ length: rowCount }, (_, index) => Math.max(20, Math.min(120, rowMeta[range.s.r + index]?.hpx ?? 24))),
      merges,
      truncated,
    }
  })
  return evaluateWorkbookFormulas({ version: 1, sheets, truncated: anyTruncated })
}
