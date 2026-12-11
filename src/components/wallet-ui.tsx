import { ArrowDownLeft, ArrowLeftRight, ArrowUpRight, TrendingDown, TrendingUp } from 'lucide-react'

import { CoinIcon } from '@/components/brand'
import { ASSET_MAP, fmt, networkLabel, type Tx } from '@/lib/market'
import { cn } from '@/lib/utils'

export function ChangePill({ value, className }: { value: number; className?: string }) {
  const up = value >= 0
  const Icon = up ? TrendingUp : TrendingDown
  return (
    <span
      className={cn(
        'num inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-semibold',
        up ? 'bg-up/12 text-up' : 'bg-down/12 text-down',
        className,
      )}
    >
      <Icon className="size-3" />
      {fmt.pct(value)}
    </span>
  )
}

export function PageHeader({ title, subtitle, children }: { title: string; subtitle?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4 animate-fade-up">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      {children}
    </div>
  )
}

export function Panel({ title, action, className, children }: { title?: string; action?: React.ReactNode; className?: string; children: React.ReactNode }) {
  return (
    <section className={cn('glass rounded-2xl p-4 sm:p-5 animate-fade-up', className)}>
      {(title || action) && (
        <div className="mb-4 flex items-center justify-between gap-3">
          {title && <h2 className="font-display text-base font-semibold tracking-tight">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  )
}

const TX_META = {
  deposit: { label: 'Deposit', icon: ArrowDownLeft, tone: 'text-up bg-up/12', sign: '+' },
  transfer_in: { label: 'Transfer in', icon: ArrowLeftRight, tone: 'text-glow bg-glow/12', sign: '+' },
  withdraw: { label: 'Withdrawal', icon: ArrowUpRight, tone: 'text-down bg-down/12', sign: '−' },
  transfer_out: { label: 'Transfer out', icon: ArrowLeftRight, tone: 'text-primary bg-primary/12', sign: '−' },
} as const

export function TxRow({ tx }: { tx: Tx }) {
  const meta = TX_META[tx.type]
  const asset = ASSET_MAP[tx.asset]
  const Icon = meta.icon
  const date = new Date(tx.createdAt)
  return (
    <li className="flex items-center gap-3 py-3">
      <span className={cn('flex size-9 shrink-0 items-center justify-center rounded-xl', meta.tone)}>
        <Icon className="size-4" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 text-sm font-semibold">
          {meta.label} {tx.asset}
          {tx.opening && <span className="rounded bg-muted px-1.5 text-[10px] font-medium text-muted-foreground">Opening</span>}
        </div>
        <div className="truncate text-xs text-muted-foreground">
          {tx.network === 'Internal' ? 'Looniechain internal' : networkLabel(tx.network)} · <span className="num">{tx.counterparty}</span>
        </div>
      </div>
      <div className="text-right">
        <div className={cn('num text-sm font-semibold', meta.sign === '+' ? 'text-up' : 'text-foreground')}>
          {meta.sign}
          {fmt.units(tx.amount, 6)} {tx.asset}
        </div>
        <div className="num text-[11px] text-muted-foreground">
          {asset ? fmt.usd(tx.amount * asset.price, 0) : ''} · {date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}{' '}
          {date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
        </div>
      </div>
    </li>
  )
}

export { CoinIcon }
