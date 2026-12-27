export interface StatusChartDatum {
  name: string
  value: number
  status: string
}

export interface CategoryChartDatum {
  name: string
  slug: string
  icon: string | null
  count: number
}

export type DonutGeometry =
  | { kind: 'empty' }
  | { kind: 'full-circle'; status: string; name: string; value: number; color: string }
  | {
      kind: 'segments'
      segments: { status: string; name: string; value: number; color: string; path: string }[]
    }

const DEFAULT_COLOR = '#2EC4B6'

/**
 * Computes safe SVG donut geometry for 0, 1, or N active status slices.
 * Avoids 0/0 NaN paths and degenerate 360-degree SVG arcs (start == end).
 */
export function buildDonutGeometry(
  items: StatusChartDatum[],
  total: number,
  colors: Record<string, string>,
  radius = 64,
  center = 66,
): DonutGeometry {
  if (!Number.isFinite(total) || total <= 0) {
    return { kind: 'empty' }
  }

  const positive = items.filter((item) => Number.isFinite(item.value) && item.value > 0)
  if (positive.length === 0) {
    return { kind: 'empty' }
  }

  const activeSum = positive.reduce((sum, item) => sum + item.value, 0)
  const denominator = activeSum > 0 ? activeSum : total

  if (positive.length === 1 || positive[0].value >= denominator) {
    const only = positive[0]
    return {
      kind: 'full-circle',
      status: only.status,
      name: only.name,
      value: only.value,
      color: colors[only.status] ?? DEFAULT_COLOR,
    }
  }

  let currentAngle = 0
  const segments = positive.map((item) => {
    const angle = (item.value / denominator) * 360
    const startAngle = currentAngle
    const endAngle = startAngle + angle
    currentAngle = endAngle

    const startRad = ((startAngle - 90) * Math.PI) / 180
    const endRad = ((endAngle - 90) * Math.PI) / 180
    const x1 = center + radius * Math.cos(startRad)
    const y1 = center + radius * Math.sin(startRad)
    const x2 = center + radius * Math.cos(endRad)
    const y2 = center + radius * Math.sin(endRad)
    const largeArc = angle > 180 ? 1 : 0

    return {
      status: item.status,
      name: item.name,
      value: item.value,
      color: colors[item.status] ?? DEFAULT_COLOR,
      path: `M${center},${center} L${x1.toFixed(3)},${y1.toFixed(3)} A${radius},${radius} 0 ${largeArc},1 ${x2.toFixed(3)},${y2.toFixed(3)} Z`,
    }
  })

  return { kind: 'segments', segments }
}

export function getCategoryBarChartConfig(byCategory: CategoryChartDatum[]) {
  const safeData = byCategory.filter((c) => Number.isFinite(c.count) && c.count > 0)
  const maxCount = safeData.reduce((max, item) => Math.max(max, item.count), 0)
  return {
    data: safeData,
    isEmpty: safeData.length === 0,
    isSingle: safeData.length === 1,
    yAxisMax: Math.max(maxCount, 1),
  }
}
