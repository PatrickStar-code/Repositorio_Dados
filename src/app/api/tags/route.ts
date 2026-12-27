import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { isAuthenticated } from '@/lib/auth'

import { slugify } from '@/lib/slug'
import { invalidatePortfolioServerCache } from '@/lib/server-data'

export async function GET() {
  const tags = await db.tag.findMany({ orderBy: { name: 'asc' }, include: { _count: { select: { projects: true } } } })
  return NextResponse.json({
    tags: tags.map((t) => ({ ...t, projectCount: t._count.projects, _count: undefined })),
  })
}

export async function POST(req: NextRequest) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })
  }
  const body = await req.json()
  const { name } = body
  const cleanName = typeof name === 'string' ? name.trim() : ''
  const resolvedSlug = slugify(cleanName)
  if (!cleanName || !resolvedSlug) return NextResponse.json({ error: 'Nome obrigatório.' }, { status: 400 })
  try {
    const tag = await db.tag.create({ data: { name: cleanName, slug: resolvedSlug } })
    invalidatePortfolioServerCache()
    return NextResponse.json({ tag: { ...tag, projectCount: 0 } }, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Tag já existe.' }, { status: 400 })
  }
}
