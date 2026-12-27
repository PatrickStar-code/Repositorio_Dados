import test from 'node:test'
import assert from 'node:assert/strict'
import { adminLoginSchema, powerBiFormSchema, projectFormSchema, PROJECT_FORM_DEFAULTS } from '../src/lib/schemas.ts'

test('projectFormSchema valida campos obrigatórios e URLs opcionais', () => {
  const empty = projectFormSchema.safeParse(PROJECT_FORM_DEFAULTS)
  assert.equal(empty.success, false)

  const invalidUrl = projectFormSchema.safeParse({
    ...PROJECT_FORM_DEFAULTS,
    name: 'Projeto',
    summary: 'Resumo',
    description: 'Descrição',
    categoryId: 'cat-1',
    githubUrl: 'ftp://invalido.com',
  })
  assert.equal(invalidUrl.success, false)

  const valid = projectFormSchema.safeParse({
    ...PROJECT_FORM_DEFAULTS,
    name: '  Dashboard Comercial  ',
    summary: '  Resumo  ',
    description: '  Detalhes  ',
    categoryId: 'cat-1',
    githubUrl: 'https://github.com/org/repo',
  })
  assert.equal(valid.success, true)
  if (valid.success) {
    assert.equal(valid.data.name, 'Dashboard Comercial')
    assert.equal(valid.data.githubUrl, 'https://github.com/org/repo')
  }
})

test('powerBiFormSchema extrai URL de iframe e valida JSON de KPIs', () => {
  const ok = powerBiFormSchema.safeParse({
    embedUrl: '<iframe src="https://app.powerbi.com/view?r=123"></iframe>',
    accessType: 'public',
    description: '',
    kpis: '[{"label":"Receita","value":"R$ 1M"}]',
  })
  assert.equal(ok.success, true)
  if (ok.success) {
    assert.equal(ok.data.embedUrl, 'https://app.powerbi.com/view?r=123')
  }

  const badKpis = powerBiFormSchema.safeParse({
    embedUrl: 'https://app.powerbi.com/view?r=123',
    accessType: 'public',
    description: '',
    kpis: '{invalido',
  })
  assert.equal(badKpis.success, false)
})

test('adminLoginSchema exige usuário e senha', () => {
  assert.equal(adminLoginSchema.safeParse({ username: ' ', password: '' }).success, false)
  assert.equal(adminLoginSchema.safeParse({ username: 'admin', password: 'secret' }).success, true)
})
