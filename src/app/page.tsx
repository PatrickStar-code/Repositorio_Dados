import { AppShell } from '@/components/layout/app-shell'
import { isAuthenticated } from '@/lib/auth'
import { getCategoriesData, getDashboardData } from '@/lib/server-data'
import type { InitialAppData } from '@/store/app-cache'

export const dynamic = 'force-dynamic'

export default async function Home() {
  let initialData: InitialAppData | undefined

  try {
    const authenticated = await isAuthenticated()
    const [categories, dashboard] = await Promise.all([
      getCategoriesData(),
      getDashboardData(authenticated),
    ])
    initialData = { authenticated, categories, dashboard }
  } catch {
    // Graceful fallback to client-side fetching if DB is temporarily unreachable during SSR
    initialData = undefined
  }

  return <AppShell initialData={initialData} />
}
