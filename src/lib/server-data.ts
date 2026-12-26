import { unstable_cache, revalidateTag, revalidatePath } from 'next/cache'
import { db } from '@/lib/db'
import { publicProjectWhere } from '@/lib/visibility'
import type { Category, DashboardData } from '@/lib/types'

export const PORTFOLIO_CACHE_TAG = 'portfolio'

export function invalidatePortfolioServerCache() {
  try {
    revalidateTag(PORTFOLIO_CACHE_TAG, { expire: 0 })
    revalidatePath('/')
  } catch {
    // No-op when invoked outside a Next.js request/server lifecycle (e.g. unit tests)
  }
}

async function queryCategories(): Promise<Category[]> {
  const categories = await db.category.findMany({
    orderBy: { order: 'asc' },
    include: { _count: { select: { projects: true } } },
  })
  return categories.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    icon: c.icon,
    description: c.description,
    order: c.order,
    projectCount: c._count.projects,
  }))
}

const getCachedCategories = unstable_cache(queryCategories, ['categories-list'], {
  tags: [PORTFOLIO_CACHE_TAG],
  revalidate: 60,
})

export async function getCategoriesData(bypassCache = false): Promise<Category[]> {
  return bypassCache ? queryCategories() : getCachedCategories()
}

async function queryDashboardData(includePrivate: boolean): Promise<DashboardData> {
  const where = includePrivate ? undefined : publicProjectWhere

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

  return {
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
      status: p.status as DashboardData['recentProjects'][number]['status'],
      complexity: p.complexity as DashboardData['recentProjects'][number]['complexity'],
      isFeatured: p.isFeatured,
      createdAt: p.createdAt.toISOString(),
      category: p.category,
    })),
    recentActivities: recentActivities.map((a) => ({
      id: a.id,
      type: a.type,
      message: a.message,
      createdAt: a.createdAt.toISOString(),
      project: a.project,
    })),
  }
}

const getCachedPublicDashboard = unstable_cache(
  () => queryDashboardData(false),
  ['dashboard-public'],
  { tags: [PORTFOLIO_CACHE_TAG], revalidate: 60 },
)

export async function getDashboardData(includePrivate: boolean): Promise<DashboardData> {
  return includePrivate ? queryDashboardData(true) : getCachedPublicDashboard()
}
