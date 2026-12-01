'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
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
  ShieldCheck,
  PanelLeftClose,
  PanelLeft,
  Star,
  Github,
  Loader2,
} from 'lucide-react'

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
        'group flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
        collapsed && 'justify-center px-0',
        active
          ? 'bg-primary/15 text-primary-foreground'
          : 'text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
      )}
      title={collapsed ? label : undefined}
    >
      <Icon className={cn('h-4 w-4 shrink-0', active ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground')} />
      {!collapsed && <span className="flex-1 truncate text-left">{label}</span>}
      {!collapsed && badge !== undefined && (
        <span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground">{badge}</span>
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
    return () => {
      active = false
    }
  }, [])

  const collapsed = mobile ? false : sidebarCollapsed

  return (
    <div className="flex h-full flex-col bg-sidebar">
      {/* Brand */}
      <div className={cn('flex h-16 items-center gap-3 border-b border-sidebar-border px-4', collapsed && 'justify-center px-0')}>
        <button onClick={() => go({ name: 'dashboard' })} className="flex items-center gap-3" aria-label="DataHub início">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-sky-500 text-primary-foreground shadow-lg shadow-primary/20">
            <span className="font-mono text-sm font-bold">DH</span>
          </div>
          {!collapsed && (
            <div className="min-w-0 text-left">
              <div className="truncate text-sm font-semibold text-sidebar-foreground">DataHub</div>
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
            label="Dashboard"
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
            active={false}
            onClick={() => go({ name: 'projects' })}
            icon={Star}
            label="Destaques"
          />
        </nav>

        {!collapsed && (
          <div className="mt-6 mb-2 px-3 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70">
            Categorias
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
                    'group flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors',
                    collapsed && 'justify-center px-0',
                    active
                      ? 'bg-primary/15 text-primary-foreground'
                      : 'text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                  )}
                  title={collapsed ? c.name : undefined}
                >
                  <CategoryIcon name={c.icon} className={cn('h-4 w-4 shrink-0', active ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground')} />
                  {!collapsed && <span className="flex-1 truncate text-left">{c.name}</span>}
                  {!collapsed && c.projectCount !== undefined && (
                    <span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground">{c.projectCount}</span>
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
            label="Área Admin"
          />
          {!collapsed && (
            <Link
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            >
              <Github className="h-4 w-4" />
              <span className="flex-1 truncate">GitHub</span>
            </Link>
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
