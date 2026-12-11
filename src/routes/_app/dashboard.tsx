import { useMemo, useState } from 'react'
import { Link, createFileRoute } from '@tanstack/react-router'
import { ArrowDownToLine, ArrowLeftRight, ArrowUpFromLine, ChevronRight, Eye, EyeOff } from 'lucide-react'

import { CoinIcon } from '@/components/brand'
import { AreaChart, Donut, Sparkline } from '@/components/charts'
import { Button } from '@/components/ui/button'
import { ChangePill, Panel, TxRow } from '@/components/wallet-ui'
import { BTC_PRICE, fmt, series } from '@/lib/market'
import { useLivePrices, useWallet } from '@/lib/use-wallet'
import { cn } from '@/lib/utils'

export const Route = createFileRoute('/_app/dashboard')({
  head: () => ({ meta: [{ title: 'Dashboard · Looniechain' }] }),
  component: Dashboard,
})

const RANGES = {
  '24H': { points: 48, step: 30 * 60e3, vol: 0.004, drift: 0.012 },
  '7D': { points: 56, step: 3 * 3600e3, vol: 0.01, drift: 0.04 },
  '30D': { points: 60, step: 12 * 3600e3, vol: 0.016, drift: 0.09 },
  '1Y': { points: 73, step: 5 * 864e5, vol: 0.03, drift: 0.42 },
} as const
type Range = keyof typeof RANGES

function Greeting() {
  const h = new Date().getHours()
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'
}

