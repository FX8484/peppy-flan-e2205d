import { randomBytes, randomInt, scryptSync, timingSafeEqual } from 'node:crypto'

const ID_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const LOWER = 'abcdefghjkmnpqrstuvwxyz'
const UPPER = 'ABCDEFGHJKLMNPQRSTUVWXYZ'
const DIGITS = '23456789'
const SYMBOLS = '@#$!'

const pick = (set: string) => set[randomInt(set.length)]

/** Wallet IDs look like LC-7KQ2-M9XT-4HRW (letters and digits only, no lookalikes). */
export function generateWalletId() {
  const block = () => Array.from({ length: 4 }, () => pick(ID_CHARS)).join('')
  return `LC-${block()}-${block()}-${block()}`
}

/** 12 characters, guaranteed upper, lower, digit and symbol — all typeable on the on-screen keyboard. */
export function generatePassword(length = 12) {
  const all = LOWER + UPPER + DIGITS + SYMBOLS
  const chars = [pick(UPPER), pick(LOWER), pick(DIGITS), pick(SYMBOLS)]
  while (chars.length < length) chars.push(pick(all))
  for (let i = chars.length - 1; i > 0; i--) {
    const j = randomInt(i + 1)
    ;[chars[i], chars[j]] = [chars[j], chars[i]]
  }
  return chars.join('')
}

/** 6-digit withdrawal PIN. */
export function generateWithdrawPin() {
  return Array.from({ length: 6 }, () => pick(DIGITS)).join('')
}

export function hashSecret(secret: string) {
  const salt = randomBytes(16).toString('hex')
  const hash = scryptSync(secret, salt, 32).toString('hex')
  return `scrypt$${salt}$${hash}`
}

export function verifySecret(secret: string, stored: string) {
  const [scheme, salt, hash] = stored.split('$')
  if (scheme !== 'scrypt' || !salt || !hash) return false
  const expected = Buffer.from(hash, 'hex')
  const actual = scryptSync(secret, salt, expected.length)
  return timingSafeEqual(expected, actual)
}

export function newToken() {
  return randomBytes(32).toString('base64url')
}

export function newReference(prefix: string) {
  return `${prefix}${Date.now().toString(36).toUpperCase()}${randomBytes(3).toString('hex').toUpperCase()}`
}
