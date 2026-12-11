// Demo market data and the opening portfolio for every Looniechain account.
// All figures here are simulated and labelled as such in the UI.

export type Asset = {
  symbol: string
  name: string
  price: number // USD
  change24h: number // percent
  high24h: number
  low24h: number
  volume24h: number // USD
  marketCap: number // USD
  color: string
  /** Opening allocation, expressed in BTC-equivalent. Totals 175,650 BTC. */
  allocationBtc: number
  networks: string[]
}

const a = (
  symbol: string,
  name: string,
  price: number,
  change24h: number,
  volume24h: number,
  marketCap: number,
  color: string,
  allocationBtc: number,
  networks: string[],
): Asset => ({
  symbol,
  name,
  price,
  change24h,
  high24h: price * (1 + Math.abs(change24h) / 100 + 0.012),
  low24h: price * (1 - Math.abs(change24h) / 100 - 0.009),
  volume24h,
  marketCap,
  color,
  allocationBtc,
  networks,
})

export const ASSETS: Asset[] = [
  a('BTC', 'Bitcoin', 96412.38, 2.41, 38.2e9, 1.91e12, '#F7931A', 120000, ['BTC', 'BEP20']),
  a('USDT', 'Tether', 1.0, 0.01, 72.4e9, 141.6e9, '#26A17B', 22500, ['TRC20', 'ERC20', 'BEP20', 'SOL']),
  a('ETH', 'Ethereum', 3618.92, 3.86, 21.7e9, 435.2e9, '#8C8CFF', 14800, ['ERC20', 'BEP20', 'ARB', 'OP']),
  a('SOL', 'Solana', 212.47, -1.92, 4.9e9, 101.3e9, '#14F195', 6200, ['SOL']),
  a('BNB', 'BNB', 712.15, 1.08, 2.1e9, 103.9e9, '#F3BA2F', 5100, ['BEP20']),
  a('XRP', 'XRP', 2.3142, -0.74, 6.8e9, 132.4e9, '#9AA7B8', 3850, ['XRP']),
  a('LTC', 'Litecoin', 118.36, 4.57, 1.2e9, 8.9e9, '#BFBBBB', 1200, ['LTC']),
  a('ADA', 'Cardano', 0.9821, -2.63, 1.4e9, 34.6e9, '#3468D1', 900, ['ADA']),
  a('DOGE', 'Dogecoin', 0.3812, 5.94, 3.6e9, 56.1e9, '#C2A633', 650, ['DOGE', 'BEP20']),
  a('TRX', 'TRON', 0.2694, 0.88, 0.9e9, 23.3e9, '#FF4D4F', 450, ['TRC20']),
]

export const ASSET_MAP = Object.fromEntries(ASSETS.map((x) => [x.symbol, x])) as Record<string, Asset>
export const BTC_PRICE = ASSET_MAP.BTC.price

/** Opening units held per asset, derived from the BTC-equivalent allocation. */
export const OPENING_UNITS: Record<string, number> = Object.fromEntries(
  ASSETS.map((x) => [x.symbol, (x.allocationBtc * BTC_PRICE) / x.price]),
)

export const NETWORKS = [
  { id: 'TRC20', label: 'TRC20 (USDT)', fee: 1 },
  { id: 'ERC20', label: 'ERC20 (Ethereum)', fee: 4.5 },
  { id: 'BEP20', label: 'BEP20 (BSC)', fee: 0.3 },
  { id: 'SOL', label: 'SOL (Solana)', fee: 0.05 },
  { id: 'BTC', label: 'BTC (Bitcoin)', fee: 6.2 },
  { id: 'XRP', label: 'XRP (Ripple)', fee: 0.2 },
  { id: 'LTC', label: 'LTC (Litecoin)', fee: 0.1 },
  { id: 'ARB', label: 'Arbitrum One', fee: 0.4 },
  { id: 'OP', label: 'Optimism', fee: 0.4 },
  { id: 'ADA', label: 'Cardano', fee: 0.3 },
  { id: 'DOGE', label: 'Dogecoin', fee: 0.5 },
] as const

