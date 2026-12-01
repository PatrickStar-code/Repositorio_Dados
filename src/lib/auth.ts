import { db } from '@/lib/db'
import { cookies } from 'next/headers'

export const SESSION_COOKIE = 'datahub_session'
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7 // 7 days

function randomToken() {
  return Array.from({ length: 48 }, () => Math.floor(Math.random() * 36).toString(36)).join('') + Date.now().toString(36)
}

export async function createSession() {
  const token = randomToken()
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS)
  await db.adminSession.create({ data: { token, expiresAt } })
  return token
}

export async function getToken(): Promise<string | undefined> {
  const store = await cookies()
  return store.get(SESSION_COOKIE)?.value
}

export async function isAuthenticated(): Promise<boolean> {
  const token = await getToken()
  if (!token) return false
  const session = await db.adminSession.findUnique({ where: { token } })
  if (!session) return false
  if (session.expiresAt.getTime() < Date.now()) {
    await db.adminSession.delete({ where: { id: session.id } }).catch(() => {})
    return false
  }
  return true
}

export async function destroySession() {
  const token = await getToken()
  if (token) {
    await db.adminSession.deleteMany({ where: { token } }).catch(() => {})
  }
}

export function setSessionCookie(token: string) {
  return {
    name: SESSION_COOKIE,
    value: token,
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_TTL_MS / 1000,
  }
}

export function clearSessionCookie() {
  return {
    name: SESSION_COOKIE,
    value: '',
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  }
}
