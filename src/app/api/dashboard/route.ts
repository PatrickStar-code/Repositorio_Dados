import { NextResponse } from 'next/server'
import { isAuthenticated } from '@/lib/auth'
import { getDashboardData } from '@/lib/server-data'

export async function GET() {
  const includePrivate = await isAuthenticated()
  const data = await getDashboardData(includePrivate)
  return NextResponse.json(data)
}
