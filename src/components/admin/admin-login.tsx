'use client'

import { useState } from 'react'
import { api } from '@/lib/api-client'
import { useNav } from '@/store/nav'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card } from '@/components/ui/card'
import { ShieldCheck, Lock, User, Loader2, ArrowLeft, KeyRound } from 'lucide-react'

export function AdminLogin({ onSuccess }: { onSuccess: () => void }) {
  const { go } = useNav()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      await api.login(username, password)
      onSuccess()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Credenciais inválidas.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-wrap flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-8">
      <div className="w-full max-w-sm">
        <button
          onClick={() => go({ name: 'dashboard' })}
          className="mb-4 inline-flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Voltar ao início
        </button>

        <Card className="login-card overflow-hidden border-border/60 bg-card/60 p-0 glass-card">
          <div className="login-head relative flex flex-col items-center gap-3 bg-gradient-to-br from-primary/15 via-card to-sky-500/10 p-8 text-center">
            <div className="absolute inset-0 bg-grid opacity-20" />
            <div className="relative flex h-14 w-14 items-center justify-center rounded-xl border border-primary/30 bg-primary/15 text-primary shadow-lg shadow-primary/20">
              <ShieldCheck className="h-7 w-7" />
            </div>
            <div className="relative">
              <h1 className="text-lg font-bold text-foreground">Área Administrativa</h1>
              <p className="mt-1 text-xs text-muted-foreground">Acesso restrito para gerenciamento da plataforma</p>
            </div>
          </div>

          <form onSubmit={submit} className="login-body space-y-4 p-6">
            <div className="space-y-1.5">
              <Label htmlFor="username" className="text-xs">Usuário</Label>
              <div className="relative">
                <User className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin"
                  className="h-9 pl-8"
                  autoComplete="username"
                  required
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password" className="text-xs">Senha</Label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="h-9 pl-8"
                  autoComplete="current-password"
                  required
                />
              </div>
            </div>

            {error && (
              <div className="err flex items-center gap-2 rounded-md bg-destructive/10 px-3 py-2 text-xs text-destructive">
                <span>⚠</span>
                <span>{error}</span>
              </div>
            )}

            <Button type="submit" disabled={loading} className="w-full gap-2">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
              Entrar
            </Button>

            <div className="demo-note rounded-md border border-border/60 bg-muted/20 px-3 py-2 text-[11px] text-muted-foreground">
              <span className="font-medium text-foreground">Credenciais de demonstração:</span>
              <br />
              Usuário: <code className="text-foreground">admin</code> · Senha: <code className="text-foreground">DataHub@2025</code>
            </div>
          </form>
        </Card>
      </div>
    </div>
  )
}