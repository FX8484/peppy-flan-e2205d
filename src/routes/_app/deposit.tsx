import { useMemo, useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { Check, Copy, Info } from 'lucide-react'

import { AmountInput, AssetSelect, BalanceAside, Field, NetworkSelect, Receipt, ReviewScreen, type Detail } from '@/components/tx-flow'
import { Button } from '@/components/ui/button'
import { PageHeader, Panel } from '@/components/wallet-ui'
import { ASSET_MAP, fmt, networkLabel } from '@/lib/market'
import { useWallet } from '@/lib/use-wallet'
import { deposit } from '@/server/wallet.functions'

export const Route = createFileRoute('/_app/deposit')({
  head: () => ({ meta: [{ title: 'Deposit · Looniechain' }] }),
  component: DepositPage,
})

/** Deterministic demo deposit address per wallet, asset and network. */
function demoAddress(walletId: string, asset: string, network: string) {
  let h = 0x811c9dc5
  const out: string[] = []
  for (let i = 0; i < 40; i++) {
    for (const c of `${walletId}${asset}${network}${i}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
    out.push('0123456789abcdef'[(h >>> 0) % 16])
  }
  const hex = out.join('')
  const prefix: Record<string, string> = { TRC20: 'T', BTC: 'bc1q', SOL: '', XRP: 'r', LTC: 'ltc1q', ADA: 'addr1', DOGE: 'D' }
  return network in prefix ? `${prefix[network]}${hex.slice(0, 34)}` : `0x${hex}`
}

type Step = 'form' | 'review' | 'done'

function DepositPage() {
  const w = useWallet()
  const [step, setStep] = useState<Step>('form')
  const [asset, setAsset] = useState('BTC')
  const [network, setNetwork] = useState('BTC')
  const [amount, setAmount] = useState('')
  const [error, setError] = useState('')
  const [serverError, setServerError] = useState('')
  const [pending, setPending] = useState(false)
  const [reference, setReference] = useState('')
  const [copied, setCopied] = useState(false)

  const holding = w.holdings.find((h) => h.symbol === asset)
  const address = useMemo(() => demoAddress(w.walletId, asset, network), [w.walletId, asset, network])
  const n = Number(amount) || 0

  const selectAsset = (s: string) => {
    setAsset(s)
    setNetwork(ASSET_MAP[s].networks[0])
  }

  const copy = async () => {
    await navigator.clipboard.writeText(address)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  const confirm = async () => {
    setPending(true)
    setServerError('')
    try {
      const res = await deposit({ data: { asset, amount: n, network } })
      setReference(res.reference)
      setStep('done')
      await w.refresh()
    } catch {
      setServerError('Deposit could not be recorded. Please try again.')
    } finally {
      setPending(false)
    }
  }

  const details: Detail[] = [
    { label: 'Cryptocurrency', value: `${holding?.name} (${asset})` },
    { label: 'Network', value: networkLabel(network) },
    { label: 'Deposit address', value: address, mono: true },
    { label: 'Amount', value: `${fmt.units(n, 8)} ${asset}`, mono: true, strong: true },
    { label: 'Value', value: fmt.usd(n * (holding?.price ?? 0)), mono: true },
  ]

  return (
    <>
      <PageHeader title="Deposit" subtitle="Fund your Looniechain wallet from an external wallet or exchange." />
      <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
        <Panel className="sm:p-7">
          {step === 'form' && (
            <form
              className="space-y-5"
              noValidate
              onSubmit={(e) => {
                e.preventDefault()
                if (n <= 0) return setError('Enter an amount greater than zero.')
                setError('')
                setStep('review')
              }}
            >
              <Field id="d-asset" label="Cryptocurrency">
                <AssetSelect id="d-asset" value={asset} onChange={selectAsset} holdings={w.holdings} />
              </Field>
              <Field id="d-network" label="Deposit network">
                <NetworkSelect id="d-network" value={network} onChange={setNetwork} asset={asset} only={ASSET_MAP[asset].networks} />
              </Field>
              <div className="rounded-2xl border border-dashed border-primary/40 bg-primary/[0.04] p-4">
                <div className="text-xs uppercase tracking-wider text-muted-foreground">Your {asset} deposit address · {networkLabel(network)}</div>
                <div className="mt-2 flex items-center gap-3">
                  <code className="num min-w-0 flex-1 break-all text-sm text-primary">{address}</code>
                  <Button type="button" variant="outline" size="icon" onClick={copy} aria-label="Copy deposit address">
                    {copied ? <Check className="size-4 text-up" /> : <Copy className="size-4" />}
                  </Button>
                </div>
                <p className="mt-3 flex gap-2 text-xs text-muted-foreground">
                  <Info className="size-3.5 shrink-0" /> Send only {asset} on {networkLabel(network)} to this address. Demo address — simulated.
                </p>
              </div>
              <Field id="d-amount" label="Deposit amount" error={error}>
                <AmountInput id="d-amount" value={amount} onChange={setAmount} asset={asset} />
              </Field>
              <Button type="submit" className="h-12 w-full rounded-xl text-base font-semibold">Review deposit</Button>
            </form>
          )}
          {step === 'review' && (
            <ReviewScreen
              title="Confirm deposit"
              rows={details}
              warning="This is a simulated deposit: confirming credits your demo balance instantly."
              error={serverError}
              pending={pending}
              confirmLabel="Confirm deposit"
              onBack={() => setStep('form')}
              onConfirm={confirm}
            />
          )}
          {step === 'done' && (
            <Receipt title="Deposit credited" rows={[{ label: 'Reference', value: reference, mono: true, strong: true }, ...details, { label: 'Status', value: 'Completed (simulated)' }]} onAgain={() => { setAmount(''); setStep('form') }} againLabel="New deposit" />
          )}
        </Panel>
        <BalanceAside holding={holding} />
      </div>
    </>
  )
}
