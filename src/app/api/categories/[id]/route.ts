import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { isAuthenticated } from '@/lib/auth'
import { invalidatePortfolioServerCache } from '@/lib/server-data'

interface RouteParams {
  params: Promise<{ id: string }>
}

export async function PUT(req: NextRequest, { params }: RouteParams) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })
  }
  const { id } = await params
  const body = await req.json()
  try {
    const updated = await db.category.update({ where: { id }, data: body })
    invalidatePortfolioServerCache()
    return NextResponse.json({ category: updated })
  } catch {
    return NextResponse.json({ error: 'Erro ao atualizar categoria.' }, { status: 400 })
  }
}

export async function DELETE(_req: NextRequest, { params }: RouteParams) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })
  }
  const { id } = await params
  const count = await db.project.count({ where: { categoryId: id } })
  if (count > 0) {
    return NextResponse.json({ error: 'Não é possível excluir uma categoria com projetos vinculados.' }, { status: 400 })
  }
  await db.category.delete({ where: { id } })
  invalidatePortfolioServerCache()
  return NextResponse.json({ ok: true })
}
