import { useState } from 'react'
import { ArrowBigUp, Delete, Eraser, Shuffle } from 'lucide-react'

import { cn } from '@/lib/utils'

const ROWS = ['1234567890', 'qwertyuiop', 'asdfghjkl', 'zxcvbnm']
const SYMBOLS = ['-', '@', '#', '$', '!']

type Props = {
  onKey: (char: string) => void
  onBackspace: () => void
  onClear: () => void
  /** Label of the field currently receiving input. */
  target: string
  className?: string
}

function shuffled(s: string) {
  const a = s.split('')
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a.join('')
}

/**
 * Virtual keyboard for entering credentials without the device keyboard.
 * Keys use onPointerDown + preventDefault so the focused input keeps focus.
 */
export function OnScreenKeyboard({ onKey, onBackspace, onClear, target, className }: Props) {
  const [shift, setShift] = useState(false)
  const [digits, setDigits] = useState(ROWS[0])

  const press = (fn: () => void) => ({
    onPointerDown: (e: React.PointerEvent) => e.preventDefault(),
    onClick: fn,
  })

  const keyCls =
    'flex h-10 min-w-0 flex-1 select-none items-center justify-center rounded-lg border border-border/70 bg-secondary/70 font-num text-sm font-medium text-foreground shadow-[inset_0_-2px_0_oklch(0_0_0/0.25)] transition-colors hover:border-primary/50 hover:bg-accent active:translate-y-px active:bg-primary/20 sm:h-11'

  return (
    <div className={cn('rounded-2xl border bg-background/60 p-2.5 sm:p-3', className)} aria-label="On-screen keyboard">
      <div className="mb-2 flex items-center justify-between px-1 text-[11px] uppercase tracking-wider text-muted-foreground">
        <span>
          Typing into <span className="font-semibold text-primary">{target}</span>
        </span>
        <button type="button" {...press(() => setDigits(shuffled(ROWS[0])))} className="flex items-center gap-1 hover:text-foreground">
          <Shuffle className="size-3" /> Scramble digits
        </button>
      </div>
      <div className="flex flex-col gap-1.5">
        {[digits, ...ROWS.slice(1)].map((row, ri) => (
          <div key={ri} className={cn('flex gap-1.5', ri === 2 && 'px-[4%]', ri === 3 && 'px-0')}>
            {ri === 3 && (
              <button
                type="button"
                aria-label="Shift"
                aria-pressed={shift}
                {...press(() => setShift((s) => !s))}
                className={cn(keyCls, 'flex-[1.5]', shift && 'border-primary bg-primary/20 text-primary')}
              >
                <ArrowBigUp className="size-4" />
              </button>
            )}
            {row.split('').map((ch) => {
              const out = shift ? ch.toUpperCase() : ch
              return (
                <button key={ch} type="button" {...press(() => onKey(out))} className={keyCls}>
                  {out}
                </button>
              )
            })}
            {ri === 3 && (
              <button type="button" aria-label="Backspace" {...press(onBackspace)} className={cn(keyCls, 'flex-[1.5]')}>
                <Delete className="size-4" />
              </button>
            )}
          </div>
        ))}
        <div className="flex gap-1.5">
          {SYMBOLS.map((s) => (
            <button key={s} type="button" {...press(() => onKey(s))} className={keyCls}>
              {s}
            </button>
          ))}
          <button type="button" {...press(onClear)} className={cn(keyCls, 'flex-[2] gap-1.5 text-xs text-muted-foreground')}>
            <Eraser className="size-3.5" /> Clear
          </button>
        </div>
      </div>
    </div>
  )
}
