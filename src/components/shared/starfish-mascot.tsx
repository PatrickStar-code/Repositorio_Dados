'use client'

import { memo, useMemo } from 'react'

const STAR_GRID = [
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
] as const

const STAR_PALETTE: Record<string, string> = {
  c: '#FF7F50',
  d: '#B23A16',
  w: '#FFFFFF',
  k: '#0B1E2E',
}

const GRID_WIDTH = Math.max(...STAR_GRID.map((r) => r.length))
const GRID_HEIGHT = STAR_GRID.length

export const StarfishMascot = memo(function StarfishMascot({
  scale = 7,
  className = '',
}: {
  scale?: number
  className?: string
}) {
  const boxShadow = useMemo(() => {
    const shadows: string[] = []
    STAR_GRID.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const col = STAR_PALETTE[row[x]]
        if (col) {
          shadows.push(`${(x + 1) * scale}px ${(y + 1) * scale}px 0 0 ${col}`)
        }
      }
    })
    return shadows.join(',')
  }, [scale])

  return (
    <span
      className={`sprite ${className}`}
      style={{ width: `${GRID_WIDTH * scale}px`, height: `${GRID_HEIGHT * scale}px` }}
      aria-hidden="true"
    >
      <i
        style={{
          width: `${scale}px`,
          height: `${scale}px`,
          left: `${-scale}px`,
          top: `${-scale}px`,
          boxShadow,
        }}
      />
    </span>
  )
})
