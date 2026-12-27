'use client'

import { memo, useEffect } from 'react'
import { useNav } from '@/store/nav'
import { useAppCache } from '@/store/app-cache'
import { CategoryIcon } from '@/components/shared/category-icon'
import { SidebarCategoriesSkeleton } from '@/components/shared/skeletons'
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

const NavButton = memo(function NavButton({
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
      type="button"
      onClick={onClick}
      className={cn(
        'group relative flex w-full min-w-0 items-center gap-3 overflow-hidden rounded-lg border px-3 py-2 text-sm font-medium transition-colors',
        collapsed && 'justify-center px-0',
        active
          ? 'border-primary/60 bg-primary/15 text-foreground shadow-xs before:pointer-events-none before:absolute before:inset-0 before:bg-gradient-to-r before:from-primary/15 before:to-transparent'
          : 'border-transparent text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
      )}
      title={collapsed ? label : undefined}
    >
      <Icon className={cn('relative z-10 h-4 w-4 shrink-0', active ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground')} />
      {!collapsed && <span className="relative z-10 min-w-0 flex-1 truncate text-left">{label}</span>}
      {!collapsed && badge !== undefined && (
        <span className="relative z-10 shrink-0 rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-semibold text-foreground/80">{badge}</span>
      )}
    </button>
  )
})

export function Sidebar({ mobile = false }: { mobile?: boolean }) {
  const { view, go, sidebarCollapsed, setSidebarCollapsed } = useNav()
  const categories = useAppCache((s) => s.categories)
  const categoriesLoaded = useAppCache((s) => s.categoriesLoaded)
  const loadCategories = useAppCache((s) => s.loadCategories)

  useEffect(() => {
    if (!categoriesLoaded) {
      loadCategories().catch(() => {})
    }
  }, [categoriesLoaded, loadCategories])

  const collapsed = mobile ? false : sidebarCollapsed
  const loading = !categoriesLoaded && categories.length === 0

  return (
    <div className="flex h-full w-full min-w-0 flex-col bg-sidebar backdrop-blur-md">
      {/* Brand */}
      <div className={cn('flex h-16 shrink-0 items-center justify-center border-b border-sidebar-border px-4', collapsed && 'justify-center px-0')}>
        <button type="button" onClick={() => go({ name: 'dashboard' })} className="flex items-center justify-center" aria-label="Patrick Data início">
          <img src="/logo.png" alt="Logo Patrick Data" className="h-14 w-14 shrink-0 rounded-lg object-cover" />
        </button>
      </div>

      <ScrollArea className="min-h-0 flex-1 px-3 py-4">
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
            <SidebarCategoriesSkeleton collapsed={collapsed} />
          ) : (
            categories.map((c) => {
              const active = view.name === 'projects' && 'category' in view && view.category === c.slug
              return (
                <button
                  type="button"
                  key={c.id}
                  onClick={() => go({ name: 'projects', category: c.slug })}
                  className={cn(
                    'group relative flex w-full min-w-0 items-center gap-3 overflow-hidden rounded-lg border px-3 py-2 text-sm transition-colors',
                    collapsed && 'justify-center px-0',
                    active
                      ? 'border-primary/60 bg-primary/15 font-medium text-foreground shadow-xs before:pointer-events-none before:absolute before:inset-0 before:bg-gradient-to-r before:from-primary/15 before:to-transparent'
                      : 'border-transparent text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                  )}
                  title={collapsed ? (c.name ?? undefined) : c.name}
                >
                  <CategoryIcon name={c.icon} className={cn('relative z-10 h-4 w-4 shrink-0', active ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground')} />
                  {!collapsed && <span className="relative z-10 min-w-0 flex-1 truncate text-left">{c.name}</span>}
                  {!collapsed && c.projectCount !== undefined && (
                    <span className="relative z-10 shrink-0 rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-semibold text-foreground/80">{c.projectCount}</span>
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
