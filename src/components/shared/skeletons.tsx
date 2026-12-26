import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

/** Mirrors ProjectCardItem so the layout does not jump when data arrives. */
export function ProjectCardSkeleton() {
  return (
    <Card className="overflow-hidden border-border/60 bg-card/60 p-0" aria-hidden="true">
      <div className="flex h-24 items-center justify-between bg-gradient-to-br from-primary/10 via-card to-sky-500/10 px-4">
        <div className="flex items-center gap-2">
          <Skeleton className="h-9 w-9 rounded-lg" />
          <Skeleton className="h-3 w-24" />
        </div>
        <Skeleton className="h-4 w-4 rounded-full" />
      </div>
      <div className="space-y-3 p-4">
        <div className="space-y-2">
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-5/6" />
        </div>
        <div className="flex gap-1.5">
          <Skeleton className="h-5 w-14 rounded-full" />
          <Skeleton className="h-5 w-16 rounded-full" />
          <Skeleton className="h-5 w-12 rounded-full" />
        </div>
        <div className="flex items-center justify-between border-t border-border/40 pt-3">
          <Skeleton className="h-5 w-20 rounded-full" />
          <Skeleton className="h-3 w-16" />
        </div>
      </div>
    </Card>
  )
}

export function ProjectGridSkeleton({ count = 6, className }: { count?: number; className?: string }) {
  return (
    <div
      className={cn('grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3', className)}
      role="status"
      aria-label="Carregando projetos"
    >
      {Array.from({ length: count }, (_, i) => (
        <ProjectCardSkeleton key={i} />
      ))}
    </div>
  )
}

export function DashboardSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-6 md:px-6 md:py-8" role="status" aria-label="Carregando painel">
      <Skeleton className="mb-8 h-48 w-full rounded-xl sm:h-56" />
      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Card key={i} className="border-border/60 bg-card/60 p-3 sm:p-4">
            <div className="flex items-start justify-between">
              <div className="space-y-2">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-7 w-12" />
              </div>
              <Skeleton className="h-9 w-9 rounded-lg" />
            </div>
          </Card>
        ))}
      </div>
      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="border-border/60 bg-card/60 p-5 lg:col-span-2">
          <Skeleton className="mb-2 h-4 w-48" />
          <Skeleton className="mb-4 h-3 w-64" />
          <Skeleton className="h-56 w-full sm:h-64 lg:h-72" />
        </Card>
        <Card className="border-border/60 bg-card/60 p-5">
          <Skeleton className="mb-2 h-4 w-40" />
          <Skeleton className="mb-4 h-3 w-32" />
          <div className="flex items-center gap-6">
            <Skeleton className="h-32 w-32 flex-none rounded-full" />
            <div className="flex-1 space-y-2">
              {Array.from({ length: 4 }, (_, i) => (
                <Skeleton key={i} className="h-3 w-full" />
              ))}
            </div>
          </div>
        </Card>
      </div>
      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="border-border/60 bg-card/60 p-5">
          <Skeleton className="mb-4 h-4 w-40" />
          <div className="space-y-3">
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i} className="space-y-1.5">
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-1.5 w-full rounded-full" />
              </div>
            ))}
          </div>
        </Card>
        <Card className="border-border/60 bg-card/60 p-5 lg:col-span-2">
          <Skeleton className="mb-4 h-4 w-40" />
          <div className="space-y-3">
            {Array.from({ length: 4 }, (_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        </Card>
      </div>
      <ProjectGridSkeleton count={3} className="mt-8" />
    </div>
  )
}

export function ProjectDetailSkeleton() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-6 md:px-6 md:py-8" role="status" aria-label="Carregando projeto">
      <Skeleton className="mb-4 h-4 w-40" />
      <Card className="mb-6 overflow-hidden border-border/60 bg-card/40 p-6 md:p-8">
        <div className="flex items-start gap-4">
          <Skeleton className="h-14 w-14 shrink-0 rounded-xl" />
          <div className="flex-1 space-y-3">
            <Skeleton className="h-3 w-32" />
            <Skeleton className="h-7 w-2/3" />
            <Skeleton className="h-4 w-full" />
            <div className="flex gap-2">
              <Skeleton className="h-5 w-16 rounded-full" />
              <Skeleton className="h-5 w-16 rounded-full" />
              <Skeleton className="h-5 w-16 rounded-full" />
            </div>
          </div>
        </div>
      </Card>
      <div className="mb-4 flex gap-2">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-8 w-24" />
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {Array.from({ length: 4 }, (_, i) => (
          <Card key={i} className="space-y-2 border-border/60 bg-card/40 p-5">
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-5/6" />
            <Skeleton className="h-3 w-2/3" />
          </Card>
        ))}
      </div>
    </div>
  )
}

export function AdminTableSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-6 md:px-6 md:py-8" role="status" aria-label="Carregando painel administrativo">
      <div className="mb-6 flex items-center justify-between gap-3">
        <div className="space-y-2">
          <Skeleton className="h-7 w-64" />
          <Skeleton className="h-3 w-80 max-w-full" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-9 w-32" />
          <Skeleton className="h-9 w-20" />
        </div>
      </div>
      <Skeleton className="mb-4 h-10 w-full" />
      <Card className="overflow-hidden border-border/60 bg-card/40">
        <div className="divide-y divide-border/40">
          {Array.from({ length: rows }, (_, i) => (
            <div key={i} className="flex items-center gap-4 px-4 py-3">
              <Skeleton className="h-4 w-4 rounded" />
              <Skeleton className="h-4 flex-1" />
              <Skeleton className="hidden h-4 w-28 sm:block" />
              <Skeleton className="h-5 w-20 rounded-full" />
              <Skeleton className="hidden h-4 w-20 md:block" />
              <Skeleton className="h-6 w-28" />
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}

export function SidebarCategoriesSkeleton({ collapsed = false, count = 6 }: { collapsed?: boolean; count?: number }) {
  return (
    <div className="space-y-1" role="status" aria-label="Carregando zonas">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className={cn('flex items-center gap-3 px-3 py-2', collapsed && 'justify-center px-0')}>
          <Skeleton className="h-4 w-4 shrink-0" />
          {!collapsed && <Skeleton className="h-3 flex-1" />}
        </div>
      ))}
    </div>
  )
}

export function FormSkeleton() {
  return (
    <div className="space-y-4 px-5 py-4" role="status" aria-label="Carregando formulário">
      {Array.from({ length: 3 }, (_, s) => (
        <div key={s} className="space-y-3 rounded-lg border border-border/60 bg-card/20 p-4">
          <Skeleton className="h-3 w-40" />
          <div className="grid gap-3 sm:grid-cols-2">
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-16 w-full sm:col-span-2" />
          </div>
        </div>
      ))}
    </div>
  )
}

export function ContentBlockSkeleton({ lines = 6 }: { lines?: number }) {
  return (
    <div className="space-y-2 rounded-md bg-muted/20 p-4" role="status" aria-label="Carregando conteúdo">
      {Array.from({ length: lines }, (_, i) => (
        <Skeleton key={i} className={cn('h-3', i % 3 === 2 ? 'w-2/3' : 'w-full')} />
      ))}
    </div>
  )
}
