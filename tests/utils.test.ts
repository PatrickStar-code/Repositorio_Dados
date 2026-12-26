import test from 'node:test'
import assert from 'node:assert/strict'
import { cn } from '../src/lib/utils.ts'

test('cn mescla classes e resolve conflitos do Tailwind', () => {
  assert.equal(cn('px-2 py-1', 'px-4'), 'py-1 px-4')
  assert.equal(cn('text-sm', false && 'hidden', undefined, 'font-medium'), 'text-sm font-medium')
})
