'use client'

import { useEffect, useState } from 'react'
import { useNav } from '@/store/nav'
import { api } from '@/lib/api-client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Menu,
  Search,
  ShieldCheck,
  LogOut,
  Moon,
  Sun,
  ChevronRight,
} from 'lucide-react'
import { useTheme } from 'next-themes'
import type { Category } from '@/lib/types'

function useCategories() {
  const [categories, setCategories] = useState<Category[]>([])
  useEffect(() => {
    api.categories().then((r) => setCategories(r.categories))
  }, [])
  return categories
}

function BreadcrumbTitle() {
  const { view } = useNav()
  const categories = useCategories()

  if (view.name === 'dashboard') return 'Dashboard'
  if (view.name === 'projects') {
    if ('category' in view && view.category) {
      const c = categories.find((x) => x.slug === view.category)
      return c ? c.name : 'Projetos'
    }
    return 'Projetos'
  }
  if (view.name === 'project') return 'Detalhes do projeto'
  if (view.name === 'admin') return 'Área Administrativa'
  if (view.name === 'admin-login') return 'Acesso restrito'
  return 'DataHub'
}

export function Header() {
  const { go, setMobileSidebarOpen, view } = useNav()
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const [authed, setAuthed] = useState(false)
  const [search, setSearch] = useState('')

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true)
  }, [])

  useEffect(() => {
    api.session().then((r) => setAuthed(r.authenticated))
  }, [view])

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault()
    go({ name: 'projects', search: search.trim() || undefined })
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-background/80 px-4 backdrop-blur-md md:px-6">
      <Button
        variant="ghost"
        size="icon"
        className="lg:hidden"
        onClick={() => setMobileSidebarOpen(true)}
        aria-label="Abrir menu"
      >
        <Menu className="h-5 w-5" />
      </Button>

      <div className="flex min-w-0 items-center gap-1.5">
        <span className="hidden text-sm text-muted-foreground sm:inline">DataHub</span>
        <ChevronRight className="hidden h-3.5 w-3.5 text-muted-foreground/40 sm:inline" />
        <h1 className="truncate text-sm font-semibold text-foreground sm:text-base">
          <BreadcrumbTitle />
        </h1>
      </div>

      <div className="ml-auto flex items-center gap-2">
        <form onSubmit={onSearch} className="hidden md:block">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar projetos..."
              className="h-9 w-44 pl-8 text-sm lg:w-60"
            />
          </div>
        </form>

        <Button
          variant="ghost"
          size="icon"
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          aria-label="Alternar tema"
        >
          {mounted && theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </Button>

        {authed ? (
          <Button
            variant="ghost"
            size="sm"
            onClick={async () => {
              await api.logout()
              setAuthed(false)
              go({ name: 'dashboard' })
            }}
            className="gap-2 text-muted-foreground"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Sair</span>
          </Button>
        ) : (
          <Button
            variant="outline"
            size="sm"
            onClick={() => go({ name: 'admin' })}
            className="gap-2 border-primary/30 text-primary hover:bg-primary/10"
          >
            <ShieldCheck className="h-4 w-4" />
            <span className="hidden sm:inline">Admin</span>
          </Button>
        )}
      </div>
    </header>
  )
}
