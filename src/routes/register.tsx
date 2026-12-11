import { useState } from 'react'
import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import { ArrowRight, Check, Copy, Download, Loader2, ShieldAlert, UserRound } from 'lucide-react'
import { toast } from 'sonner'

import { AuthShell } from '@/components/auth-shell'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { register } from '@/server/wallet.functions'

export const Route = createFileRoute('/register')({
  head: () => ({ meta: [{ title: 'Create account · Looniechain' }] }),
  component: RegisterPage,
})

type Creds = Awaited<ReturnType<typeof register>>

function RegisterPage() {
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)
  const [creds, setCreds] = useState<Creds | null>(null)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (name.trim().length < 2) return setError('Enter a display name of at least 2 characters.')
    setPending(true)
    setError('')
    try {
      setCreds(await register({ data: { displayName: name.trim() } }))
    } catch {
      setError('We could not create your wallet. Please try again.')
    } finally {
      setPending(false)
    }
  }

  return (
    <AuthShell>
      <div className="glass rounded-3xl p-6 sm:p-8">{creds ? <Credentials creds={creds} /> : (
        <>
          <h2 className="font-display text-2xl font-bold tracking-tight">Create your wallet</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            We generate a unique Wallet ID, login password and withdrawal password for you.
          </p>
          <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
            <div className="space-y-1.5">
              <Label htmlFor="name">Display name</Label>
              <div className="flex h-12 items-center gap-3 rounded-xl border bg-input/40 px-3.5 focus-within:border-primary focus-within:ring-3 focus-within:ring-primary/20">
                <UserRound className="size-4 text-muted-foreground" />
                <input
                  id="name"
                  value={name}
                  maxLength={40}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Satoshi Trader"
                  className="h-full w-full bg-transparent outline-none placeholder:text-muted-foreground/60"
                />
              </div>
            </div>
            <ol className="space-y-2 rounded-xl border border-dashed p-4 text-sm text-muted-foreground">
              {['A Wallet ID in the LC-XXXX-XXXX-XXXX format', 'A strong 12-character login password', 'A 6-digit withdrawal password for withdrawals and transfers'].map((t, i) => (
                <li key={t} className="flex gap-3">
                  <span className="num flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/15 text-[11px] font-bold text-primary">{i + 1}</span>
                  {t}
                </li>
              ))}
            </ol>
            {error && <p role="alert" className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>}
            <Button type="submit" disabled={pending} className="h-12 w-full rounded-xl text-base font-semibold shadow-[0_10px_30px_-10px_var(--primary)]">
              {pending && <Loader2 className="size-4 animate-spin" />} Generate my wallet
            </Button>
          </form>
          <p className="mt-6 text-center text-sm text-muted-foreground">
            Already have a wallet?{' '}
            <Link to="/" className="font-semibold text-primary hover:underline">Sign in</Link>
          </p>
        </>
      )}</div>
    </AuthShell>
  )
}

function Credentials({ creds }: { creds: Creds }) {
  const navigate = useNavigate()
  const rows = [
    { label: 'Wallet ID', value: creds.walletId },
    { label: 'Login password', value: creds.password },
    { label: 'Withdrawal password', value: creds.withdrawPin },
  ]
  const [copied, setCopied] = useState<string | null>(null)

  const copy = async (label: string, value: string) => {
    await navigator.clipboard.writeText(value)
    setCopied(label)
    setTimeout(() => setCopied(null), 1500)
  }

  const download = () => {
    const text = `Looniechain credentials for ${creds.displayName}\n\n${rows.map((r) => `${r.label}: ${r.value}`).join('\n')}\n`
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain' }))
    const a = Object.assign(document.createElement('a'), { href: url, download: `looniechain-${creds.walletId}.txt` })
    a.click()
    URL.revokeObjectURL(url)
    toast.success('Credentials downloaded')
  }

  return (
    <div className="animate-fade-up">
      <div className="mb-4 flex size-12 items-center justify-center rounded-2xl bg-up/15 text-up">
        <Check className="size-6" />
      </div>
      <h2 className="font-display text-2xl font-bold tracking-tight">Your wallet is ready, {creds.displayName}</h2>
      <p className="mt-1 text-sm text-muted-foreground">These credentials are shown only once. Save them somewhere safe.</p>
      <dl className="mt-6 space-y-3">
        {rows.map((r) => (
          <div key={r.label} className="flex items-center justify-between gap-3 rounded-xl border bg-background/50 px-4 py-3">
            <div className="min-w-0">
              <dt className="text-xs uppercase tracking-wider text-muted-foreground">{r.label}</dt>
              <dd className="num mt-0.5 truncate text-lg font-semibold text-primary">{r.value}</dd>
            </div>
            <Button variant="ghost" size="icon" aria-label={`Copy ${r.label}`} onClick={() => copy(r.label, r.value)}>
              {copied === r.label ? <Check className="size-4 text-up" /> : <Copy className="size-4" />}
            </Button>
          </div>
        ))}
      </dl>
      <p className="mt-4 flex gap-2 rounded-xl border border-primary/30 bg-primary/10 p-3 text-xs text-primary">
        <ShieldAlert className="size-4 shrink-0" /> Looniechain never shows passwords again after this screen.
      </p>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <Button variant="outline" className="h-11 rounded-xl" onClick={download}>
          <Download className="size-4" /> Download
        </Button>
        <Button className="h-11 rounded-xl font-semibold" onClick={() => navigate({ to: '/dashboard' })}>
          Enter dashboard <ArrowRight className="size-4" />
        </Button>
      </div>
    </div>
  )
}
