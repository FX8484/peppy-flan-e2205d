import { cn } from '@/lib/utils'

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" className={cn('size-9', className)}>
      <defs>
        <linearGradient id="lc-g" x1="4" y1="4" x2="44" y2="44">
          <stop stopColor="#FFD978" />
          <stop offset=".55" stopColor="#F0A92E" />
          <stop offset="1" stopColor="#3FE0D0" />
        </linearGradient>
      </defs>
      <path d="M24 3 42 13.5v21L24 45 6 34.5v-21L24 3Z" fill="#0B0F17" stroke="url(#lc-g)" strokeWidth="3" />
      <path d="M18 14v20h13" stroke="url(#lc-g)" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn('flex items-center gap-2.5', className)}>
      <LogoMark />
      <span className="font-display text-xl font-bold tracking-tight">
        Loonie<span className="text-gold-gradient">chain</span>
      </span>
    </span>
  )
}

export function DemoBadge({ className }: { className?: string }) {
  void className
  return null
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border border-glow/30 bg-glow/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-glow',
        className,
      )}
    >
      <span className="size-1.5 rounded-full bg-glow" />
      Demo · simulated funds
    </span>
  )
}

export function CoinIcon({ symbol, color, size = 36 }: { symbol: string; color: string; size?: number }) {
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center rounded-full font-display font-bold"
      style={{
        width: size,
        height: size,
        fontSize: size * (symbol.length > 3 ? 0.26 : 0.32),
        color,
        background: `radial-gradient(circle at 30% 25%, ${color}55, ${color}18 60%, transparent)`,
        boxShadow: `inset 0 0 0 1.5px ${color}66`,
      }}
      aria-hidden="true"
    >
      {symbol}
    </span>
  )
}
