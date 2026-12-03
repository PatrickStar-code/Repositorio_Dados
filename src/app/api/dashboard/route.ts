import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { isAuthenticated } from '@/lib/auth'
import { publicProjectWhere } from '@/lib/visibility'

export async function GET() {
  const includePrivate = await isAuthenticated()

  const where = includePrivate ? {} : publicProjectWhere

  const [total, completed, inProgress, paused, planned, featured, projects, technologies, recentProjects, recentActivities] =
    await Promise.all([
      db.project.count({ where }),
      db.project.count({ where: { ...where, status: 'completed' } }),
      db.project.count({ where: { ...where, status: 'in_progress' } }),
      db.project.count({ where: { ...where, status: 'paused' } }),
      db.project.count({ where: { ...where, status: 'planned' } }),
      db.project.count({ where: { ...where, isFeatured: true } }),
      db.project.findMany({
        where,
        include: { category: true, technologies: { include: { technology: true } } },
      }),
      db.technology.findMany({ include: { _count: { select: { projects: true } } } }),
      db.project.findMany({
        where,
        include: { category: true },
        orderBy: { createdAt: 'desc' },
        take: 5,
      }),
      db.activity.findMany({
        where: includePrivate ? undefined : { project: publicProjectWhere },
        include: { project: { select: { name: true, id: true, slug: true } } },
        orderBy: { createdAt: 'desc' },
        take: 8,
      }),
    ])

  // Category distribution
  const categoryMap = new Map<string, { name: string; slug: string; icon: string | null; count: number }>()
  for (const p of projects) {
    const key = p.category.id
    const existing = categoryMap.get(key)
    if (existing) existing.count++
    else categoryMap.set(key, { name: p.category.name, slug: p.category.slug, icon: p.category.icon, count: 1 })
  }
  const byCategory = Array.from(categoryMap.values()).sort((a, b) => b.count - a.count)

  // Top technologies
  const techList = technologies
    .map((t) => ({ id: t.id, name: t.name, slug: t.slug, color: t.color, projectCount: t._count.projects }))
    .filter((t) => t.projectCount > 0)
    .sort((a, b) => b.projectCount - a.projectCount)
    .slice(0, 8)

  // Status distribution for chart
  const byStatus = [
    { name: 'Concluídos', value: completed, status: 'completed' },
    { name: 'Em andamento', value: inProgress, status: 'in_progress' },
    { name: 'Pausados', value: paused, status: 'paused' },
    { name: 'Planejados', value: planned, status: 'planned' },
  ]

  return NextResponse.json({
    totals: {
      total,
      completed,
      inProgress,
      paused,
      planned,
      featured,
    },
    byCategory,
    byStatus,
    topTechnologies: techList,
    recentProjects: recentProjects.map((p) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      status: p.status,
      complexity: p.complexity,
      isFeatured: p.isFeatured,
      createdAt: p.createdAt,
      category: { id: p.category.id, name: p.category.name, slug: p.category.slug, icon: p.category.icon },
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
