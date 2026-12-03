'use client'

import { useNav } from '@/store/nav'
import { ExternalLink } from 'lucide-react'
import { useEffect, useState } from 'react'

// Starfish mascot sprite (pixel art via box-shadow)
function StarfishMascot({ scale = 3 }: { scale?: number }) {
  const [html, setHtml] = useState('')

  useEffect(() => {
    const STAR = [
      '......c......',
      '......c......',
      '.....ccc.....',
      'c....ccc....c',
      'cc..ccccc..cc',
      'ccccccccccccc',
      'ccccccccccccc',
      '.ccwkccwkccc.',
      '.ccccccccccc.',
      '..ccccccccc..',
      '..ccccccccc..',
      '.ccc.....ccc.',
      '.cc.......cc.',
    ]
    const PAL = { c: '#FF7F50', d: '#B23A16', w: '#FFFFFF', k: '#0B1E2E' }
    const s = scale
    const box: string[] = []
    STAR.forEach((row, y) => {
      [...row].forEach((ch, x) => {
        const col = PAL[ch as keyof typeof PAL]
        if (!col) return
        box.push(`${(x + 1) * s}px ${(y + 1) * s}px 0 0 ${col}`)
      })
    })
    const d = document.createElement('i')
    d.style.boxShadow = box.join(',')
    const w = Math.max(...STAR.map(r => r.length))
    const h = STAR.length
    const wrap = document.createElement('span')
    wrap.className = 'sprite'
    wrap.style.width = `${w * s}px`
    wrap.style.height = `${h * s}px`
    d.style.width = `${s}px`
    d.style.height = `${s}px`
    d.style.left = `${-s}px`
    d.style.top = `${-s}px`
    wrap.appendChild(d)
    setHtml(wrap.outerHTML)
  }, [scale])

  return <span dangerouslySetInnerHTML={{ __html: html }} />
}

export function Footer() {
  const { go } = useNav()
  return (
    <footer className="foot mt-auto flex items-center gap-4 flex-wrap px-4 py-6 md:px-6">
      <StarfishMascot scale={3} />
      <div className="flex flex-col">
        <span className="foot-name">Feito por Patrick da Silva Almeida — <b>PatrickData</b></span>
        <span className="foot-sub">© 2026 · Conectado aos universos PatrickStarCode e 8bits Portfólio</span>
      </div>
      <div className="foot-links ml-auto flex gap-4">
        <a
          href="https://patrickstarcode.vercel.app/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
        >
          <ExternalLink className="h-3.5 w-3.5" /> PatrickStarCode
        </a>
        <a
          href="https://8bits-portifolio.vercel.app/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
        >
          <ExternalLink className="h-3.5 w-3.5" /> 8bits Portfólio
        </a>
      </div>
    </footer>
  )
}