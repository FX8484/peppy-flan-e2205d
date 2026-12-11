import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { Inbox } from 'lucide-react'

import { PageHeader, Panel, TxRow } from '@/components/wallet-ui'
import { useWallet } from '@/lib/use-wallet'
import { cn } from '@/lib/utils'

export const Route = createFileRoute('/_app/transactions')({
  head: () => ({ meta: [{ title: 'Transactions · Looniechain' }] }),
  component: Transactions,
})

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'deposit', label: 'Deposits' },
  { id: 'withdraw', label: 'Withdrawals' },
  { id: 'transfer', label: 'Transfers' },
] as const

function Transactions() {
  const w = useWallet()
  const [filter, setFilter] = useState<(typeof FILTERS)[number]['id']>('all')
  const rows = w.history.filter((t) => filter === 'all' || t.type.startsWith(filter))

  return (
    <>
      <PageHeader title="Transactions" subtitle="Every deposit, withdrawal and transfer on this wallet. Demo transactions are simulated." />
      <Panel
        action={
          <div className="flex flex-wrap gap-1 rounded-xl border bg-background/50 p-1">
            {FILTERS.map((f) => (
              <button key={f.id} onClick={() => setFilter(f.id)} className={cn('rounded-lg px-3 py-1.5 text-xs font-semibold text-muted-foreground', filter === f.id && 'bg-primary text-primary-foreground')}>
                {f.label}
              </button>
            ))}
          </div>
        }
        title={`${rows.length} transactions`}
      >
        {rows.length ? (
          <ul className="divide-y divide-border/60">{rows.map((tx) => <TxRow key={tx.reference + tx.type} tx={tx} />)}</ul>
        ) : (
          <div className="flex flex-col items-center py-12 text-center text-sm text-muted-foreground">
            <Inbox className="mb-3 size-8" /> No transactions of this type yet.
          </div>
        )}
      </Panel>
    </>
  )
}
