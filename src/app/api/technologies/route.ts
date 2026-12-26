import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { isAuthenticated } from '@/lib/auth'

import { slugify } from '@/lib/slug'
import { invalidatePortfolioServerCache, getTechnologiesData } from '@/lib/server-data'
import { publicCacheHeaders } from '@/lib/http-cache'

export async function GET() {
  const technologies = await getTechnologiesData()
  return NextResponse.json({ technologies }, { headers: publicCacheHeaders(false, 60, 300) })
}

export async function POST(req: NextRequest) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })
  }
  const body = await req.json()
  const { name, color } = body
  const cleanName = typeof name === 'string' ? name.trim() : ''
  const resolvedSlug = slugify(cleanName)
  if (!cleanName || !resolvedSlug) return NextResponse.json({ error: 'Nome obrigatório.' }, { status: 400 })
  try {
    const tech = await db.technology.create({ data: { name: cleanName, slug: resolvedSlug, color: color || null } })
    invalidatePortfolioServerCache()
    return NextResponse.json({ technology: { ...tech, projectCount: 0 } }, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Tecnologia já existe.' }, { status: 400 })
  }
}
