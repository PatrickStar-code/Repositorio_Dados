'use client'

import { useEffect, useState } from 'react'
import { api } from '@/lib/api-client'
import { AdminLogin } from './admin-login'
import { AdminPanel } from './admin-panel'
import { LoadingState } from '@/components/shared/states'

export function AdminView() {
  const [authed, setAuthed] = useState<boolean | null>(null)

  useEffect(() => {
    api.session().then((r) => setAuthed(r.authenticated))
  }, [])

  if (authed === null) return <LoadingState message="Verificando acesso..." />
  if (!authed) return <AdminLogin onSuccess={() => setAuthed(true)} />
  return <AdminPanel onLogout={() => setAuthed(false)} />
}
