import { useState } from 'react'
import { Link, createFileRoute, redirect, useNavigate } from '@tanstack/react-router'
import { Eye, EyeOff, Keyboard, KeyRound, Loader2, Wallet } from 'lucide-react'

import { AuthShell } from '@/components/auth-shell'
import { OnScreenKeyboard } from '@/components/onscreen-keyboard'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { formatWalletId } from '@/lib/wallet-id'
import { cn } from '@/lib/utils'
import { getSession, login } from '@/server/wallet.functions'

export const Route = createFileRoute('/')({
  beforeLoad: async () => {
    if (await getSession()) throw redirect({ to: '/dashboard' })
  },
  head: () => ({ meta: [{ title: 'Sign in · Looniechain' }] }),
  component: LoginPage,
})

type Field = 'walletId' | 'password'

function LoginPage() {
  const navigate = useNavigate()
  const [walletId, setWalletId] = useState('')
  const [password, setPassword] = useState('')
  const [active, setActive] = useState<Field>('walletId')
  const [showPw, setShowPw] = useState(false)
  const [showKb, setShowKb] = useState(true)
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  const set = (field: Field, value: string) => {
    setError('')
    if (field === 'walletId') setWalletId(formatWalletId(value))
    else setPassword(value.slice(0, 64))
  }
  const current = active === 'walletId' ? walletId : password

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!walletId || !password) return setError('Enter your Wallet ID and password.')
    setPending(true)
    try {
      const res = await login({ data: { walletId, password } })
      if (!res.ok) return setError(res.error)
      await navigate({ to: '/dashboard' })
    } catch {
      setError('Check your Wallet ID format (LC-XXXX-XXXX-XXXX) and try again.')
    } finally {
      setPending(false)
    }
  }

  const inputCls = (field: Field) =>
    cn(
      'flex h-12 w-full items-center gap-3 rounded-xl border bg-input/40 px-3.5 transition-colors focus-within:border-primary focus-within:ring-3 focus-within:ring-primary/20',
      active === field && 'border-primary/70',
    )

  return (
    <AuthShell>
      <div className="glass rounded-3xl p-6 sm:p-8">
        <h2 className="font-display text-2xl font-bold tracking-tight">Welcome back</h2>
        <p className="mt-1 text-sm text-muted-foreground">Sign in with your Looniechain Wallet ID.</p>

        <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="walletId">Wallet ID</Label>
            <div className={inputCls('walletId')}>
              <Wallet className="size-4 text-muted-foreground" />
              <input
                id="walletId"
                autoComplete="username"
                spellCheck={false}
                placeholder="LC-XXXX-XXXX-XXXX"
                value={walletId}
                onFocus={() => setActive('walletId')}
                onChange={(e) => set('walletId', e.target.value)}
                className="num h-full w-full bg-transparent text-[15px] tracking-wider outline-none placeholder:text-muted-foreground/60"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="password">Password</Label>
            <div className={inputCls('password')}>
              <KeyRound className="size-4 text-muted-foreground" />
              <input
                id="password"
                type={showPw ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Your login password"
                value={password}
                onFocus={() => setActive('password')}
                onChange={(e) => set('password', e.target.value)}
                className="num h-full w-full bg-transparent text-[15px] outline-none placeholder:text-muted-foreground/60"
              />
              <button
                type="button"
                onClick={() => setShowPw((s) => !s)}
                aria-label={showPw ? 'Hide password' : 'Show password'}
                className="text-muted-foreground hover:text-foreground"
              >
                {showPw ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowKb((s) => !s)}
            className="flex items-center gap-2 text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            <Keyboard className="size-4" /> {showKb ? 'Hide' : 'Show'} on-screen keyboard
          </button>

          {showKb && (
            <OnScreenKeyboard
              target={active === 'walletId' ? 'Wallet ID' : 'Password'}
              onKey={(ch) => set(active, current + ch)}
              onBackspace={() => set(active, active === 'walletId' ? walletId.replace(/-?.$/, '') : password.slice(0, -1))}
              onClear={() => set(active, '')}
              className="animate-fade-up"
            />
          )}

          {error && (
            <p role="alert" className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {error}
            </p>
          )}

          <Button type="submit" disabled={pending} className="h-12 w-full rounded-xl text-base font-semibold shadow-[0_10px_30px_-10px_var(--primary)]">
            {pending ? <Loader2 className="size-4 animate-spin" /> : null}
            Sign in to Looniechain
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          New to Looniechain?{' '}
          <Link to="/register" className="font-semibold text-primary hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </AuthShell>
  )
}
