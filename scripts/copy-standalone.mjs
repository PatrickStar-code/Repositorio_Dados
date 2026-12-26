import { cpSync, existsSync } from 'node:fs'
import path from 'node:path'

const root = process.cwd()
const standaloneDir = path.join(root, '.next', 'standalone')

if (!existsSync(standaloneDir)) {
  console.error('Diretório .next/standalone não encontrado. Execute "next build" primeiro.')
  process.exit(1)
}

const staticSrc = path.join(root, '.next', 'static')
const staticDest = path.join(standaloneDir, '.next', 'static')
if (existsSync(staticSrc)) {
  cpSync(staticSrc, staticDest, { recursive: true })
}

const publicSrc = path.join(root, 'public')
const publicDest = path.join(standaloneDir, 'public')
if (existsSync(publicSrc)) {
  cpSync(publicSrc, publicDest, { recursive: true })
}

console.log('Assets estáticos copiados para .next/standalone.')
