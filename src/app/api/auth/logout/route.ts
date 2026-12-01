import { NextResponse } from 'next/server'
import { destroySession, clearSessionCookie } from '@/lib/auth'

export async function POST() {
  await destroySession()
  const res = NextResponse.json({ ok: true })
  res.cookies.set(clearSessionCookie())
  return res
}
