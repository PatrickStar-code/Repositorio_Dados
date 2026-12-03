'use client'

import { useEffect, useState } from 'react'
import { useNav } from '@/store/nav'
import { api } from '@/lib/api-client'
import { CategoryIcon } from '@/components/shared/category-icon'
import type { Category } from '@/lib/types'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  LayoutDashboard,
  FolderKanban,
  Star,
  PanelLeftClose,
  PanelLeft,
  ShieldCheck,
  Github,
  Loader2,
  ExternalLink,
} from 'lucide-react'

// Starfish mascot sprite (pixel art via box-shadow)
function StarfishMascot({ scale = 3, className = '' }: { scale?: number; className?: string }) {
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
    wrap.className = `sprite ${className}`
    wrap.style.width = `${w * s}px`
    wrap.style.height = `${h * s}px`
    d.style.width = `${s}px`
    d.style.height = `${s}px`
    d.style.left = `${-s}px`
    d.style.top = `${-s}px`
    wrap.appendChild(d)
    setHtml(wrap.outerHTML)
  }, [scale, className])

  return <span dangerouslySetInnerHTML={{ __html: html }} />
}

function NavButton({
  active,
  onClick,
  icon: Icon,
  label,
  badge,
  collapsed,
}: {
  active: boolean
  onClick: () => void
  icon: typeof LayoutDashboard
  label: string
  badge?: number
  collapsed: boolean
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'group flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors relative overflow-hidden',
        collapsed && 'justify-center px-0',
        active
          ? 'bg-primary/25 text-primary-foreground shadow-[0_0_0_1px_var(--primary)] before:absolute before:inset-0 before:bg-gradient-to-r before:from-primary/20 before:to-transparent'
          : 'text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
      )}
      title={collapsed ? label : undefined}
    >
      <Icon className={cn('h-4 w-4 shrink-0 relative z-10', active ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground')} />
      {!collapsed && <span className="flex-1 truncate text-left relative z-10">{label}</span>}
      {!collapsed && badge !== undefined && (
        <span className="relative z-10 rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground">{badge}</span>
      )}
    </button>
  )
}

export function Sidebar({ mobile = false }: { mobile?: boolean }) {
  const { view, go, sidebarCollapsed, setSidebarCollapsed } = useNav()
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    api.categories()
      .then((r) => active && setCategories(r.categories))
      .finally(() => active && setLoading(false))
    return () => { active = false }
  }, [])

  const collapsed = mobile ? false : sidebarCollapsed

  return (
    <div className="flex h-full flex-col bg-sidebar">
      {/* Brand */}
      <div className={cn('flex h-16 items-center gap-3 border-b border-sidebar-border px-4', collapsed && 'justify-center px-0')}>
        <button onClick={() => go({ name: 'dashboard' })} className="flex items-center gap-3" aria-label="Patrick Data início">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-sky-500 text-primary-foreground shadow-lg shadow-primary/20">
            <span className="font-mono text-sm font-bold">PD</span>
          </div>
          {!collapsed && (
            <div className="min-w-0 text-left">
              <div className="truncate text-sm font-semibold text-sidebar-foreground">Patrick<b className="text-primary">Data</b></div>
              <div className="truncate text-[11px] text-muted-foreground">Portfólio de Dados</div>
            </div>
          )}
        </button>
      </div>

      <ScrollArea className="flex-1 px-3 py-4">
        <nav className="space-y-1">
          <NavButton
            collapsed={collapsed}
            active={view.name === 'dashboard'}
            onClick={() => go({ name: 'dashboard' })}
            icon={LayoutDashboard}
            label="Painel"
          />
          <NavButton
            collapsed={collapsed}
            active={view.name === 'projects' && !('category' in view && view.category)}
            onClick={() => go({ name: 'projects' })}
            icon={FolderKanban}
            label="Projetos"
          />
          <NavButton
            collapsed={collapsed}
            active={view.name === 'projects' && 'category' in view && view.category === 'featured'}
            onClick={() => go({ name: 'projects', category: 'featured' })}
            icon={Star}
            label="Destaques"
          />
        </nav>

        {!collapsed && (
          <div className="mt-6 mb-2 px-3 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70">
            Zonas
          </div>
        )}
        <div className="space-y-1">
          {loading ? (
            <div className={cn('flex items-center gap-2 px-3 py-2 text-xs text-muted-foreground', collapsed && 'justify-center')}>
              <Loader2 className="h-3 w-3 animate-spin" />
              {!collapsed && 'Carregando...'}
            </div>
          ) : (
            categories.map((c) => {
              const active = view.name === 'projects' && 'category' in view && view.category === c.slug
              return (
                <button
                  key={c.id}
                  onClick={() => go({ name: 'projects', category: c.slug })}
                  className={cn(
                    'group flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors relative overflow-hidden',
                    collapsed && 'justify-center px-0',
                    active
                      ? 'bg-primary/25 text-primary-foreground shadow-[0_0_0_1px_var(--primary)] before:absolute before:inset-0 before:bg-gradient-to-r before:from-primary/20 before:to-transparent'
                      : 'text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                  )}
                  title={collapsed ? (c.name ?? undefined) : undefined}
                >
                  <CategoryIcon name={c.icon} className={cn('h-4 w-4 shrink-0 relative z-10', active ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground')} />
                  {!collapsed && <span className="flex-1 truncate text-left relative z-10">{c.name}</span>}
                  {!collapsed && c.projectCount !== undefined && (
                    <span className="relative z-10 rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground">{c.projectCount}</span>
                  )}
                </button>
              )
            })
          )}
        </div>
      </ScrollArea>

      {/* Footer of sidebar */}
      <div className="border-t border-sidebar-border p-3">
        <div className="space-y-1">
          <NavButton
            collapsed={collapsed}
            active={view.name === 'admin' || view.name === 'admin-login'}
            onClick={() => go({ name: 'admin' })}
            icon={ShieldCheck}
            label="Fossa · Admin"
          />
          {!collapsed && (
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            >
              <Github className="h-4 w-4" />
              <span className="flex-1 truncate">GitHub</span>
            </a>
          )}
          {!collapsed && (
            <a
              href="https://patrickstarcode.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            >
              <ExternalLink className="h-4 w-4" />
              <span className="flex-1 truncate">PatrickStarCode</span>
            </a>
          )}
        </div>
        {!mobile && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="mt-2 w-full justify-start gap-2 text-muted-foreground hover:text-foreground"
          >
            {sidebarCollapsed ? <PanelLeft className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
            {!sidebarCollapsed && 'Recolher menu'}
          </Button>
        )}
      </div>
    </div>
  )
}