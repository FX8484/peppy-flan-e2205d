/** Normalises any typed input into the LC-XXXX-XXXX-XXXX Wallet ID shape. */
export function formatWalletId(raw: string) {
  const s = raw.toUpperCase().replace(/[^A-Z0-9]/g, '')
  if (s.length <= 2) return s
  const body = (s.startsWith('LC') ? s.slice(2) : s).slice(0, 12)
  return ['LC', ...(body.match(/.{1,4}/g) ?? [])].join('-')
}
