import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { isAuthenticated } from '@/lib/auth'

interface RouteParams {
  params: Promise<{ id: string; endpointId: string }>
}

export async function PUT(req: NextRequest, { params }: RouteParams) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })
  }
  const { endpointId } = await params
  const body = await req.json()
  const data: Record<string, unknown> = {}
  if (body.method !== undefined) data.method = body.method.toUpperCase()
  if (body.path !== undefined) data.path = body.path
  if (body.title !== undefined) data.title = body.title
  if (body.description !== undefined) data.description = body.description || null
  if (body.parameters !== undefined) data.parameters = body.parameters ? JSON.stringify(body.parameters) : null
  if (body.headers !== undefined) data.headers = body.headers ? JSON.stringify(body.headers) : null
  if (body.bodyExample !== undefined) data.bodyExample = body.bodyExample || null
  if (body.responseExample !== undefined) data.responseExample = body.responseExample || null
  if (body.order !== undefined) data.order = body.order
  const endpoint = await db.apiEndpoint.update({ where: { id: endpointId }, data })
  return NextResponse.json({ endpoint })
}

export async function DELETE(_req: NextRequest, { params }: RouteParams) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })
  }
  const { endpointId } = await params
  await db.apiEndpoint.delete({ where: { id: endpointId } })
  return NextResponse.json({ ok: true })
}
