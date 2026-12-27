'use client'

import { memo } from 'react'
import { useNav } from '@/store/nav'
import type { ProjectCard } from '@/lib/types'
import { Card } from '@/components/ui/card'
import { StatusBadge, ComplexityBadge, TechBadge, ConfidentialBadge } from '@/components/shared/badges'
import { CategoryIcon } from '@/components/shared/category-icon'
import { formatDate } from '@/lib/constants'
import { ArrowUpRight, Star, Github } from 'lucide-react'
import { cn } from '@/lib/utils'
import { prefetchProject } from '@/lib/client-cache'

export const ProjectCardItem = memo(function ProjectCardItem({
  project,
  compact = false,
}: {
  project: ProjectCard
  compact?: boolean
}) {
  const go = useNav((s) => s.go)

  return (
    <Card
      onClick={() => go({ name: 'project', id: project.id })}
      onMouseEnter={() => prefetchProject(project.id)}
      onFocus={() => prefetchProject(project.id)}
      className={cn(
        'group relative cursor-pointer overflow-hidden border-border/60 bg-card/60 p-0 transition-all duration-200 hover:border-primary/40 hover:bg-card hover:shadow-lg hover:shadow-primary/5',
      )}
    >
      {/* Cover band */}
      <div className="relative flex h-24 items-center justify-between overflow-hidden bg-gradient-to-br from-primary/10 via-card to-sky-500/10 px-4">
        <div className="absolute inset-0 bg-grid opacity-30" />
        <div className="relative flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-primary/20 bg-primary/10 text-primary">
            <CategoryIcon name={project.category.icon} className="h-4 w-4" />
          </div>
          <div className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            {project.category.name}
          </div>
        </div>
        <div className="relative flex items-center gap-1.5">
          {project.isConfidential && <ConfidentialBadge />}
          {project.isFeatured && (
            <span className="flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-400">
              <Star className="h-2.5 w-2.5 fill-amber-400" /> Destaque
            </span>
          )}
          {project.githubUrl && (
            <Github className="h-3.5 w-3.5 text-muted-foreground" />
          )}
        </div>
      </div>

      <div className="space-y-3 p-4">
        <div className="space-y-1.5">
          <div className="flex items-start justify-between gap-2">
            <h3 className="line-clamp-1 font-semibold leading-tight text-foreground group-hover:text-primary">
              {project.name}
            </h3>
            <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground/40 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary" />
          </div>
          <p className={cn('text-xs text-muted-foreground', compact ? 'line-clamp-1' : 'line-clamp-2')}>
            {project.summary}
          </p>
        </div>

        {!compact && project.technologies?.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {project.technologies?.slice(0, 4).map((t) => (
              <TechBadge key={t.id} name={t.name} color={t.color} />
            ))}
            {project.technologies.length > 4 && (
              <span className="text-[11px] text-muted-foreground">+{project.technologies.length - 4}</span>
            )}
          </div>
        )}

        <div className="flex items-center justify-between border-t border-border/40 pt-3">
          <StatusBadge status={project.status} />
          <div className="flex items-center gap-2">
            {!compact && <ComplexityBadge complexity={project.complexity} />}
            <span className="text-[11px] text-muted-foreground">{formatDate(project.updatedAt)}</span>
          </div>
        </div>
      </div>
    </Card>
  )
})
