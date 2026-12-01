'use client'

import { useNav } from '@/store/nav'
import { Github, Linkedin, Mail } from 'lucide-react'

export function Footer() {
  const { go } = useNav()
  return (
    <footer className="mt-auto border-t border-border bg-sidebar/40">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-6 md:flex-row md:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-gradient-to-br from-primary to-sky-500 text-xs font-bold text-primary-foreground">
            DH
          </div>
          <div className="text-xs text-muted-foreground">
            <span className="font-medium text-foreground">DataHub</span> — Portfólio de Projetos de Dados
            <span className="mx-1.5 text-muted-foreground/40">·</span>
            <button onClick={() => go({ name: 'dashboard' })} className="hover:text-foreground">Início</button>
            <span className="mx-1.5 text-muted-foreground/40">·</span>
            <button onClick={() => go({ name: 'projects' })} className="hover:text-foreground">Projetos</button>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="text-muted-foreground transition-colors hover:text-foreground" aria-label="GitHub">
            <Github className="h-4 w-4" />
          </a>
          <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="text-muted-foreground transition-colors hover:text-foreground" aria-label="LinkedIn">
            <Linkedin className="h-4 w-4" />
          </a>
          <a href="mailto:contato@datahub.dev" className="text-muted-foreground transition-colors hover:text-foreground" aria-label="E-mail">
            <Mail className="h-4 w-4" />
          </a>
        </div>
      </div>
    </footer>
  )
}
