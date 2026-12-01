import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { isAuthenticated } from '@/lib/auth'
import { projectIsReadable } from '@/lib/visibility'

interface RouteParams {
  params: Promise<{ id: string }>
}

export async function GET(_req: NextRequest, { params }: RouteParams) {
  const { id } = await params
  if (!(await projectIsReadable(id, await isAuthenticated()))) {
    return NextResponse.json({ error: 'Projeto não encontrado.' }, { status: 404 })
  }
  const endpoints = await db.apiEndpoint.findMany({
    where: { projectId: id },
    orderBy: { order: 'asc' },
  })
  return NextResponse.json({ endpoints })
}

export async function POST(req: NextRequest, { params }: RouteParams) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })
  }
  const { id } = await params
  const body = await req.json()
  const { method, path, title, description, parameters, headers, bodyExample, responseExample, order } = body
  if (!method || !path || !title) {
    return NextResponse.json({ error: 'Método, path e título são obrigatórios.' }, { status: 400 })
  }
  const maxOrder = await db.apiEndpoint.aggregate({ where: { projectId: id }, _max: { order: true } })
  const endpoint = await db.apiEndpoint.create({
    data: {
      projectId: id,
      method: method.toUpperCase(),
      path,
      title,
      description: description || null,
      parameters: parameters ? JSON.stringify(parameters) : null,
      headers: headers ? JSON.stringify(headers) : null,
      bodyExample: bodyExample || null,
      responseExample: responseExample || null,
      order: order ?? (maxOrder._max.order ?? 0) + 1,
    },
  })
  await db.activity.create({
    data: { projectId: id, type: 'updated', message: `Endpoint ${method.toUpperCase()} ${path} adicionado.` },
  })
  return NextResponse.json({ endpoint }, { status: 201 })
}
