import test from 'node:test'
import assert from 'node:assert/strict'
import {
  extractPowerBiEmbedUrl,
  isListableCodePath,
  parseGitHubRepoUrl,
  parseNotebookCells,
} from '../src/lib/github.ts'

test('parseGitHubRepoUrl aceita URLs válidas do GitHub e rejeita hosts externos', () => {
  assert.deepEqual(parseGitHubRepoUrl('https://github.com/PatrickStar-code/meu-repo.git'), {
    owner: 'PatrickStar-code',
    repo: 'meu-repo',
    branch: undefined,
    repoUrl: 'https://github.com/PatrickStar-code/meu-repo',
  })
  assert.deepEqual(parseGitHubRepoUrl('https://github.com/org/proj/tree/develop'), {
    owner: 'org',
    repo: 'proj',
    branch: 'develop',
    repoUrl: 'https://github.com/org/proj',
  })
  assert.equal(parseGitHubRepoUrl('https://evil.example.com/a/b'), null)
  assert.equal(parseGitHubRepoUrl('http://127.0.0.1/a/b'), null)
  assert.equal(parseGitHubRepoUrl(''), null)
})

test('isListableCodePath filtra códigos/notebooks e ignora diretórios de build e lockfiles', () => {
  assert.equal(isListableCodePath('notebooks/analise.ipynb'), true)
  assert.equal(isListableCodePath('src/pipeline.py'), true)
  assert.equal(isListableCodePath('queries/relatorio.sql'), true)
  assert.equal(isListableCodePath('Dockerfile'), true)
  assert.equal(isListableCodePath('node_modules/pkg/index.js'), false)
  assert.equal(isListableCodePath('package-lock.json'), false)
  assert.equal(isListableCodePath('assets/banner.png'), false)
})

test('parseNotebookCells extrai células markdown, código e saídas de texto', () => {
  const ipynb = JSON.stringify({
    cells: [
      { cell_type: 'markdown', source: ['# Análise\n', 'Resumo'] },
      {
        cell_type: 'code',
        execution_count: 1,
        source: ['print(42)'],
        outputs: [{ output_type: 'stream', text: ['42\n'] }],
      },
    ],
  })
  const cells = parseNotebookCells(ipynb)
  assert.ok(cells)
  assert.equal(cells.length, 2)
  assert.equal(cells[0].type, 'markdown')
  assert.equal(cells[0].source, '# Análise\nResumo')
  assert.equal(cells[1].type, 'code')
  assert.equal(cells[1].executionCount, 1)
  assert.deepEqual(cells[1].outputs, ['42\n'])
})

test('extractPowerBiEmbedUrl aceita URL pura ou snippet iframe completo', () => {
  assert.equal(
    extractPowerBiEmbedUrl('https://app.powerbi.com/view?r=abc123'),
    'https://app.powerbi.com/view?r=abc123',
  )
  assert.equal(
    extractPowerBiEmbedUrl('<iframe title="Relatorio" src="https://app.powerbi.com/view?r=xyz" frameborder="0"></iframe>'),
    'https://app.powerbi.com/view?r=xyz',
  )
})
