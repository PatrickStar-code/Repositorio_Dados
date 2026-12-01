import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { isAuthenticated } from '@/lib/auth'

const slugify = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

export async function GET() {
  const categories = await db.category.findMany({
    orderBy: { order: 'asc' },
    include: { _count: { select: { projects: true } } },
  })
  return NextResponse.json({
    categories: categories.map((c) => ({
      ...c,
      projectCount: c._count.projects,
      _count: undefined,
    })),
  })
}

export async function POST(req: NextRequest) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })
  }
  const body = await req.json()
  const { name, slug, icon, description, order } = body
  if (!name) return NextResponse.json({ error: 'Nome obrigatório.' }, { status: 400 })
  try {
    const category = await db.category.create({
      data: {
        name,
        slug: slug || slugify(name),
        icon: icon || 'folder',
        description: description || null,
        order: order ?? 0,
      },
    })
    return NextResponse.json({ category }, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Categoria já existe ou dados inválidos.' }, { status: 400 })
  }
}
