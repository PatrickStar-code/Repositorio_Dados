import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { isAuthenticated } from '@/lib/auth'
import { publicProjectWhere } from '@/lib/visibility'

export async function GET(req: NextRequest) {
  const includePrivate = await isAuthenticated()
  const url = new URL(req.url)
  const parsedLimit = Number(url.searchParams.get('limit') ?? 10)
  const limit = Number.isFinite(parsedLimit) ? Math.max(1, Math.min(parsedLimit, 50)) : 10
  const activities = await db.activity.findMany({
    where: includePrivate ? undefined : { project: publicProjectWhere },
    include: { project: { select: { id: true, name: true, slug: true, category: { select: { slug: true } } } } },
    orderBy: { createdAt: 'desc' },
    take: limit,
  })
  return NextResponse.json({ activities })
}
