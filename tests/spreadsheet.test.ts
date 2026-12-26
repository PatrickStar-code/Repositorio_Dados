import test from 'node:test'
import assert from 'node:assert/strict'
import * as XLSX from 'xlsx'
import { parseSpreadsheet } from '../src/lib/spreadsheet.ts'

function workbookToArrayBuffer(wb: XLSX.WorkBook): ArrayBuffer {
  const out = XLSX.write(wb, { type: 'array', bookType: 'xlsx' }) as ArrayBuffer
  return out
}

test('parseSpreadsheet lê valores, fórmulas e células mescladas', () => {
  const wb = XLSX.utils.book_new()
  const ws = XLSX.utils.aoa_to_sheet([
    ['Item', 'Valor'],
    ['A', 10],
    ['B', 20],
    ['Total', null],
  ])
  ws['B4'] = { t: 'n', v: 30, f: 'SUM(B2:B3)' }
  ws['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 1 } }]
  XLSX.utils.book_append_sheet(wb, ws, 'Resumo')

  const parsed = parseSpreadsheet(workbookToArrayBuffer(wb))
  assert.equal(parsed.version, 1)
  assert.equal(parsed.truncated, false)
  assert.equal(parsed.sheets.length, 1)
  assert.equal(parsed.sheets[0].name, 'Resumo')
  assert.equal(parsed.sheets[0].rows[0][0].value, 'Item')
  assert.equal(parsed.sheets[0].rows[3][1].value, '30')
  assert.equal(parsed.sheets[0].rows[3][1].formula, '=SUM(B2:B3)')
  assert.deepEqual(parsed.sheets[0].merges, [
    { startRow: 0, startColumn: 0, endRow: 0, endColumn: 1 },
  ])
})

test('parseSpreadsheet trunca planilhas acima de 1000 linhas com aviso', () => {
  const wb = XLSX.utils.book_new()
  const data = Array.from({ length: 1_005 }, (_, i) => [`linha-${i + 1}`])
  const ws = XLSX.utils.aoa_to_sheet(data)
  XLSX.utils.book_append_sheet(wb, ws, 'Grande')

  const parsed = parseSpreadsheet(workbookToArrayBuffer(wb))
  assert.equal(parsed.truncated, true)
  assert.equal(parsed.sheets[0].truncated, true)
  assert.equal(parsed.sheets[0].rows.length, 1_000)
})
