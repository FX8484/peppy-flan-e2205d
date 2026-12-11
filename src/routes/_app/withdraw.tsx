import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { ShieldCheck } from 'lucide-react'

import { AmountInput, AssetSelect, BalanceAside, Field, NetworkSelect, PinInput, Receipt, ReviewScreen, inputCls, type Detail } from '@/components/tx-flow'
import { Button } from '@/components/ui/button'
import { PageHeader, Panel } from '@/components/wallet-ui'
import { fmt, networkFeeUnits, networkLabel } from '@/lib/market'
import { useWallet } from '@/lib/use-wallet'
import { withdraw } from '@/server/wallet.functions'

export const Route = createFileRoute('/_app/withdraw')({
  head: () => ({ meta: [{ title: 'Withdraw · Looniechain' }] }),
  component: WithdrawPage,
})

type Step = 'form' | 'review' | 'done'

function WithdrawPage() {
  const w = useWallet()
  const [step, setStep] = useState<Step>('form')
  const [asset, setAsset] = useState('USDT')
  const [amount, setAmount] = useState('')
  const [network, setNetwork] = useState('TRC20')
  const [address, setAddress] = useState('')
  const [pin, setPin] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [serverError, setServerError] = useState('')
  const [pending, setPending] = useState(false)
  const [reference, setReference] = useState('')

  const holding = w.holdings.find((h) => h.symbol === asset)
  const fee = networkFeeUnits(network, asset)
  const n = Number(amount) || 0
  const available = Math.max(0, (holding?.units ?? 0) - fee)

  const selectAsset = (s: string) => {
    setAsset(s)
    setAmount('')
    const nets = w.holdings.find((h) => h.symbol === s)?.networks ?? []
    if (!nets.includes(network)) setNetwork(nets[0] ?? network)
  }

  const review = (e: React.FormEvent) => {
    e.preventDefault()
    const next: Record<string, string> = {}
    if (n <= 0) next.amount = 'Enter an amount greater than zero.'
    else if (n > available) next.amount = 'Amount plus network fee exceeds your available balance.'
    if (!network) next.network = 'Select a withdrawal network.'
    if (address.trim().length < 12) next.address = 'Enter a valid destination wallet address.'
    if (pin.length !== 6) next.pin = 'Enter your 6-digit withdrawal password.'
    setErrors(next)
    if (Object.keys(next).length === 0) {
      setServerError('')
      setStep('review')
    }
  }

  const confirm = async () => {
    setPending(true)
    setServerError('')
    try {
      const res = await withdraw({ data: { asset, amount: n, network, address: address.trim(), pin } })
      if (!res.ok) return setServerError(res.error)
      setReference(res.reference)
      setStep('done')
      await w.refresh()
    } catch {
      setServerError('Withdrawal could not be processed. Please try again.')
    } finally {
      setPending(false)
    }
  }

  const reset = () => {
    setAmount('')
    setAddress('')
    setPin('')
    setStep('form')
  }

  const details: Detail[] = [
    { label: 'Cryptocurrency', value: `${holding?.name} (${asset})` },
    { label: 'Withdrawal network / channel', value: networkLabel(network) },
    { label: 'Destination address', value: address.trim(), mono: true },
    { label: 'Amount', value: `${fmt.units(n, 8)} ${asset}`, mono: true },
    { label: 'Network fee', value: `${fmt.units(fee, 8)} ${asset}`, mono: true },
    { label: 'Total debited', value: `${fmt.units(n + fee, 8)} ${asset}`, mono: true, strong: true },
    { label: 'Value', value: fmt.usd((n + fee) * (holding?.price ?? 0)), mono: true },
  ]

  return (
    <>
      <PageHeader title="Withdraw" subtitle="Send crypto from your Looniechain wallet to an external address." />
      <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
        <Panel className="sm:p-7">
          {step === 'form' && (
            <form onSubmit={review} className="space-y-5" noValidate>
              <Field id="w-asset" label="Cryptocurrency">
                <AssetSelect id="w-asset" value={asset} onChange={selectAsset} holdings={w.holdings} />
              </Field>
              <Field id="w-amount" label="Withdrawal amount" error={errors.amount} hint={<span className="num">Available {fmt.units(available, 6)} {asset}</span>}>
                <AmountInput id="w-amount" value={amount} onChange={setAmount} asset={asset} max={available} />
              </Field>
              <Field id="w-network" label="Withdrawal Network / Channel" error={errors.network} hint={<span className="num">Fee {fmt.units(fee, 6)} {asset}</span>}>
                <NetworkSelect id="w-network" value={network} onChange={setNetwork} asset={asset} />
              </Field>
              <Field id="w-address" label="Destination wallet address" error={errors.address}>
                <input id="w-address" value={address} onChange={(e) => setAddress(e.target.value)} spellCheck={false} autoComplete="off" placeholder={`Paste a ${networkLabel(network)} address`} className={`${inputCls} num`} />
              </Field>
              <Field id="w-pin" label="Withdrawal password" error={errors.pin}>
                <PinInput id="w-pin" value={pin} onChange={setPin} />
              </Field>
              <Button type="submit" className="h-12 w-full rounded-xl text-base font-semibold">Review withdrawal</Button>
            </form>
          )}
          {step === 'review' && (
            <ReviewScreen
              title="Confirm withdrawal"
              rows={details}
              warning="Make sure the destination address matches the selected network. Crypto sent on the wrong network cannot be recovered."
              error={serverError}
              pending={pending}
              confirmLabel="Confirm withdrawal"
              onBack={() => setStep('form')}
              onConfirm={confirm}
            />
          )}
          {step === 'done' && (
            <Receipt title="Withdrawal submitted" rows={[{ label: 'Reference', value: reference, mono: true, strong: true }, ...details, { label: 'Status', value: 'Completed (simulated)' }]} onAgain={reset} againLabel="New withdrawal" />
          )}
        </Panel>
        <div className="space-y-4">
          <BalanceAside holding={holding} />
          <div className="glass rounded-2xl p-5 text-sm text-muted-foreground">
            <ShieldCheck className="mb-2 size-5 text-glow" />
            Every withdrawal is protected by your 6-digit withdrawal password, which is separate from your login password.
          </div>
        </div>
      </div>
    </>
  )
}
