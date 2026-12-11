import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { Zap } from 'lucide-react'

import { AmountInput, AssetSelect, BalanceAside, Field, PinInput, Receipt, ReviewScreen, inputCls, type Detail } from '@/components/tx-flow'
import { Button } from '@/components/ui/button'
import { PageHeader, Panel } from '@/components/wallet-ui'
import { fmt } from '@/lib/market'
import { useWallet } from '@/lib/use-wallet'
import { formatWalletId } from '@/lib/wallet-id'
import { transfer } from '@/server/wallet.functions'

export const Route = createFileRoute('/_app/transfer')({
  head: () => ({ meta: [{ title: 'Transfer · Looniechain' }] }),
  component: TransferPage,
})

type Step = 'form' | 'review' | 'done'

function TransferPage() {
  const w = useWallet()
  const [step, setStep] = useState<Step>('form')
  const [asset, setAsset] = useState('ETH')
  const [amount, setAmount] = useState('')
  const [recipient, setRecipient] = useState('')
  const [pin, setPin] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [serverError, setServerError] = useState('')
  const [pending, setPending] = useState(false)
  const [reference, setReference] = useState('')

  const holding = w.holdings.find((h) => h.symbol === asset)
  const n = Number(amount) || 0

  const review = (e: React.FormEvent) => {
    e.preventDefault()
    const next: Record<string, string> = {}
    if (n <= 0) next.amount = 'Enter an amount greater than zero.'
    else if (n > (holding?.units ?? 0)) next.amount = 'Amount exceeds your available balance.'
    if (!/^LC-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(recipient)) next.recipient = 'Enter a Wallet ID like LC-XXXX-XXXX-XXXX.'
    else if (recipient === w.walletId) next.recipient = 'You cannot transfer to your own wallet.'
    if (pin.length !== 6) next.pin = 'Enter your 6-digit withdrawal password.'
    setErrors(next)
    if (!Object.keys(next).length) {
      setServerError('')
      setStep('review')
    }
  }

  const confirm = async () => {
    setPending(true)
    setServerError('')
    try {
      const res = await transfer({ data: { asset, amount: n, recipient, pin } })
      if (!res.ok) return setServerError(res.error)
      setReference(res.reference)
      setStep('done')
      await w.refresh()
    } catch {
      setServerError('Transfer could not be processed. Please try again.')
    } finally {
      setPending(false)
    }
  }

  const details: Detail[] = [
    { label: 'Cryptocurrency', value: `${holding?.name} (${asset})` },
    { label: 'From', value: w.walletId, mono: true },
    { label: 'To', value: recipient, mono: true },
    { label: 'Amount', value: `${fmt.units(n, 8)} ${asset}`, mono: true, strong: true },
    { label: 'Value', value: fmt.usd(n * (holding?.price ?? 0)), mono: true },
    { label: 'Fee', value: 'Free · internal transfer' },
  ]

  return (
    <>
      <PageHeader title="Transfer" subtitle="Send crypto instantly to another Looniechain wallet, free of network fees." />
      <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
        <Panel className="sm:p-7">
          {step === 'form' && (
            <form onSubmit={review} className="space-y-5" noValidate>
              <Field id="t-asset" label="Cryptocurrency">
                <AssetSelect id="t-asset" value={asset} onChange={(s) => { setAsset(s); setAmount('') }} holdings={w.holdings} />
              </Field>
              <Field id="t-amount" label="Transfer amount" error={errors.amount} hint={<span className="num">Available {fmt.units(holding?.units ?? 0, 6)} {asset}</span>}>
                <AmountInput id="t-amount" value={amount} onChange={setAmount} asset={asset} max={holding?.units} />
              </Field>
              <Field id="t-recipient" label="Recipient Wallet ID" error={errors.recipient}>
                <input id="t-recipient" value={recipient} onChange={(e) => setRecipient(formatWalletId(e.target.value))} spellCheck={false} autoComplete="off" placeholder="LC-XXXX-XXXX-XXXX" className={`${inputCls} num tracking-wider`} />
              </Field>
              <Field id="t-pin" label="Withdrawal password" error={errors.pin}>
                <PinInput id="t-pin" value={pin} onChange={setPin} />
              </Field>
              <Button type="submit" className="h-12 w-full rounded-xl text-base font-semibold">Review transfer</Button>
            </form>
          )}
          {step === 'review' && (
            <ReviewScreen
              title="Confirm transfer"
              rows={details}
              warning="Internal transfers settle instantly and cannot be reversed. Double-check the recipient Wallet ID."
              error={serverError}
              pending={pending}
              confirmLabel="Confirm transfer"
              onBack={() => setStep('form')}
              onConfirm={confirm}
            />
          )}
          {step === 'done' && (
            <Receipt title="Transfer sent" rows={[{ label: 'Reference', value: reference, mono: true, strong: true }, ...details, { label: 'Status', value: 'Completed (simulated)' }]} onAgain={() => { setAmount(''); setPin(''); setStep('form') }} againLabel="New transfer" />
          )}
        </Panel>
        <div className="space-y-4">
          <BalanceAside holding={holding} />
          <div className="glass rounded-2xl p-5 text-sm text-muted-foreground">
            <Zap className="mb-2 size-5 text-primary" />
            Transfers between Looniechain wallets are instant and appear in both wallets’ transaction history.
          </div>
        </div>
      </div>
    </>
  )
}
