'use client'

import { CSSProperties, useMemo, useState } from 'react'
import type { ExcelFileView, SheetData, SpreadsheetCell, SpreadsheetSheet, SpreadsheetWorkbook } from '@/lib/types'
import { evaluateWorkbookFormulas } from '@/lib/spreadsheet-formulas'
import { Button } from '@/components/ui/button'
import { Download, ExternalLink, FileSpreadsheet, Info } from 'lucide-react'
import { cn } from '@/lib/utils'

function columnName(index: number) {
  let value = index + 1
  let name = ''
  while (value > 0) {
    const remainder = (value - 1) % 26
    name = String.fromCharCode(65 + remainder) + name
    value = Math.floor((value - 1) / 26)
  }
  return name
}

function isWorkbook(sheet: ExcelFileView['sheet']): sheet is SpreadsheetWorkbook {
  return Boolean(sheet && 'version' in sheet && Array.isArray(sheet.sheets))
}

function legacyWorkbook(sheet: SheetData): SpreadsheetWorkbook {
  return {
    version: 1,
    truncated: false,
    sheets: [{
      name: 'Planilha 1',
      rows: [sheet.columns.map((value) => ({ value })), ...sheet.rows.map((row) => row.map((value) => ({ value })))],
      columnWidths: sheet.columns.map(() => 140),
      rowHeights: [26, ...sheet.rows.map(() => 24)],
      merges: [],
      truncated: false,
    }],
  }
}

function cellCss(cell: SpreadsheetCell): CSSProperties {
  const style = cell.style
  return {
    backgroundColor: style?.backgroundColor,
    color: style?.color,
    fontWeight: style?.bold ? 700 : undefined,
    fontStyle: style?.italic ? 'italic' : undefined,
    textAlign: style?.horizontal,
    verticalAlign: style?.vertical,
    whiteSpace: style?.wrapText ? 'pre-wrap' : 'nowrap',
    border: style?.border,
  }
}

function mergeAt(sheet: SpreadsheetSheet, row: number, column: number) {
  return sheet.merges.find((merge) => merge.startRow === row && merge.startColumn === column)
}

function isMergedChild(sheet: SpreadsheetSheet, row: number, column: number) {
  return sheet.merges.some((merge) => row >= merge.startRow && row <= merge.endRow && column >= merge.startColumn && column <= merge.endColumn && (row !== merge.startRow || column !== merge.startColumn))
}

