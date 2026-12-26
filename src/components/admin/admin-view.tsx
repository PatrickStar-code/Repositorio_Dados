'use client'

import { useEffect } from 'react'
import { useAppCache } from '@/store/app-cache'
import { AdminLogin } from './admin-login'
import { AdminPanel } from './admin-panel'
import { LoadingState } from '@/components/shared/states'

export function AdminView() {
  const authenticated = useAppCache((s) => s.authenticated)
  const loadSession = useAppCache((s) => s.loadSession)
  const setAuthenticated = useAppCache((s) => s.setAuthenticated)

  useEffect(() => {
    if (authenticated === null) {
      loadSession().catch(() => setAuthenticated(false))
    }
  }, [authenticated, loadSession, setAuthenticated])

  if (authenticated === null) return <LoadingState message="Verificando acesso..." />
  if (!authenticated) return <AdminLogin onSuccess={() => setAuthenticated(true)} />
  return <AdminPanel onLogout={() => setAuthenticated(false)} />
}
