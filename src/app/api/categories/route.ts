import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { isAuthenticated } from '@/lib/auth'

import { slugify } from '@/lib/slug'
import { getCategoriesData, invalidatePortfolioServerCache } from '@/lib/server-data'
import { publicCacheHeaders } from '@/lib/http-cache'

export async function GET() {
  const categories = await getCategoriesData()
  return NextResponse.json({ categories }, { headers: publicCacheHeaders(false, 60, 300) })
}

export async function POST(req: NextRequest) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })
  }
  const body = await req.json()
  const { name, slug, icon, description, order } = body
  const cleanName = typeof name === 'string' ? name.trim() : ''
  const resolvedSlug = typeof slug === 'string' && slug.trim() ? slugify(slug) : slugify(cleanName)
  if (!cleanName || !resolvedSlug) return NextResponse.json({ error: 'Nome obrigatório.' }, { status: 400 })
  try {
    const category = await db.category.create({
      data: {
        name: cleanName,
        slug: resolvedSlug,
        icon: icon || 'folder',
        description: description || null,
        order: order ?? 0,
      },
    })
    invalidatePortfolioServerCache()
    return NextResponse.json({ category: { ...category, projectCount: 0 } }, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Categoria já existe ou dados inválidos.' }, { status: 400 })
  }
}