export function SpreadsheetViewer({ file }: { file: ExcelFileView }) {
  const workbook = useMemo(() => {
    if (!file.sheet) return null
    const raw = isWorkbook(file.sheet) ? file.sheet : legacyWorkbook(file.sheet)
    return evaluateWorkbookFormulas(raw)
  }, [file.sheet])
  const [activeSheet, setActiveSheet] = useState(0)
  const [selected, setSelected] = useState<{ row: number; column: number } | null>(null)

  if (!workbook || workbook.sheets.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-border/60 p-6 text-center text-sm text-muted-foreground">
        Nenhum dado tabular disponível para visualização inline.
      </div>
    )
  }

  const sheet = workbook.sheets[Math.min(activeSheet, workbook.sheets.length - 1)]
  const selectedCell = selected ? sheet.rows[selected.row]?.[selected.column] : undefined
  const selectedReference = selected ? `${columnName(selected.column)}${selected.row + 1}` : ''
  const columnCount = Math.max(sheet.columnWidths.length, ...sheet.rows.map((row) => row.length), 1)

  return (
    <div className="overflow-hidden rounded-xl border border-border/60 bg-background shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-muted/20 px-3 py-2">
        <div className="flex min-w-0 items-center gap-2 text-sm">
          <FileSpreadsheet className="h-4 w-4 shrink-0 text-emerald-500" />
          <span className="truncate font-medium">{file.name}</span>
          <span className="text-xs text-muted-foreground">{sheet.rows.length} linhas × {columnCount} colunas</span>
        </div>
        <div className="flex gap-1">
          {file.downloadUrl && <a href={file.downloadUrl} target="_blank" rel="noopener noreferrer"><Button variant="outline" size="sm" className="h-7 gap-1 text-xs"><Download className="h-3 w-3" /> Baixar</Button></a>}
          {file.externalUrl && <a href={file.externalUrl} target="_blank" rel="noopener noreferrer"><Button variant="ghost" size="sm" className="h-7 gap-1 text-xs"><ExternalLink className="h-3 w-3" /> Abrir</Button></a>}
        </div>
      </div>

      <div className="flex h-9 items-center gap-2 border-b border-border/60 bg-muted/10 px-2 text-xs">
        <span className="flex h-6 w-14 items-center justify-center rounded border bg-background font-mono text-muted-foreground">{selectedReference || '—'}</span>
        <span className="text-muted-foreground">fx</span>
        <div className="min-w-0 flex-1 truncate rounded border bg-background px-2 py-1 font-mono text-foreground/90">
          {selectedCell?.formula || selectedCell?.value || 'Selecione uma célula para visualizar o conteúdo ou a fórmula'}
        </div>
      </div>

      {(workbook.truncated || sheet.truncated) && (
        <div className="flex items-center gap-2 border-b border-amber-500/20 bg-amber-500/10 px-3 py-2 text-xs text-amber-700 dark:text-amber-300">
          <Info className="h-3.5 w-3.5 shrink-0" /> Exibindo os primeiros 1.000 registros e 100 colunas desta planilha.
        </div>
      )}

      <div className="max-h-[34rem] overflow-auto bg-white dark:bg-zinc-950 scrollbar-thin">
        <table className="border-separate border-spacing-0 text-xs" aria-label={`Planilha ${sheet.name}`}>
          <colgroup><col className="w-11" />{Array.from({ length: columnCount }, (_, index) => <col key={index} style={{ width: sheet.columnWidths[index] ?? 112 }} />)}</colgroup>
          <thead className="sticky top-0 z-20">
            <tr>
              <th className="sticky left-0 z-30 h-7 border-b border-r border-border/60 bg-muted px-1 text-center font-medium text-muted-foreground" />
              {Array.from({ length: columnCount }, (_, column) => <th key={column} className="h-7 border-b border-r border-border/60 bg-muted px-1 text-center font-medium text-muted-foreground">{columnName(column)}</th>)}
            </tr>
          </thead>
          <tbody>
            {sheet.rows.map((row, rowIndex) => (
              <tr key={rowIndex} style={{ height: sheet.rowHeights[rowIndex] ?? 24 }}>
                <th className="sticky left-0 z-10 border-b border-r border-border/60 bg-muted px-1 text-center font-medium text-muted-foreground">{rowIndex + 1}</th>
                {Array.from({ length: columnCount }, (_, columnIndex) => {
                  if (isMergedChild(sheet, rowIndex, columnIndex)) return null
                  const cell = row[columnIndex] ?? { value: '' }
                  const merge = mergeAt(sheet, rowIndex, columnIndex)
                  const active = selected?.row === rowIndex && selected?.column === columnIndex
                  return <td key={columnIndex} colSpan={merge ? merge.endColumn - merge.startColumn + 1 : undefined} rowSpan={merge ? merge.endRow - merge.startRow + 1 : undefined} onClick={() => setSelected({ row: rowIndex, column: columnIndex })} title={cell.formula ? `${columnName(columnIndex)}${rowIndex + 1}: ${cell.formula}` : cell.value} style={cellCss(cell)} className={cn('min-w-12 cursor-cell border-b border-r border-border/40 px-2 py-1 align-middle text-foreground outline-none transition-colors hover:bg-emerald-500/10', active && 'relative z-10 ring-2 ring-inset ring-emerald-500')}>
                    {cell.value}
                  </td>
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {workbook.sheets.length > 1 && (
        <div className="flex gap-1 overflow-x-auto border-t border-border/60 bg-muted/20 p-1.5">
          {workbook.sheets.map((tab, index) => <button key={tab.name} onClick={() => { setActiveSheet(index); setSelected(null) }} className={cn('rounded px-3 py-1.5 text-xs transition-colors', index === activeSheet ? 'bg-background font-medium text-foreground shadow-sm' : 'text-muted-foreground hover:bg-background/60')}>
            {tab.name}
          </button>)}
        </div>
      )}
      {file.description && <p className="border-t border-border/60 px-3 py-2 text-xs text-muted-foreground">{file.description}</p>}
    </div>
  )
}
