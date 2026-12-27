'use client'

import { useEffect } from 'react'
import { useNav } from '@/store/nav'
import { useAppCache, type InitialAppData } from '@/store/app-cache'
import { Sidebar } from '@/components/layout/sidebar'
import { Header } from '@/components/layout/header'
import { Footer } from '@/components/layout/footer'
import { DashboardView } from '@/components/views/dashboard-view'
import { ProjectsView } from '@/components/views/projects-view'
import { ProjectDetailView } from '@/components/views/project-detail-view'
import { AdminView } from '@/components/admin/admin-view'
import { Sheet, SheetContent } from '@/components/ui/sheet'
import { cn } from '@/lib/utils'

export function AppShell({ initialData }: { initialData?: InitialAppData }) {
  const { view, sidebarCollapsed, mobileSidebarOpen, setMobileSidebarOpen } = useNav()
  const hydrate = useAppCache((s) => s.hydrate)

  useEffect(() => {
    hydrate(initialData)
  }, [hydrate, initialData])

  return (
    <div className="relative z-10 flex min-h-screen flex-col bg-transparent bg-grid">
      <div className="flex flex-1">
        {/* Desktop sidebar */}
        <aside
          className={cn(
            'sticky top-0 hidden h-screen shrink-0 border-r border-sidebar-border transition-[width] duration-200 lg:block',
            sidebarCollapsed ? 'w-[68px]' : 'w-64',
          )}
        >
          <Sidebar />
        </aside>

        {/* Mobile sidebar */}
        <Sheet open={mobileSidebarOpen} onOpenChange={setMobileSidebarOpen}>
          <SheetContent side="left" className="w-72 max-w-[85vw] p-0">
            <Sidebar mobile />
          </SheetContent>
        </Sheet>

        {/* Main */}
        <div className="flex min-w-0 flex-1 flex-col">
          <Header />
          <main className="flex-1">
            {view.name === 'dashboard' && <DashboardView />}
            {view.name === 'projects' && <ProjectsView />}
            {view.name === 'project' && <ProjectDetailView projectId={view.id} />}
            {(view.name === 'admin' || view.name === 'admin-login') && <AdminView />}
          </main>
          <Footer />
        </div>
      </div>
    </div>
  )
}
