'use client'

import { Badge } from '@/components/ui/badge'
import { STATUS_META, COMPLEXITY_META } from '@/lib/constants'
import type { ProjectStatus, Complexity } from '@/lib/types'
import { Lock } from 'lucide-react'

export function StatusBadge({ status, showDot = true }: { status: ProjectStatus; showDot?: boolean }) {
  const meta = STATUS_META[status]
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium">
      {showDot && <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />}
      <span className={meta.color}>{meta.label}</span>
    </span>
  )
}

export function ComplexityBadge({ complexity }: { complexity: Complexity }) {
  const meta = COMPLEXITY_META[complexity]
  return (
    <Badge variant="outline" className="gap-1 border-border/60 text-muted-foreground">
      <span className="flex gap-0.5">
        {Array.from({ length: 4 }).map((_, i) => (
          <span
            key={i}
            className={`h-1 w-1 rounded-full ${i < meta.level ? 'bg-primary' : 'bg-muted-foreground/30'}`}
          />
        ))}
      </span>
      {meta.label}
    </Badge>
  )
}

export function TechBadge({ name, color }: { name: string; color?: string | null }) {
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-md border border-border/60 bg-muted/40 px-2 py-0.5 text-xs font-medium text-muted-foreground"
      style={color ? { borderLeftWidth: 2, borderLeftColor: color } : undefined}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: color || 'var(--primary)' }} />
      {name}
    </span>
  )
}

export function ConfidentialBadge({ size = 'sm' }: { size?: 'sm' | 'md' }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border border-rose-500/40 bg-rose-500/10 font-semibold text-rose-400 dark:text-rose-300 ${
        size === 'sm' ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-1 text-xs'
      }`}
    >
      <Lock className={size === 'sm' ? 'h-2.5 w-2.5' : 'h-3 w-3'} />
      Confidencial
    </span>
  )
}