export const NETWORK_IDS = NETWORKS.map((n) => n.id) as string[]
export const networkLabel = (id: string) => NETWORKS.find((n) => n.id === id)?.label ?? id
/** Network fee in USD terms, converted into the asset being sent. */
export const networkFeeUnits = (networkId: string, symbol: string) =>
  (NETWORKS.find((n) => n.id === networkId)?.fee ?? 1) / (ASSET_MAP[symbol]?.price ?? 1)

export type TxType = 'deposit' | 'withdraw' | 'transfer_in' | 'transfer_out'
export type Tx = {
  reference: string
  type: TxType
  asset: string
  amount: number
  network: string
  counterparty: string
  status: string
  createdAt: string // ISO
  opening?: boolean
}

/** Opening history shown for every account, relative to account creation. */
export function openingHistory(createdAt: Date): Tx[] {
  const t = (hoursBefore: number) => new Date(createdAt.getTime() - hoursBefore * 3600e3).toISOString()
  return [
    { reference: 'LCD8F21A90', type: 'deposit', asset: 'BTC', amount: 2500, network: 'BTC', counterparty: 'bc1q9h…7x2k', status: 'completed', createdAt: t(3), opening: true },
    { reference: 'LCD8E77C14', type: 'deposit', asset: 'USDT', amount: 18_500_000, network: 'TRC20', counterparty: 'TQn9…Yw4e', status: 'completed', createdAt: t(9), opening: true },
    { reference: 'LCT8E1B3F2', type: 'transfer_in', asset: 'ETH', amount: 1240.5, network: 'Internal', counterparty: 'LC-Q7RM-2KDW-H8PN', status: 'completed', createdAt: t(20), opening: true },
    { reference: 'LCW8D9A4C7', type: 'withdraw', asset: 'SOL', amount: 3200, network: 'SOL', counterparty: '7xKX…sU9p', status: 'completed', createdAt: t(31), opening: true },
    { reference: 'LCD8D02E55', type: 'deposit', asset: 'BNB', amount: 860, network: 'BEP20', counterparty: '0x4f2a…9c1d', status: 'completed', createdAt: t(46), opening: true },
    { reference: 'LCW8C7F190', type: 'withdraw', asset: 'XRP', amount: 145_000, network: 'XRP', counterparty: 'rPT1…kXz8', status: 'completed', createdAt: t(70), opening: true },
  ]
}

export type Holding = Asset & { units: number; usd: number; btc: number }

/** Opening units plus the effect of the account's own transactions. */
export function computeHoldings(txs: Pick<Tx, 'type' | 'asset' | 'amount'>[]): Holding[] {
  const units = { ...OPENING_UNITS }
  for (const tx of txs) {
    const sign = tx.type === 'deposit' || tx.type === 'transfer_in' ? 1 : -1
    units[tx.asset] = (units[tx.asset] ?? 0) + sign * tx.amount
  }
  return ASSETS.map((x) => {
    const u = Math.max(0, units[x.symbol] ?? 0)
    return { ...x, units: u, usd: u * x.price, btc: (u * x.price) / BTC_PRICE }
  })
}

/** Deterministic pseudo-random series used for charts. */
export function series(seed: string, points: number, end: number, volatility: number, drift = 0) {
  let h = 2166136261
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  const rand = () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507)
    h = Math.imul(h ^ (h >>> 13), 3266489909)
    return ((h ^= h >>> 16) >>> 0) / 4294967296
  }
  const out: number[] = [end]
  for (let i = 1; i < points; i++) {
    const prev = out[i - 1]
    out.push(prev * (1 - drift / points + (rand() - 0.5) * volatility))
  }
  return out.reverse()
}

export const fmt = {
  usd: (n: number, max = 2) =>
    n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: max, minimumFractionDigits: Math.min(2, max) }),
  compactUsd: (n: number) =>
    '$' + n.toLocaleString('en-US', { notation: 'compact', maximumFractionDigits: 2 }),
  units: (n: number, max = 4) => n.toLocaleString('en-US', { maximumFractionDigits: max }),
  price: (n: number) =>
    n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: n < 10 ? 4 : 2, minimumFractionDigits: 2 }),
  pct: (n: number) => `${n >= 0 ? '+' : ''}${n.toFixed(2)}%`,
}
