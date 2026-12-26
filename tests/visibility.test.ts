import test from 'node:test'
import assert from 'node:assert/strict'
import { canReadProject, publicProjectWhere } from '../src/lib/visibility.ts'

test('publicProjectWhere exige projeto público e não confidencial', () => {
  assert.deepEqual(publicProjectWhere, {
    isPublic: true,
    isConfidential: false,
  })
})

test('canReadProject bloqueia projetos confidenciais ou privados para visitantes', () => {
  assert.equal(canReadProject({ isPublic: true, isConfidential: false }, false), true)
  assert.equal(canReadProject({ isPublic: true, isConfidential: true }, false), false)
  assert.equal(canReadProject({ isPublic: false, isConfidential: false }, false), false)
  assert.equal(canReadProject({ isPublic: false, isConfidential: true }, false), false)
})

test('canReadProject libera qualquer projeto para administrador autenticado', () => {
  assert.equal(canReadProject({ isPublic: true, isConfidential: false }, true), true)
  assert.equal(canReadProject({ isPublic: true, isConfidential: true }, true), true)
  assert.equal(canReadProject({ isPublic: false, isConfidential: false }, true), true)
  assert.equal(canReadProject({ isPublic: false, isConfidential: true }, true), true)
})
