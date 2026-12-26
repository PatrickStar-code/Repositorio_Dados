import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { isAuthenticated } from '@/lib/auth'
import { publicProjectWhere } from '@/lib/visibility'

export async function GET() {
  const includePrivate = await isAuthenticated()
  const where = includePrivate ? undefined : publicProjectWhere

  // Reduced from 10 round-trips to 2 queries (critical with PgBouncer connection_limit=1).
  const [projects, recentActivities] = await Promise.all([
    db.project.findMany({
      where,
      select: {
        id: true,
        name: true,
        slug: true,
        status: true,
        complexity: true,
        isFeatured: true,
        createdAt: true,
        category: { select: { id: true, name: true, slug: true, icon: true } },
        technologies: {
          select: {
            technology: { select: { id: true, name: true, slug: true, color: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    }),
    db.activity.findMany({
      where: includePrivate ? undefined : { project: publicProjectWhere },
      include: { project: { select: { name: true, id: true, slug: true } } },
      orderBy: { createdAt: 'desc' },
      take: 8,
    }),
  ])

  let completed = 0
  let inProgress = 0
  let paused = 0
  let planned = 0
  let featured = 0

  const categoryMap = new Map<string, { name: string; slug: string; icon: string | null; count: number }>()
  const techMap = new Map<string, { id: string; name: string; slug: string; color: string | null; projectCount: number }>()

  for (const p of projects) {
    if (p.status === 'completed') completed++
    else if (p.status === 'in_progress') inProgress++
    else if (p.status === 'paused') paused++
    else if (p.status === 'planned') planned++
    if (p.isFeatured) featured++

    const existingCat = categoryMap.get(p.category.id)
    if (existingCat) existingCat.count++
    else categoryMap.set(p.category.id, { name: p.category.name, slug: p.category.slug, icon: p.category.icon, count: 1 })

    for (const rel of p.technologies) {
      const t = rel.technology
      const existingTech = techMap.get(t.id)
      if (existingTech) existingTech.projectCount++
      else techMap.set(t.id, { id: t.id, name: t.name, slug: t.slug, color: t.color, projectCount: 1 })
    }
  }

  const byCategory = Array.from(categoryMap.values()).sort((a, b) => b.count - a.count)
  const topTechnologies = Array.from(techMap.values())
    .sort((a, b) => b.projectCount - a.projectCount)
    .slice(0, 8)

  const byStatus = [
    { name: 'Concluídos', value: completed, status: 'completed' },
    { name: 'Em andamento', value: inProgress, status: 'in_progress' },
    { name: 'Pausados', value: paused, status: 'paused' },
    { name: 'Planejados', value: planned, status: 'planned' },
  ]

  return NextResponse.json({
    totals: {
      total: projects.length,
      completed,
      inProgress,
      paused,
      planned,
      featured,
    },
    byCategory,
    byStatus,
    topTechnologies,
    recentProjects: projects.slice(0, 5).map((p) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      status: p.status,
      complexity: p.complexity,
      isFeatured: p.isFeatured,
      createdAt: p.createdAt,
      category: p.category,
    })),
    recentActivities: recentActivities.map((a) => ({
      id: a.id,
      type: a.type,
      message: a.message,
      createdAt: a.createdAt,
      project: a.project,
    })),
  })
}
