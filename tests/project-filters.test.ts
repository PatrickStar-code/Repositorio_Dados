import test from 'node:test'
import assert from 'node:assert/strict'
import {
  applyLocalFilters,
  canFilterLocally,
  normalizeProjectParams,
  projectsKey,
} from '../src/lib/project-filters.ts'
import { publicCacheHeaders } from '../src/lib/http-cache.ts'
import type { ProjectCard } from '../src/lib/types.ts'

function card(overrides: Partial<ProjectCard> & { id: string }): ProjectCard {
  return {
    name: 'Projeto',
    slug: overrides.id,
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
    technologies: [],
    tags: [],
    ...overrides,
  }
}

const LIST: ProjectCard[] = [
  card({ id: 'a', isFeatured: true, technologies: [{ id: 't1', name: 'DAX', slug: 'dax', color: null }] }),
  card({ id: 'b', status: 'in_progress', category: { id: 'c2', name: 'Python', slug: 'python', icon: 'code' } }),
  card({ id: 'c', status: 'paused', category: { id: 'c2', name: 'Python', slug: 'python', icon: 'code' } }),
]

test('normalizeProjectParams descarta vazios e "all" e projectsKey é estável', () => {
  assert.deepEqual(normalizeProjectParams({ category: 'all', status: '', search: '  sql ' }), { search: 'sql' })
  assert.equal(projectsKey({ category: 'all' }), projectsKey({}))
  assert.equal(projectsKey({ status: 'paused', category: 'python' }), projectsKey({ category: 'python', status: 'paused' }))
})

test('canFilterLocally só permite filtros sem busca textual', () => {
  assert.equal(canFilterLocally({ category: 'python' }), true)
  assert.equal(canFilterLocally({ category: 'python', search: 'abc' }), false)
})

test('applyLocalFilters replica categoria, destaque, status e tecnologia do servidor', () => {
  assert.deepEqual(applyLocalFilters(LIST, {}).map((p) => p.id), ['a', 'b', 'c'])
  assert.deepEqual(applyLocalFilters(LIST, { category: 'python' }).map((p) => p.id), ['b', 'c'])
  assert.deepEqual(applyLocalFilters(LIST, { category: 'featured' }).map((p) => p.id), ['a'])
  assert.deepEqual(applyLocalFilters(LIST, { status: 'paused' }).map((p) => p.id), ['c'])
  assert.deepEqual(applyLocalFilters(LIST, { technology: 'dax' }).map((p) => p.id), ['a'])
  assert.deepEqual(applyLocalFilters(LIST, { category: 'python', status: 'completed' }), [])
})

test('publicCacheHeaders nunca compartilha respostas autenticadas', () => {
  assert.equal(publicCacheHeaders(true)['Cache-Control'], 'private, no-store')
  const anon = publicCacheHeaders(false, 30, 120)
  assert.equal(anon['Cache-Control'], 'public, s-maxage=30, stale-while-revalidate=120')
  assert.equal(anon.Vary, 'Cookie')
})
