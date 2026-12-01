'use client'

import type { TooltipProps } from 'recharts'

// Theme-aware tooltip for Recharts. Uses Tailwind classes so it adapts to
// dark/light themes automatically (no invalid hsl(oklch()) wrappers).
export function ChartTooltip({ active, payload, label }: TooltipProps<number, string>) {
  if (!active || !payload || payload.length === 0) return null

  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2 shadow-xl shadow-black/20">
      {label !== undefined && label !== '' && (
        <p className="mb-1 text-xs font-semibold text-popover-foreground">{String(label)}</p>
      )}
      <div className="space-y-1">
        {payload.map((entry, i) => (
          <div key={i} className="flex items-center gap-2 text-xs">
            {entry.color && (
              <span
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
            )}
            <span className="text-muted-foreground">{entry.name}</span>
            <span className="ml-auto font-semibold tabular-nums text-popover-foreground">
              {typeof entry.value === 'number' ? entry.value.toLocaleString('pt-BR') : String(entry.value ?? '')}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