function Dashboard() {
  const w = useWallet()
  const live = useLivePrices()
  const [range, setRange] = useState<Range>('7D')
  const [hidden, setHidden] = useState(false)

  const chart = useMemo(() => {
    const r = RANGES[range]
    const values = series(`pf-${range}`, r.points, w.totalBtc, r.vol, r.drift)
    const now = Date.now()
    const labels = values.map((_, i) =>
      new Date(now - (r.points - 1 - i) * r.step).toLocaleString('en-US', range === '24H' ? { hour: '2-digit', minute: '2-digit' } : { month: 'short', day: 'numeric', hour: range === '7D' ? '2-digit' : undefined }),
    )
    return { values, labels, change: ((values.at(-1)! - values[0]) / values[0]) * 100 }
  }, [range, w.totalBtc])

  const mask = (s: string) => (hidden ? '••••••' : s)
  const gainers = [...live].sort((a, b) => b.change24h - a.change24h)

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4 animate-fade-up">
        <div>
          <p className="text-sm text-muted-foreground"><Greeting />,</p>
          <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">{w.displayName}</h1>
        </div>
        <div className="grid w-full grid-cols-3 gap-2 sm:w-auto">
          <Button asChild className="h-11 rounded-xl font-semibold"><Link to="/deposit"><ArrowDownToLine className="size-4" /> Deposit</Link></Button>
          <Button asChild variant="secondary" className="h-11 rounded-xl border font-semibold"><Link to="/withdraw"><ArrowUpFromLine className="size-4" /> Withdraw</Link></Button>
          <Button asChild variant="secondary" className="h-11 rounded-xl border font-semibold"><Link to="/transfer"><ArrowLeftRight className="size-4" /> Transfer</Link></Button>
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1fr_340px]">
        <Panel className="relative overflow-hidden">
          <div className="pointer-events-none absolute -right-20 -top-24 size-72 rounded-full bg-primary/10 blur-3xl" />
          <div className="relative flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                Total Portfolio Balance
                <button onClick={() => setHidden((h) => !h)} aria-label={hidden ? 'Show balances' : 'Hide balances'} className="hover:text-foreground">
                  {hidden ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="num text-4xl font-semibold tracking-tight sm:text-5xl">{mask(fmt.units(w.totalBtc, 2))}</span>
                <span className="font-display text-xl font-bold text-primary">BTC</span>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-3 text-sm">
                <span className="num text-muted-foreground">≈ {mask(fmt.usd(w.totalUsd, 0))}</span>
                <ChangePill value={w.change24hPct} />
                <span className="num text-xs text-muted-foreground">{mask(`${w.change24hUsd >= 0 ? '+' : ''}${fmt.compactUsd(w.change24hUsd)}`)} today</span>
              </div>
            </div>
            <div className="flex rounded-xl border bg-background/50 p-1" role="tablist" aria-label="Chart range">
              {(Object.keys(RANGES) as Range[]).map((r) => (
                <button
                  key={r}
                  role="tab"
                  aria-selected={range === r}
                  onClick={() => setRange(r)}
                  className={cn('rounded-lg px-3 py-1.5 text-xs font-semibold text-muted-foreground transition-colors', range === r && 'bg-primary text-primary-foreground')}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
          <div className="relative mt-4">
            <div className="mb-1 flex items-center gap-2 text-xs text-muted-foreground">
              Portfolio performance · {range} <ChangePill value={chart.change} />
            </div>
            <AreaChart values={chart.values} labels={chart.labels} format={(n) => `${fmt.units(n, 2)} BTC`} />
          </div>
        </Panel>

        <Panel title="Allocation">
          <div className="flex items-center justify-center py-2">
            <div className="relative">
              <Donut parts={w.holdings.map((h) => ({ label: h.symbol, value: h.btc, color: h.color }))} />
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-[11px] text-muted-foreground">Assets</span>
                <span className="font-display text-2xl font-bold">{w.holdings.length}</span>
              </div>
            </div>
          </div>
          <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
            {w.holdings.map((h) => (
              <li key={h.symbol} className="flex items-center gap-2">
                <span className="size-2 rounded-full" style={{ background: h.color }} />
                <span className="font-medium">{h.symbol}</span>
                <span className="num ml-auto text-muted-foreground">{((h.btc / w.totalBtc) * 100).toFixed(1)}%</span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <Panel title="Your balances" action={<span className="text-xs text-muted-foreground">Valued at demo market rates</span>}>
        <div className="-mx-4 overflow-x-auto sm:-mx-5">
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="text-left text-xs text-muted-foreground">
                <th className="px-4 pb-3 font-medium sm:px-5">Asset</th>
                <th className="pb-3 text-right font-medium">Balance</th>
                <th className="pb-3 text-right font-medium">Rate</th>
                <th className="pb-3 text-right font-medium">24h</th>
                <th className="pb-3 text-right font-medium">Value (USD)</th>
                <th className="px-4 pb-3 text-right font-medium sm:px-5">Value (BTC)</th>
              </tr>
            </thead>
            <tbody>
              {w.holdings.map((h) => (
                <tr key={h.symbol} className="border-t border-border/60 transition-colors hover:bg-accent/30">
                  <td className="px-4 py-3 sm:px-5">
                    <div className="flex items-center gap-3">
                      <CoinIcon symbol={h.symbol} color={h.color} size={34} />
                      <div>
                        <div className="font-semibold">{h.symbol}</div>
                        <div className="text-xs text-muted-foreground">{h.name}</div>
                      </div>
                    </div>
                  </td>
                  <td className="num text-right font-medium">{mask(fmt.units(h.units, h.price > 100 ? 4 : 2))}</td>
                  <td className="num text-right text-muted-foreground">{fmt.price(h.price)}</td>
                  <td className="text-right"><ChangePill value={h.change24h} /></td>
                  <td className="num text-right font-medium">{mask(fmt.usd(h.usd, 0))}</td>
                  <td className="num px-4 text-right text-primary sm:px-5">{mask(fmt.units(h.btc, 2))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <div className="grid gap-5 xl:grid-cols-[1.35fr_1fr]">
        <Panel
          title="Market overview"
          action={<Link to="/markets" className="flex items-center text-xs font-semibold text-primary hover:underline">All markets <ChevronRight className="size-3.5" /></Link>}
        >
          <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: 'BTC dominance', value: '57.8%' },
              { label: '24h volume', value: fmt.compactUsd(live.reduce((s, a) => s + a.volume24h, 0)) },
              { label: 'Top gainer', value: `${gainers[0].symbol} ${fmt.pct(gainers[0].change24h)}` },
              { label: 'Top loser', value: `${gainers.at(-1)!.symbol} ${fmt.pct(gainers.at(-1)!.change24h)}` },
            ].map((s) => (
              <div key={s.label} className="rounded-xl border bg-background/40 px-3 py-2.5">
                <div className="text-[11px] text-muted-foreground">{s.label}</div>
                <div className="num mt-0.5 text-sm font-semibold">{s.value}</div>
              </div>
            ))}
          </div>
          <ul className="divide-y divide-border/60">
            {live.slice(0, 6).map((a) => (
              <li key={a.symbol} className="flex items-center gap-3 py-2.5">
                <CoinIcon symbol={a.symbol} color={a.color} size={30} />
                <div className="w-20">
                  <div className="text-sm font-semibold">{a.symbol}</div>
                  <div className="text-[11px] text-muted-foreground">{a.name}</div>
                </div>
                <Sparkline values={series(a.symbol, 30, a.price, 0.03, a.change24h / 100)} up={a.change24h >= 0} className="hidden h-8 flex-1 sm:block" />
                <div className="ml-auto text-right">
                  <div className={cn('num text-sm font-semibold transition-colors duration-500', a.dir > 0 ? 'text-up' : a.dir < 0 ? 'text-down' : '')}>{fmt.price(a.price)}</div>
                  <div className="num text-[11px] text-muted-foreground">{(a.price / BTC_PRICE).toPrecision(4)} BTC</div>
                </div>
                <ChangePill value={a.change24h} className="w-20 justify-center" />
              </li>
            ))}
          </ul>
        </Panel>

        <Panel
          title="Recent transactions"
          action={<Link to="/transactions" className="flex items-center text-xs font-semibold text-primary hover:underline">View all <ChevronRight className="size-3.5" /></Link>}
        >
          <ul className="divide-y divide-border/60">
            {w.history.slice(0, 6).map((tx) => <TxRow key={tx.reference + tx.type} tx={tx} />)}
          </ul>
        </Panel>
      </div>
    </div>
  )
}
