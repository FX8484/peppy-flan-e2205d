import { useId, useMemo, useState } from 'react'

type Pt = { x: number; y: number }

function toPath(values: number[], w: number, h: number, pad = 4) {
  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = max - min || 1
  const pts: Pt[] = values.map((v, i) => ({
    x: (i / (values.length - 1)) * w,
    y: pad + (1 - (v - min) / span) * (h - pad * 2),
  }))
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(' ')
  return { pts, d, min, max }
}

export function Sparkline({ values, up, className }: { values: number[]; up: boolean; className?: string }) {
  const id = useId()
  const { d } = toPath(values, 100, 32)
  const color = up ? 'var(--up)' : 'var(--down)'
  return (
    <svg viewBox="0 0 100 32" preserveAspectRatio="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity="0.28" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${d} L100,32 L0,32 Z`} fill={`url(#${id})`} />
      <path d={d} fill="none" stroke={color} strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

/** Interactive area chart with a hover crosshair and tooltip. */
export function AreaChart({
  values,
  labels,
  format,
}: {
  values: number[]
  labels: string[]
  format: (n: number) => string
}) {
  const id = useId()
  const W = 800
  const H = 260
  const { pts, d, min, max } = useMemo(() => toPath(values, W, H, 18), [values])
  const [hover, setHover] = useState<number | null>(null)
  const active = hover ?? pts.length - 1
  const p = pts[active]
  const grid = [0.25, 0.5, 0.75]

  return (
    <div className="relative">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="none"
        className="h-56 w-full touch-none sm:h-64"
        role="img"
        aria-label={`Portfolio value from ${format(values[0])} to ${format(values[values.length - 1])}`}
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect()
          const i = Math.round(((e.clientX - r.left) / r.width) * (pts.length - 1))
          setHover(Math.max(0, Math.min(pts.length - 1, i)))
        }}
        onPointerLeave={() => setHover(null)}
      >
        <defs>
          <linearGradient id={`${id}-f`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="var(--primary)" stopOpacity="0.35" />
            <stop offset="1" stopColor="var(--primary)" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`${id}-s`} x1="0" x2="1">
            <stop offset="0" stopColor="var(--glow)" />
            <stop offset="1" stopColor="var(--primary)" />
          </linearGradient>
        </defs>
        {grid.map((g) => (
          <line key={g} x1="0" x2={W} y1={H * g} y2={H * g} stroke="var(--border)" strokeDasharray="3 6" vectorEffect="non-scaling-stroke" />
        ))}
        <path d={`${d} L${W},${H} L0,${H} Z`} fill={`url(#${id}-f)`} />
        <path d={d} fill="none" stroke={`url(#${id}-s)`} strokeWidth="2.25" vectorEffect="non-scaling-stroke" />
        <line x1={p.x} x2={p.x} y1="0" y2={H} stroke="var(--muted-foreground)" strokeOpacity="0.35" vectorEffect="non-scaling-stroke" />
      </svg>
      {/* Dot is HTML so it stays round when the SVG stretches */}
      <span
        className="pointer-events-none absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-background bg-primary shadow-[0_0_16px_var(--primary)]"
        style={{ left: `${(p.x / W) * 100}%`, top: `${(p.y / H) * 100}%` }}
      />
      <div
        className="pointer-events-none absolute top-1 rounded-lg border bg-popover/95 px-3 py-1.5 text-xs shadow-lg"
        style={{ left: `clamp(0px, calc(${(p.x / W) * 100}% - 70px), calc(100% - 150px))` }}
      >
        <div className="text-muted-foreground">{labels[active]}</div>
        <div className="num font-semibold">{format(values[active])}</div>
      </div>
      <div className="mt-1 flex justify-between text-[11px] text-muted-foreground">
        <span className="num">Low {format(min)}</span>
        <span className="num">High {format(max)}</span>
      </div>
    </div>
  )
}

/** Allocation donut. */
export function Donut({ parts, size = 168 }: { parts: { label: string; value: number; color: string }[]; size?: number }) {
  const total = parts.reduce((s, p) => s + p.value, 0) || 1
  const r = 42
  const c = 2 * Math.PI * r
  let offset = 0
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className="-rotate-90" aria-hidden="true">
      <circle cx="50" cy="50" r={r} fill="none" stroke="var(--muted)" strokeWidth="9" />
      {parts.map((p) => {
        const len = (p.value / total) * c
        const el = (
          <circle
            key={p.label}
            cx="50"
            cy="50"
            r={r}
            fill="none"
            stroke={p.color}
            strokeWidth="9"
            strokeDasharray={`${Math.max(0, len - 1.2)} ${c}`}
            strokeDashoffset={-offset}
          />
        )
        offset += len
        return el
      })}
    </svg>
  )
}
