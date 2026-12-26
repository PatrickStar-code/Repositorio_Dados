import test from 'node:test'
import assert from 'node:assert/strict'
import { serializeProject, serializeProjectCard } from '../src/lib/serializers.ts'

function makeProject(overrides: Record<string, unknown> = {}) {
  const now = new Date('2026-12-01T12:00:00Z')
  const earlier = new Date('2026-11-01T12:00:00Z')
  return {
    id: 'proj-1',
    name: 'Projeto Teste',
    slug: 'projeto-teste',
    summary: 'Resumo',
    description: 'Descricao',
    categoryId: 'cat-1',
    coverImage: null,
    status: 'completed',
    complexity: 'medium',
    isPublic: true,
    isFeatured: false,
    isConfidential: false,
    githubUrl: null,
    demoUrl: null,
    createdAt: earlier,
    updatedAt: now,
    category: {
      id: 'cat-1',
      name: 'Power BI',
      slug: 'power-bi',
      icon: 'bar-chart-3',
      description: 'Dashboards',
      order: 0,
      createdAt: earlier,
      updatedAt: now,
    },
    technologies: [{ technology: { id: 't1', name: 'DAX', slug: 'dax', category: 'bi', color: '#000', createdAt: earlier } }],
    tags: [{ tag: { id: 'g1', name: 'vendas', slug: 'vendas', createdAt: earlier } }],
    activities: [
      { id: 'a1', projectId: 'proj-1', action: 'created', description: 'Criado', createdAt: earlier },
      { id: 'a2', projectId: 'proj-1', action: 'updated', description: 'Atualizado', createdAt: now },
    ],
    apiEndpoints: [
      { id: 'e2', projectId: 'proj-1', name: 'B', method: 'GET', path: '/b', order: 2 },
      { id: 'e1', projectId: 'proj-1', name: 'A', method: 'GET', path: '/a', order: 1 },
    ],
    studyMaterials: [],
    excelFiles: [
      { id: 'x1', projectId: 'proj-1', name: 'Boa', sheetData: JSON.stringify({ version: 1, sheets: [], truncated: false }) },
      { id: 'x2', projectId: 'proj-1', name: 'Corrompida', sheetData: '{json invalido' },
    ],
    powerbiConfig: {
      id: 'pb1',
      projectId: 'proj-1',
      embedUrl: 'https://app.powerbi.com/view?r=123',
      accessType: 'public',
      accessToken: 'super-secret-token',
      description: 'Desc',
      kpis: '[]',
    },
    projectFiles: [],
    ...overrides,
  } as unknown as Parameters<typeof serializeProject>[0]
}

test('serializeProject oculta accessToken de Power BI público para visitantes', () => {
  const result = serializeProject(makeProject(), false)
  assert.ok(result.powerbiConfig)
  assert.equal(result.powerbiConfig.accessToken, null)
})

test('serializeProject mantém accessToken para administrador autenticado', () => {
  const result = serializeProject(makeProject(), true)
  assert.ok(result.powerbiConfig)
  assert.equal(result.powerbiConfig.accessToken, 'super-secret-token')
})

test('serializeProject omite Power BI autenticado por completo para visitantes', () => {
  const base = makeProject()
  const authEmbed = makeProject({
    powerbiConfig: { ...base.powerbiConfig!, accessType: 'authenticated' },
  })
  assert.equal(serializeProject(authEmbed, false).powerbiConfig, null)
  assert.equal(serializeProject(authEmbed, true).powerbiConfig?.accessToken, 'super-secret-token')
})

test('serializeProject ordena endpoints e atividades e tolera sheetData inválido', () => {
  const result = serializeProject(makeProject(), false)
  assert.deepEqual(
    result.apiEndpoints.map((e) => e.id),
    ['e1', 'e2'],
  )
  assert.deepEqual(
    result.recentActivity.map((a) => a.id),
    ['a2', 'a1'],
  )
  assert.equal(result.activityCount, 2)
  assert.deepEqual(result.excelFiles[0].sheet, { version: 1, sheets: [], truncated: false })
  assert.equal(result.excelFiles[1].sheet, null)
})

test('serializeProjectCard achata tecnologias e tags', () => {
  const card = serializeProjectCard(makeProject())
  assert.deepEqual(card.technologies.map((t) => t.name), ['DAX'])
  assert.deepEqual(card.tags.map((t) => t.name), ['vendas'])
  assert.equal(card.category.slug, 'power-bi')
})
