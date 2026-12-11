import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { Search } from 'lucide-react'

import { CoinIcon } from '@/components/brand'
import { Sparkline } from '@/components/charts'
import { ChangePill, PageHeader, Panel } from '@/components/wallet-ui'
import { BTC_PRICE, fmt, series } from '@/lib/market'
import { useLivePrices } from '@/lib/use-wallet'
import { cn } from '@/lib/utils'

export const Route = createFileRoute('/_app/markets')({
  head: () => ({ meta: [{ title: 'Markets · Looniechain' }] }),
  component: Markets,
})

function Markets() {
  const live = useLivePrices()
  const [q, setQ] = useState('')
  const [sort, setSort] = useState<'cap' | 'change'>('cap')
  const rows = live
    .filter((a) => `${a.symbol} ${a.name}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => (sort === 'cap' ? b.marketCap - a.marketCap : b.change24h - a.change24h))

  return (
    <>
      <PageHeader title="Markets" subtitle="Demo exchange rates, 24-hour movements and volume across Looniechain assets." />
      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {live.slice(0, 4).map((a) => (
          <Panel key={a.symbol} className="p-4">
            <div className="flex items-center gap-2.5">
              <CoinIcon symbol={a.symbol} color={a.color} size={28} />
              <span className="text-sm font-semibold">{a.symbol}/USD</span>
              <ChangePill value={a.change24h} className="ml-auto hidden sm:inline-flex" />
            </div>
            <div className="num mt-3 text-xl font-semibold">{fmt.price(a.price)}</div>
            <Sparkline values={series(`${a.symbol}-m`, 40, a.price, 0.025, a.change24h / 100)} up={a.change24h >= 0} className="mt-2 h-10 w-full" />
          </Panel>
        ))}
      </div>
      <Panel
        title="All markets"
        action={
          <div className="flex items-center gap-2">
            <div className="flex h-9 items-center gap-2 rounded-lg border bg-background/50 px-2.5">
              <Search className="size-3.5 text-muted-foreground" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" aria-label="Search markets" className="w-24 bg-transparent text-sm outline-none sm:w-40" />
            </div>
            <div className="hidden rounded-lg border p-0.5 sm:flex">
              {(['cap', 'change'] as const).map((s) => (
                <button key={s} onClick={() => setSort(s)} className={cn('rounded-md px-2.5 py-1 text-xs font-semibold text-muted-foreground', sort === s && 'bg-accent text-foreground')}>
                  {s === 'cap' ? 'Market cap' : '24h change'}
                </button>
              ))}
            </div>
          </div>
        }
      >
        <div className="-mx-4 overflow-x-auto sm:-mx-5">
          <table className="w-full min-w-[820px] text-sm">
            <thead>
              <tr className="text-left text-xs text-muted-foreground">
                <th className="px-4 pb-3 font-medium sm:px-5">#</th>
                <th className="pb-3 font-medium">Asset</th>
                <th className="pb-3 text-right font-medium">Price</th>
                <th className="pb-3 text-right font-medium">In BTC</th>
                <th className="pb-3 text-right font-medium">24h</th>
                <th className="pb-3 text-right font-medium">24h high / low</th>
                <th className="pb-3 text-right font-medium">Volume</th>
                <th className="pb-3 text-right font-medium">Market cap</th>
                <th className="px-4 pb-3 text-right font-medium sm:px-5">7d</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((a, i) => (
                <tr key={a.symbol} className="border-t border-border/60 hover:bg-accent/30">
                  <td className="num px-4 py-3 text-muted-foreground sm:px-5">{i + 1}</td>
                  <td>
                    <div className="flex items-center gap-3">
                      <CoinIcon symbol={a.symbol} color={a.color} size={30} />
                      <div><div className="font-semibold">{a.symbol}</div><div className="text-xs text-muted-foreground">{a.name}</div></div>
                    </div>
                  </td>
                  <td className={cn('num text-right font-semibold transition-colors duration-500', a.dir > 0 ? 'text-up' : a.dir < 0 ? 'text-down' : '')}>{fmt.price(a.price)}</td>
                  <td className="num text-right text-muted-foreground">{(a.price / BTC_PRICE).toPrecision(4)}</td>
                  <td className="text-right"><ChangePill value={a.change24h} /></td>
                  <td className="num text-right text-xs text-muted-foreground">{fmt.price(a.high24h)}<br />{fmt.price(a.low24h)}</td>
                  <td className="num text-right">{fmt.compactUsd(a.volume24h)}</td>
                  <td className="num text-right">{fmt.compactUsd(a.marketCap)}</td>
                  <td className="px-4 sm:px-5"><Sparkline values={series(`${a.symbol}-7`, 28, a.price, 0.03, a.change24h / 60)} up={a.change24h >= 0} className="ml-auto h-8 w-24" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </>
  )
}
