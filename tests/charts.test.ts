import test from 'node:test'
import assert from 'node:assert/strict'
import { buildDonutGeometry, getCategoryBarChartConfig } from '../src/lib/charts.ts'

const COLORS = {
  completed: '#34d399',
  in_progress: '#38bdf8',
  paused: '#fbbf24',
  planned: '#a78bfa',
}

test('buildDonutGeometry retorna empty sem divisão por zero quando total é 0', () => {
  const geo = buildDonutGeometry(
    [
      { name: 'Concluídos', value: 0, status: 'completed' },
      { name: 'Em andamento', value: 0, status: 'in_progress' },
    ],
    0,
    COLORS,
  )
  assert.deepEqual(geo, { kind: 'empty' })
})

test('buildDonutGeometry retorna full-circle quando há apenas 1 projeto (100% em um status)', () => {
  const geo = buildDonutGeometry(
    [
      { name: 'Concluídos', value: 1, status: 'completed' },
      { name: 'Em andamento', value: 0, status: 'in_progress' },
      { name: 'Pausados', value: 0, status: 'paused' },
      { name: 'Planejados', value: 0, status: 'planned' },
    ],
    1,
    COLORS,
  )
  assert.deepEqual(geo, {
    kind: 'full-circle',
    status: 'completed',
    name: 'Concluídos',
    value: 1,
    color: '#34d399',
  })
})

test('buildDonutGeometry gera arcos válidos e sem NaN para múltiplos projetos', () => {
  const geo = buildDonutGeometry(
    [
      { name: 'Concluídos', value: 3, status: 'completed' },
      { name: 'Em andamento', value: 1, status: 'in_progress' },
      { name: 'Pausados', value: 0, status: 'paused' },
      { name: 'Planejados', value: 2, status: 'planned' },
    ],
    6,
    COLORS,
  )
  assert.equal(geo.kind, 'segments')
  if (geo.kind === 'segments') {
    assert.equal(geo.segments.length, 3)
    for (const seg of geo.segments) {
      assert.equal(seg.path.includes('NaN'), false)
      assert.ok(seg.path.startsWith('M66,66 L'))
    }
  }
})

test('getCategoryBarChartConfig trata 0, 1 e múltiplas categorias', () => {
  const empty = getCategoryBarChartConfig([])
  assert.equal(empty.isEmpty, true)
  assert.equal(empty.isSingle, false)
  assert.equal(empty.yAxisMax, 1)

  const single = getCategoryBarChartConfig([
    { name: 'Excel e Planilhas', slug: 'excel', icon: 'table', count: 1 },
  ])
  assert.equal(single.isEmpty, false)
  assert.equal(single.isSingle, true)
  assert.equal(single.yAxisMax, 1)

  const multi = getCategoryBarChartConfig([
    { name: 'Excel e Planilhas', slug: 'excel', icon: 'table', count: 4 },
    { name: 'Power BI', slug: 'powerbi', icon: 'bar-chart-3', count: 2 },
  ])
  assert.equal(multi.isEmpty, false)
  assert.equal(multi.isSingle, false)
  assert.equal(multi.yAxisMax, 4)
})
