import test from 'node:test'
import assert from 'node:assert/strict'
import * as XLSX from 'xlsx'
import { evaluateWorkbookFormulas, parseNumericValue } from '../src/lib/spreadsheet-formulas.ts'
import { parseSpreadsheet } from '../src/lib/spreadsheet.ts'
import type { SpreadsheetWorkbook } from '../src/lib/types.ts'

test('parseNumericValue interpreta moedas US, PT-BR e porcentagens', () => {
  assert.equal(parseNumericValue('R$ 12,500.00')?.value, 12500)
  assert.equal(parseNumericValue('R$ 12.500,50')?.value, 12500.5)
  assert.equal(parseNumericValue('25%')?.value, 0.25)
  assert.equal(parseNumericValue('texto'), null)
})

test('evaluateWorkbookFormulas calcula SUM/SOMA, intervalos e fórmulas encadeadas (cenário vendas_trimestrais)', () => {
  const wb: SpreadsheetWorkbook = {
    version: 1,
    truncated: false,
    sheets: [
      {
        name: 'Vendas',
        columnWidths: [140, 120, 120, 120],
        rowHeights: [24, 24, 24, 24],
        merges: [],
        truncated: false,
        rows: [
          [{ value: 'Produto' }, { value: 'T1' }, { value: 'T2' }, { value: 'Total anual' }],
          [
            { value: 'Notebook' },
            { value: 'R$ 12,500.00' },
            { value: 'R$ 14,800.00' },
            { value: '0', formula: '=SUM(B2:C2)' },
          ],
          [
            { value: 'Monitor' },
            { value: 'R$ 6,800.00' },
            { value: 'R$ 7,200.00' },
            { value: '0', formula: '=SOMA(B3:C3)' },
          ],
          [
            { value: 'TOTAL' },
            { value: '0', formula: '=SUM(B2:B3)' },
            { value: '0', formula: '=SUM(C2:C3)' },
            { value: '0', formula: '=SUM(D2:D3)' },
          ],
        ],
      },
    ],
  }

  const evaluated = evaluateWorkbookFormulas(wb)
  const rows = evaluated.sheets[0].rows
  assert.equal(rows[1][3].value, 'R$ 27,300.00')
  assert.equal(rows[2][3].value, 'R$ 14,000.00')
  assert.equal(rows[3][1].value, 'R$ 19,300.00')
  assert.equal(rows[3][2].value, 'R$ 22,000.00')
  assert.equal(rows[3][3].value, 'R$ 41,300.00')
  assert.equal(rows[3][3].formula, '=SUM(D2:D3)')
})

test('evaluateWorkbookFormulas suporta AVERAGE/MEDIA, MIN, MAX, IF/SE, aritmética e protege contra ciclos', () => {
  const wb: SpreadsheetWorkbook = {
    version: 1,
    truncated: false,
    sheets: [
      {
        name: 'Calc',
        columnWidths: [100, 100],
        rowHeights: [24, 24, 24, 24, 24, 24],
        merges: [],
        truncated: false,
        rows: [
          [{ value: '10' }, { value: '0', formula: '=AVERAGE(A1:A3)' }],
          [{ value: '20' }, { value: '0', formula: '=MIN(A1:A3)+MAX(A1:A3)' }],
          [{ value: '30' }, { value: '0', formula: '=SE(A3>20;"Alto";"Baixo")' }],
          [{ value: '0', formula: '=A5+1' }, { value: '0', formula: '=A1/0' }],
          [{ value: '0', formula: '=A4+1' }, { value: '' }],
        ],
      },
    ],
  }

  const evaluated = evaluateWorkbookFormulas(wb)
  const rows = evaluated.sheets[0].rows
  assert.equal(rows[0][1].value, '20')
  assert.equal(rows[1][1].value, '40')
  assert.equal(rows[2][1].value, 'Alto')
  assert.equal(rows[3][0].value, '#CIRC!')
  assert.equal(rows[3][1].value, '#DIV/0!')
})

test('parseSpreadsheet calcula fórmulas sem valor em cache ao importar XLSX', () => {
  const wb = XLSX.utils.book_new()
  const ws = XLSX.utils.aoa_to_sheet([
    ['Item', 'Qtd'],
    ['A', 15],
    ['B', 25],
    ['Total', 0],
  ])
  ws['B4'] = { t: 'n', v: 0, f: 'SUM(B2:B3)' }
  XLSX.utils.book_append_sheet(wb, ws, 'Resumo')

  const buffer = XLSX.write(wb, { type: 'array', bookType: 'xlsx' }) as ArrayBuffer
  const parsed = parseSpreadsheet(buffer)
  assert.equal(parsed.sheets[0].rows[3][1].value, '40')
  assert.equal(parsed.sheets[0].rows[3][1].formula, '=SUM(B2:B3)')
})
