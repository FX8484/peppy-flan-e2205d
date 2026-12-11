import { ShieldCheck, Sparkles, Zap } from 'lucide-react'

import { CoinIcon, DemoBadge, Wordmark } from '@/components/brand'
import { Sparkline } from '@/components/charts'
import { ASSETS, fmt, series } from '@/lib/market'

/** Split-screen shell shared by the login and create-account pages. */
export function AuthShell({ children }: { children: React.ReactNode }) {
  const showcase = ASSETS.slice(0, 4)
  return (
    <div className="relative min-h-dvh overflow-hidden bg-background">
      <div className="bg-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_30%_40%,black,transparent_70%)]" />
      <div className="pointer-events-none absolute -left-40 -top-40 size-[34rem] rounded-full bg-primary/15 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-48 right-0 size-[30rem] rounded-full bg-glow/12 blur-[120px]" />

      <div className="relative mx-auto grid min-h-dvh max-w-content items-center gap-10 px-4 py-8 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
        <section className="hidden flex-col gap-10 lg:flex">
          <Wordmark />
          <div>
            <DemoBadge className="mb-5" />
            <h1 className="font-display text-5xl font-bold leading-[1.05] tracking-tight xl:text-6xl">
              The vault for your
              <br />
              <span className="text-gold-gradient">digital fortune.</span>
            </h1>
            <p className="mt-5 max-w-md text-lg text-muted-foreground">
              Track, deposit, transfer and withdraw across ten leading networks from one luminous command center.
            </p>
          </div>

          <div className="grid max-w-lg grid-cols-2 gap-3">
            {showcase.map((a, i) => (
              <div
                key={a.symbol}
                className="glass animate-float rounded-2xl p-4"
                style={{ animationDelay: `${i * -1.7}s` }}
              >
                <div className="flex items-center gap-2.5">
                  <CoinIcon symbol={a.symbol} color={a.color} size={30} />
                  <div className="min-w-0">
                    <div className="text-sm font-semibold">{a.symbol}/USD</div>
                    <div className="num text-xs text-muted-foreground">{fmt.price(a.price)}</div>
                  </div>
                  <span className={`num ml-auto text-xs font-semibold ${a.change24h >= 0 ? 'text-up' : 'text-down'}`}>
                    {fmt.pct(a.change24h)}
                  </span>
                </div>
                <Sparkline values={series(a.symbol, 30, a.price, 0.03, a.change24h / 100)} up={a.change24h >= 0} className="mt-3 h-8 w-full" />
              </div>
            ))}
          </div>

          <ul className="flex gap-6 text-sm text-muted-foreground">
            <li className="flex items-center gap-2"><ShieldCheck className="size-4 text-glow" /> Hashed credentials</li>
            <li className="flex items-center gap-2"><Zap className="size-4 text-primary" /> Instant transfers</li>
            <li className="flex items-center gap-2"><Sparkles className="size-4 text-glow" /> 10 assets</li>
          </ul>
        </section>

        <section className="mx-auto w-full max-w-md animate-fade-up">
          <div className="mb-6 flex items-center justify-between lg:hidden">
            <Wordmark />
            <DemoBadge />
          </div>
          {children}
        </section>
      </div>
    </div>
  )
}
