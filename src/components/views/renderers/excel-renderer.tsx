'use client'

import { useState } from 'react'
import type { ProjectDetail, ExcelFileView } from '@/lib/types'
import { SpreadsheetViewer } from './spreadsheet-viewer'
import { api } from '@/lib/api-client'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { TableIcon, Upload, FileSpreadsheet, Loader2, Plus, Trash2 } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

export function ExcelRenderer({ project, canEdit }: { project: ProjectDetail; canEdit: boolean }) {
  const [files, setFiles] = useState<ExcelFileView[]>(project.excelFiles)
  const [uploading, setUploading] = useState(false)
  const { toast } = useToast()

  const onUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const res = await api.upload(file, project.id, file.name.replace(/\.[^.]+$/, ''))
      const created = await api.excel.create(project.id, {
        name: res.file.name,
        fileName: res.file.fileName,
        sheet: res.file.workbook,
        rowCount: res.file.rowCount,
      })
      // refetch the file with id — create returns minimal, so re-fetch project excel files
      const refreshed = await fetch(`/api/projects/${project.id}/excel`).then((r) => r.json())
      setFiles(refreshed.files)
      toast({ title: 'Planilha adicionada', description: `${res.file.rowCount} linhas importadas.` })
    } catch (err) {
      toast({
        title: 'Erro no upload',
        description: err instanceof Error ? err.message : 'Falha ao processar arquivo.',
        variant: 'destructive',
      })
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  const onDelete = async (id: string) => {
    try {
      await api.excel.delete(project.id, id)
      setFiles((f) => f.filter((x) => x.id !== id))
      toast({ title: 'Planilha removida' })
    } catch {
      toast({ title: 'Erro ao remover', variant: 'destructive' })
    }
  }

  const onAddExternal = async () => {
    const url = window.prompt('URL da planilha externa (Google Sheets publicado, Office Online, etc.):')
    if (!url) return
    const name = window.prompt('Nome da planilha:') || 'Planilha externa'
    try {
      await api.excel.create(project.id, { name, externalUrl: url })
      const refreshed = await fetch(`/api/projects/${project.id}/excel`).then((r) => r.json())
      setFiles(refreshed.files)
      toast({ title: 'Planilha externa adicionada' })
    } catch {
      toast({ title: 'Erro ao adicionar', variant: 'destructive' })
    }
  }

  return (
    <div className="space-y-4">
      {canEdit && (
        <Card className="border-dashed border-border/60 bg-card/40 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h4 className="text-sm font-semibold text-foreground">Adicionar planilha</h4>
              <p className="text-xs text-muted-foreground">
                Envie um arquivo XLSX ou CSV para visualização inline, ou incorpore uma planilha externa.
              </p>
            </div>
            <div className="flex gap-2">
              <label>
                <input type="file" accept=".xlsx,.xls,.csv,.tsv" onChange={onUpload} className="hidden" />
                <Button variant="outline" size="sm" className="gap-1.5 cursor-pointer" disabled={uploading} asChild>
                  <span>
                    {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
                    Enviar arquivo
                  </span>
                </Button>
              </label>
              <Button variant="ghost" size="sm" className="gap-1.5" onClick={onAddExternal}>
                <Plus className="h-3.5 w-3.5" /> Link externo
              </Button>
            </div>
          </div>
        </Card>
      )}

      {files.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border/60 p-8 text-center">
          <FileSpreadsheet className="mx-auto h-8 w-8 text-muted-foreground/40" />
          <p className="mt-2 text-sm font-medium text-foreground">Nenhuma planilha vinculada</p>
          <p className="text-xs text-muted-foreground">
            {canEdit ? 'Adicione um arquivo XLSX/CSV ou um link externo.' : 'Este projeto ainda não disponibilizou planilhas.'}
          </p>
        </div>
      ) : files.length === 1 ? (
        <div className="space-y-3">
          <SpreadsheetViewer file={files[0]} />
          {canEdit && (
            <div className="flex justify-end">
              <Button variant="ghost" size="sm" className="gap-1.5 text-destructive" onClick={() => onDelete(files[0].id)}>
                <Trash2 className="h-3.5 w-3.5" /> Remover planilha
              </Button>
            </div>
          )}
        </div>
      ) : (
        <Tabs defaultValue={files[0].id}>
          <TabsList className="flex h-auto w-full flex-wrap gap-1 bg-muted/40 p-1">
            {files.map((f) => (
              <TabsTrigger
                key={f.id}
                value={f.id}
                className="gap-1.5 data-[state=active]:bg-background data-[state=active]:shadow-sm"
              >
                <TableIcon className="h-3.5 w-3.5" />
                <span className="max-w-[12rem] truncate">{f.name}</span>
              </TabsTrigger>
            ))}
          </TabsList>
          {files.map((f) => (
            <TabsContent key={f.id} value={f.id} className="mt-3 space-y-3">
              <SpreadsheetViewer file={f} />
              {canEdit && (
                <div className="flex justify-end">
                  <Button variant="ghost" size="sm" className="gap-1.5 text-destructive" onClick={() => onDelete(f.id)}>
                    <Trash2 className="h-3.5 w-3.5" /> Remover
                  </Button>
                </div>
              )}
            </TabsContent>
          ))}
        </Tabs>
      )}
    </div>
  )
}
