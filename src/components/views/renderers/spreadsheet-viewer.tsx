'use client'

import { useMemo, useState } from 'react'
import type { SheetData, ExcelFileView } from '@/lib/types'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { TableIcon, Search, ChevronLeft, ChevronRight, Download, ExternalLink } from 'lucide-react'
import { cn } from '@/lib/utils'

const PAGE_SIZE = 12

export function SpreadsheetViewer({ file }: { file: ExcelFileView }) {
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(0)

  const sheet = file.sheet
  const filteredRows = useMemo(() => {
    if (!sheet) return []
    if (!query.trim()) return sheet.rows
    const q = query.toLowerCase()
    return sheet.rows.filter((row) => row.some((cell) => cell.toLowerCase().includes(q)))
  }, [sheet, query])

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages - 1)
  const pageRows = filteredRows.slice(currentPage * PAGE_SIZE, currentPage * PAGE_SIZE + PAGE_SIZE)

  if (!sheet) {
    return (
      <div className="rounded-lg border border-dashed border-border/60 p-6 text-center text-sm text-muted-foreground">
        Nenhum dado tabular disponível para visualização inline.
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {/* Toolbar */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 text-sm">
          <TableIcon className="h-4 w-4 text-primary" />
          <span className="font-medium text-foreground">{file.name}</span>
          <span className="text-xs text-muted-foreground">· {filteredRows.length} linhas × {sheet.columns.length} colunas</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                setPage(0)
              }}
              placeholder="Filtrar dados..."
              className="h-8 w-40 pl-8 text-xs"
            />
          </div>
          {file.downloadUrl && (
            <a href={file.downloadUrl} target="_blank" rel="noopener noreferrer">
              <Button variant="outline" size="sm" className="h-8 gap-1.5 text-xs">
                <Download className="h-3.5 w-3.5" /> Baixar
              </Button>
            </a>
          )}
          {file.externalUrl && (
            <a href={file.externalUrl} target="_blank" rel="noopener noreferrer">
              <Button variant="ghost" size="sm" className="h-8 gap-1.5 text-xs">
                <ExternalLink className="h-3.5 w-3.5" /> Abrir
              </Button>
            </a>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-lg border border-border/60">
        <div className="max-h-96 overflow-auto scrollbar-thin">
          <table className="w-full border-collapse text-xs">
            <thead className="sticky top-0 z-10">
              <tr className="bg-muted/60 backdrop-blur">
                <th className="border-b border-border/60 px-2 py-2 text-left font-semibold text-muted-foreground w-8">
                  #
                </th>
                {sheet.columns.map((col, i) => (
                  <th
                    key={i}
                    className="whitespace-nowrap border-b border-l border-border/40 px-3 py-2 text-left font-semibold text-foreground"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {pageRows.map((row, ri) => (
                <tr key={ri} className={cn('transition-colors hover:bg-primary/5', ri % 2 === 1 && 'bg-muted/20')}>
                  <td className="border-b border-border/40 px-2 py-1.5 text-muted-foreground/60 tabular-nums">
                    {currentPage * PAGE_SIZE + ri + 1}
                  </td>
                  {row.map((cell, ci) => (
                    <td
                      key={ci}
                      className="whitespace-nowrap border-b border-l border-border/40 px-3 py-1.5 text-foreground/90"
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
              {pageRows.length === 0 && (
                <tr>
                  <td colSpan={sheet.columns.length + 1} className="px-3 py-8 text-center text-muted-foreground">
                    Nenhum resultado para o filtro.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>
            Página {currentPage + 1} de {totalPages}
          </span>
          <div className="flex gap-1">
            <Button
              variant="outline"
              size="sm"
              className="h-7 px-2"
              disabled={currentPage === 0}
              onClick={() => setPage((p) => Math.max(0, p - 1))}
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="h-7 px-2"
              disabled={currentPage >= totalPages - 1}
              onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      )}

      {file.description && <p className="text-xs text-muted-foreground">{file.description}</p>}
    </div>
  )
}
