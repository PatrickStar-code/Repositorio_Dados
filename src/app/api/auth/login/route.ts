import { NextRequest, NextResponse } from 'next/server'
import { createSession, setSessionCookie } from '@/lib/auth'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}))
    const username = String(body.username ?? '').trim()
    const password = String(body.password ?? '')

    const expectedUser = process.env.ADMIN_USERNAME ?? 'admin'
    const expectedPass = process.env.ADMIN_PASSWORD ?? ''

    if (!expectedPass) {
      return NextResponse.json({ error: 'Autenticação não configurada no servidor.' }, { status: 500 })
    }

    if (username !== expectedUser || password !== expectedPass) {
      return NextResponse.json({ error: 'Credenciais inválidas.' }, { status: 401 })
    }

    const token = await createSession()
    const res = NextResponse.json({ ok: true })
    res.cookies.set(setSessionCookie(token))
    return res
  } catch {
    return NextResponse.json({ error: 'Erro ao processar login.' }, { status: 500 })
  }
}
