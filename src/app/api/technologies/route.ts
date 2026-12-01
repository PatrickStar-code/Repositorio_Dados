import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { isAuthenticated } from '@/lib/auth'

const slugify = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

export async function GET() {
  const technologies = await db.technology.findMany({
    orderBy: { name: 'asc' },
    include: { _count: { select: { projects: true } } },
  })
  return NextResponse.json({
    technologies: technologies.map((t) => ({ ...t, projectCount: t._count.projects, _count: undefined })),
  })
}

export async function POST(req: NextRequest) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })
  }
  const body = await req.json()
  const { name, color } = body
  if (!name) return NextResponse.json({ error: 'Nome obrigatório.' }, { status: 400 })
  try {
    const tech = await db.technology.create({ data: { name, slug: slugify(name), color: color || null } })
    return NextResponse.json({ technology: tech }, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Tecnologia já existe.' }, { status: 400 })
  }
}
