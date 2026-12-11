import { useEffect, useMemo, useState } from 'react'
import { getRouteApi, useRouter } from '@tanstack/react-router'

import { ASSETS, BTC_PRICE, computeHoldings, openingHistory } from '@/lib/market'

const appRoute = getRouteApi('/_app')

/** Account, holdings and merged transaction history for the signed-in wallet. */
export function useWallet() {
  const data = appRoute.useLoaderData()
  const router = useRouter()
  return useMemo(() => {
    const holdings = computeHoldings(data.transactions).sort((a, b) => b.btc - a.btc)
    const totalUsd = holdings.reduce((s, h) => s + h.usd, 0)
    const history = [...data.transactions, ...openingHistory(new Date(data.createdAt))].sort(
      (a, b) => +new Date(b.createdAt) - +new Date(a.createdAt),
    )
    const change24hUsd = holdings.reduce((s, h) => s + h.usd - h.usd / (1 + h.change24h / 100), 0)
    return {
      ...data,
      holdings,
      history,
      totalUsd,
      totalBtc: totalUsd / BTC_PRICE,
      change24hUsd,
      change24hPct: (change24hUsd / (totalUsd - change24hUsd)) * 100,
      refresh: () => router.invalidate(),
    }
  }, [data, router])
}

/** Simulated live ticker: nudges demo prices a little every few seconds. */
export function useLivePrices() {
  const [tick, setTick] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 2500)
    return () => clearInterval(id)
  }, [])
  return useMemo(
    () =>
      ASSETS.map((a, i) => {
        const wobble = tick === 0 ? 0 : Math.sin(tick * 1.7 + i * 2.3) * 0.0011
        return { ...a, price: a.price * (1 + wobble), change24h: a.change24h + wobble * 100, dir: Math.sign(wobble) }
      }),
    [tick],
  )
}
