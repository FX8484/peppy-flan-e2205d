import { useState } from 'react'
import { Link, Outlet, createFileRoute, redirect, useNavigate, useRouterState } from '@tanstack/react-router'
import {
  ArrowDownToLine,
  ArrowLeftRight,
  ArrowUpFromLine,
  CandlestickChart,
  Copy,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
} from 'lucide-react'
import { toast } from 'sonner'

import { DemoBadge, Wordmark } from '@/components/brand'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { cn } from '@/lib/utils'
import { getWallet, logout } from '@/server/wallet.functions'

export const Route = createFileRoute('/_app')({
  loader: async () => {
    const wallet = await getWallet()
    if (!wallet) throw redirect({ to: '/' })
    return wallet
  },
  component: AppLayout,
})

const NAV = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/markets', label: 'Markets', icon: CandlestickChart },
  { to: '/transactions', label: 'Transactions', icon: History },
  { to: '/deposit', label: 'Deposit', icon: ArrowDownToLine },
  { to: '/withdraw', label: 'Withdraw', icon: ArrowUpFromLine },
  { to: '/transfer', label: 'Transfer', icon: ArrowLeftRight },
] as const

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const path = useRouterState({ select: (s) => s.location.pathname })
  return (
    <nav className="flex flex-col gap-1">
      {NAV.map(({ to, label, icon: Icon }, i) => (
        <div key={to}>
          {i === 3 && <div className="mx-3 my-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground/70">Wallet</div>}
          <Link
            to={to}
            onClick={onNavigate}
            className={cn(
              'group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-foreground',
              path === to && 'bg-sidebar-accent text-foreground',
            )}
          >
            {path === to && <span className="absolute inset-y-2 left-0 w-0.5 rounded-full bg-primary shadow-[0_0_10px_var(--primary)]" />}
            <Icon className={cn('size-[18px]', path === to && 'text-primary')} />
            {label}
          </Link>
        </div>
      ))}
    </nav>
  )
}

function AppLayout() {
  const wallet = Route.useLoaderData()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  const signOut = async () => {
    await logout()
    await navigate({ to: '/' })
  }

  const copyId = async () => {
    await navigator.clipboard.writeText(wallet.walletId)
    toast.success('Wallet ID copied')
  }

  const AccountCard = (
    <div className="rounded-2xl border bg-background/40 p-3">
      <div className="flex items-center gap-3">
        <div className="flex size-9 items-center justify-center rounded-full bg-gradient-to-br from-primary to-glow font-display text-sm font-bold text-primary-foreground">
          {wallet.displayName.slice(0, 1).toUpperCase()}
        </div>
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold">{wallet.displayName}</div>
          <button onClick={copyId} className="num flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground">
            {wallet.walletId} <Copy className="size-3" />
          </button>
        </div>
      </div>
      <Button variant="ghost" size="sm" onClick={signOut} className="mt-2 w-full justify-start text-muted-foreground">
        <LogOut className="size-4" /> Sign out
      </Button>
    </div>
  )

  return (
    <div className="min-h-dvh bg-background">
      <div className="pointer-events-none fixed -top-40 right-0 size-[36rem] rounded-full bg-primary/[0.07] blur-[120px]" />
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-sidebar-border bg-sidebar/90 p-4 backdrop-blur lg:flex">
        <Link to="/dashboard" className="px-2 py-2">
          <Wordmark />
        </Link>
        <div className="mt-8 flex-1">
          <NavLinks />
        </div>
        {AccountCard}
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b bg-background/75 px-4 backdrop-blur-xl sm:px-6">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu">
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="flex w-72 flex-col bg-sidebar p-4">
              <SheetHeader className="p-0">
                <SheetTitle><Wordmark /></SheetTitle>
                <SheetDescription className="sr-only">Main navigation</SheetDescription>
              </SheetHeader>
              <div className="mt-6 flex-1"><NavLinks onNavigate={() => setOpen(false)} /></div>
              {AccountCard}
            </SheetContent>
          </Sheet>
          <Link to="/dashboard" className="lg:hidden"><Wordmark className="[&_svg]:size-7 [&>span]:text-lg" /></Link>
          <div className="ml-auto flex items-center gap-3">
            <DemoBadge className="hidden sm:inline-flex" />
            <div className="hidden items-center gap-2 rounded-full border bg-card px-3 py-1.5 text-xs md:flex">
              <span className="size-2 animate-pulse rounded-full bg-up" /> Markets open
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-content px-4 py-6 sm:px-6 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
