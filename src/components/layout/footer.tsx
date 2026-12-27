'use client'

import { StarfishMascot } from '@/components/shared/starfish-mascot'
import { ExternalLink } from 'lucide-react'

export function Footer() {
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
