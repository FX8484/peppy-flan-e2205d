import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowLeft, CheckCircle2, Eye, EyeOff, Loader2, LockKeyhole } from 'lucide-react'

import { CoinIcon } from '@/components/brand'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ASSET_MAP, NETWORKS, fmt, type Holding } from '@/lib/market'
import { cn } from '@/lib/utils'

export const inputCls =
  'h-12 w-full rounded-xl border bg-input/40 px-3.5 text-[15px] outline-none transition-colors placeholder:text-muted-foreground/60 focus:border-primary focus:ring-3 focus:ring-primary/20'

export function Field({ id, label, hint, error, children }: { id: string; label: string; hint?: React.ReactNode; error?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <Label htmlFor={id}>{label}</Label>
        {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
      </div>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  )
}

export function AssetSelect({ id, value, onChange, holdings }: { id: string; value: string; onChange: (v: string) => void; holdings: Holding[] }) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger id={id} className="!h-12 w-full rounded-xl bg-input/40 px-3.5">
        <SelectValue placeholder="Select cryptocurrency" />
      </SelectTrigger>
      <SelectContent>
        {holdings.map((h) => (
          <SelectItem key={h.symbol} value={h.symbol} className="py-2">
            <span className="flex items-center gap-2.5">
              <CoinIcon symbol={h.symbol} color={h.color} size={22} />
              <span className="font-semibold">{h.symbol}</span>
              <span className="text-muted-foreground">{h.name}</span>
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

const PRIMARY_NETWORKS = ['TRC20', 'ERC20', 'BEP20', 'SOL', 'BTC', 'XRP', 'LTC']

export function NetworkSelect({ id, value, onChange, asset, only }: { id: string; value: string; onChange: (v: string) => void; asset: string; only?: string[] }) {
  const recommended = ASSET_MAP[asset]?.networks ?? []
  const list = only ? NETWORKS.filter((n) => only.includes(n.id)) : NETWORKS
  const item = (n: (typeof NETWORKS)[number]) => (
    <SelectItem key={n.id} value={n.id} className="py-2">
      <span className="flex w-full items-center gap-2">
        {n.label}
        {recommended.includes(n.id) && <span className="rounded bg-up/15 px-1.5 text-[10px] font-semibold text-up">Supports {asset}</span>}
      </span>
    </SelectItem>
  )
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger id={id} className="!h-12 w-full rounded-xl bg-input/40 px-3.5">
        <SelectValue placeholder="Select network / channel" />
      </SelectTrigger>
      <SelectContent>
        {only ? (
          list.map(item)
        ) : (
          <>
            <SelectGroup>
              <SelectLabel>Main networks</SelectLabel>
              {list.filter((n) => PRIMARY_NETWORKS.includes(n.id)).map(item)}
            </SelectGroup>
            <SelectGroup>
              <SelectLabel>Other supported networks</SelectLabel>
              {list.filter((n) => !PRIMARY_NETWORKS.includes(n.id)).map(item)}
            </SelectGroup>
          </>
        )}
      </SelectContent>
    </Select>
  )
}

export function AmountInput({ id, value, onChange, asset, max }: { id: string; value: string; onChange: (v: string) => void; asset: string; max?: number }) {
  const price = ASSET_MAP[asset]?.price ?? 0
  const n = Number(value) || 0
  return (
    <div>
      <div className="flex h-12 items-center rounded-xl border bg-input/40 pr-2 focus-within:border-primary focus-within:ring-3 focus-within:ring-primary/20">
        <input
          id={id}
          inputMode="decimal"
          placeholder="0.00"
          value={value}
          onChange={(e) => onChange(e.target.value.replace(/[^0-9.]/g, '').replace(/(\..*)\./g, '$1'))}
          className="num h-full min-w-0 flex-1 bg-transparent px-3.5 text-[15px] outline-none placeholder:text-muted-foreground/60"
        />
        <span className="mr-2 text-sm font-semibold text-muted-foreground">{asset}</span>
        {max !== undefined && (
          <div className="flex gap-1">
            {[0.25, 0.5, 1].map((p) => (
              <button key={p} type="button" onClick={() => onChange(String(+(max * p).toFixed(8)))} className="rounded-md bg-primary/12 px-2 py-1 text-[11px] font-bold text-primary hover:bg-primary/20">
                {p === 1 ? 'MAX' : `${p * 100}%`}
              </button>
            ))}
          </div>
        )}
      </div>
      <p className="num mt-1 text-xs text-muted-foreground">≈ {fmt.usd(n * price)}</p>
    </div>
  )
}

export function PinInput({ id, value, onChange }: { id: string; value: string; onChange: (v: string) => void }) {
  const [show, setShow] = useState(false)
  return (
    <div className="flex h-12 items-center gap-3 rounded-xl border bg-input/40 px-3.5 focus-within:border-primary focus-within:ring-3 focus-within:ring-primary/20">
      <LockKeyhole className="size-4 text-muted-foreground" />
      <input
        id={id}
        type={show ? 'text' : 'password'}
        inputMode="numeric"
        autoComplete="off"
        maxLength={6}
        placeholder="6-digit withdrawal password"
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, ''))}
        className="num h-full w-full bg-transparent tracking-[0.3em] outline-none placeholder:tracking-normal placeholder:text-muted-foreground/60"
      />
      <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'} className="text-muted-foreground hover:text-foreground">
        {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
      </button>
    </div>
  )
}

export type Detail = { label: string; value: React.ReactNode; strong?: boolean; mono?: boolean }

export function DetailList({ rows }: { rows: Detail[] }) {
  return (
    <dl className="divide-y divide-border/60 rounded-xl border bg-background/40">
      {rows.map((r) => (
        <div key={r.label} className="flex items-start justify-between gap-4 px-4 py-3 text-sm">
          <dt className="shrink-0 text-muted-foreground">{r.label}</dt>
          <dd className={cn('min-w-0 break-all text-right', r.mono && 'num', r.strong && 'font-semibold text-primary')}>{r.value}</dd>
        </div>
      ))}
    </dl>
  )
}

export function ReviewScreen({
  title,
  rows,
  warning,
  error,
  pending,
  confirmLabel,
  onBack,
  onConfirm,
}: {
  title: string
  rows: Detail[]
  warning: string
  error?: string
  pending: boolean
  confirmLabel: string
  onBack: () => void
  onConfirm: () => void
}) {
  return (
    <div className="animate-fade-up space-y-5">
      <button onClick={onBack} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> Edit details
      </button>
      <div>
        <h2 className="font-display text-xl font-bold">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">Check every detail carefully before confirming.</p>
      </div>
      <DetailList rows={rows} />
      <p className="rounded-xl border border-primary/30 bg-primary/10 p-3 text-xs text-primary">{warning}</p>
      {error && <p role="alert" className="rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}
      <div className="grid gap-3 sm:grid-cols-2">
        <Button variant="outline" className="h-12 rounded-xl" onClick={onBack} disabled={pending}>Cancel</Button>
        <Button className="h-12 rounded-xl font-semibold" onClick={onConfirm} disabled={pending}>
          {pending && <Loader2 className="size-4 animate-spin" />} {confirmLabel}
        </Button>
      </div>
    </div>
  )
}

export function Receipt({ title, rows, onAgain, againLabel }: { title: string; rows: Detail[]; onAgain: () => void; againLabel: string }) {
  return (
    <div className="animate-fade-up space-y-5 text-center">
      <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-up/15 text-up shadow-[0_0_40px_-6px_var(--up)]">
        <CheckCircle2 className="size-8" />
      </div>
      <div>
        <h2 className="font-display text-xl font-bold">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">Simulated transaction recorded on your demo wallet.</p>
      </div>
      <div className="text-left"><DetailList rows={rows} /></div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Button variant="outline" className="h-12 rounded-xl" onClick={onAgain}>{againLabel}</Button>
        <Button asChild className="h-12 rounded-xl font-semibold"><Link to="/dashboard">Back to dashboard</Link></Button>
      </div>
    </div>
  )
}

/** Small balance summary shown beside every transaction form. */
export function BalanceAside({ holding }: { holding?: Holding }) {
  if (!holding) return null
  return (
    <div className="glass rounded-2xl p-5 animate-fade-up">
      <div className="flex items-center gap-3">
        <CoinIcon symbol={holding.symbol} color={holding.color} size={40} />
        <div>
          <div className="text-xs text-muted-foreground">Available {holding.name}</div>
          <div className="num text-xl font-semibold">{fmt.units(holding.units, 6)} {holding.symbol}</div>
        </div>
      </div>
      <dl className="mt-4 space-y-2 text-sm">
        <div className="flex justify-between"><dt className="text-muted-foreground">Value</dt><dd className="num">{fmt.usd(holding.usd, 0)}</dd></div>
        <div className="flex justify-between"><dt className="text-muted-foreground">In BTC</dt><dd className="num text-primary">{fmt.units(holding.btc, 4)} BTC</dd></div>
        <div className="flex justify-between"><dt className="text-muted-foreground">Rate</dt><dd className="num">{fmt.price(holding.price)}</dd></div>
      </dl>
    </div>
  )
}
