import test from 'node:test'
import assert from 'node:assert/strict'
import { slugify, normalizeUniqueNames } from '../src/lib/slug.ts'
import { applyUpsertProject, applyRemoveProject, type AdminCollections } from '../src/lib/admin-state.ts'
import type { ProjectCard } from '../src/lib/types.ts'

function makeCard(overrides: Partial<ProjectCard> = {}): ProjectCard {
  return {
    id: 'p1',
    name: 'Projeto A',
    slug: 'projeto-a',
    summary: 'Resumo',
    categoryId: 'c1',
    category: { id: 'c1', name: 'Excel', slug: 'excel', icon: 'table' },
    coverImage: null,
    status: 'completed',
    complexity: 'medium',
    isPublic: true,
    isFeatured: false,
    isConfidential: false,
    githubUrl: null,
    demoUrl: null,
    createdAt: '2026-12-01T00:00:00Z',
    updatedAt: '2026-12-01T00:00:00Z',
    technologies: [{ id: 't1', name: 'Excel', slug: 'excel', color: '#217346' }],
    tags: [{ id: 'g1', name: 'Dashboard', slug: 'dashboard' }],
    ...overrides,
  }
}

test('normalizeUniqueNames remove vazios e deduplica por slug', () => {
  assert.deepEqual(normalizeUniqueNames([' SQL ', 'sql', 'Power BI', '', '   ', 123, 'power-bi']), [
    { name: 'SQL', slug: 'sql' },
    { name: 'Power BI', slug: 'power-bi' },
  ])
  assert.equal(slugify('Análise Exploratória'), 'analise-exploratoria')
})

test('applyUpsertProject insere projeto, atualiza contadores e inclui novas techs/tags', () => {
  const initial: AdminCollections = {
    projects: [],
    categories: [{ id: 'c1', name: 'Excel', slug: 'excel', icon: 'table', description: null, order: 1, projectCount: 0 }],
    technologies: [{ id: 't1', name: 'Excel', slug: 'excel', color: '#217346', projectCount: 0 }],
    tags: [],
  }
  const next = applyUpsertProject(
    initial,
    makeCard({
      technologies: [
        { id: 't1', name: 'Excel', slug: 'excel', color: '#217346' },
        { id: 't2', name: 'DAX', slug: 'dax', color: '#F2C811' },
      ],
    }),
  )
  assert.equal(next.projects.length, 1)
  assert.equal(next.categories[0].projectCount, 1)
  assert.equal(next.technologies.find((t) => t.id === 't1')?.projectCount, 1)
  assert.equal(next.technologies.find((t) => t.id === 't2')?.projectCount, 1)
  assert.equal(next.tags.find((t) => t.id === 'g1')?.projectCount, 1)
})

test('applyUpsertProject ao trocar categoria ajusta contadores corretamente', () => {
  const card = makeCard()
  const initial: AdminCollections = {
    projects: [card],
    categories: [
      { id: 'c1', name: 'Excel', slug: 'excel', icon: 'table', description: null, order: 1, projectCount: 1 },
      { id: 'c2', name: 'Python', slug: 'python', icon: 'code', description: null, order: 2, projectCount: 0 },
    ],
    technologies: [{ id: 't1', name: 'Excel', slug: 'excel', color: '#217346', projectCount: 1 }],
    tags: [{ id: 'g1', name: 'Dashboard', slug: 'dashboard', projectCount: 1 }],
  }
  const updated = applyUpsertProject(initial, {
    ...card,
    categoryId: 'c2',
    category: { id: 'c2', name: 'Python', slug: 'python', icon: 'code' },
  })
  assert.equal(updated.categories.find((c) => c.id === 'c1')?.projectCount, 0)
  assert.equal(updated.categories.find((c) => c.id === 'c2')?.projectCount, 1)
  assert.equal(updated.technologies[0].projectCount, 1)
  assert.equal(updated.tags[0].projectCount, 1)
})

test('applyRemoveProject remove projeto e decrementa contadores', () => {
  const card = makeCard()
  const initial: AdminCollections = {
    projects: [card],
    categories: [{ id: 'c1', name: 'Excel', slug: 'excel', icon: 'table', description: null, order: 1, projectCount: 1 }],
    technologies: [{ id: 't1', name: 'Excel', slug: 'excel', color: '#217346', projectCount: 1 }],
    tags: [{ id: 'g1', name: 'Dashboard', slug: 'dashboard', projectCount: 1 }],
  }
  const after = applyRemoveProject(initial, 'p1')
  assert.equal(after.projects.length, 0)
  assert.equal(after.categories[0].projectCount, 0)
  assert.equal(after.technologies[0].projectCount, 0)
  assert.equal(after.tags[0].projectCount, 0)
})
