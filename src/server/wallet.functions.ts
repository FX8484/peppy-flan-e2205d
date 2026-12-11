import { createServerFn } from '@tanstack/react-start'
import { deleteCookie, getCookie, setCookie } from '@tanstack/react-start/server'
import { and, desc, eq, gt } from 'drizzle-orm'
import { z } from 'zod'

import { db } from '../../db/index'
import { accounts, sessions, transactions } from '../../db/schema'
import { ASSET_MAP, NETWORK_IDS, computeHoldings, networkFeeUnits, type Tx, type TxType } from '@/lib/market'
import {
  generatePassword,
  generateWalletId,
  generateWithdrawPin,
  hashSecret,
  newReference,
  newToken,
  verifySecret,
} from './security'

const COOKIE = 'lc_session'
const SESSION_DAYS = 7

async function startSession(accountId: number) {
  const token = newToken()
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 864e5)
  await db.insert(sessions).values({ token, accountId, expiresAt })
  setCookie(COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    expires: expiresAt,
  })
}

async function currentAccount() {
  const token = getCookie(COOKIE)
  if (!token) return null
  const [row] = await db
    .select({ id: accounts.id, walletId: accounts.walletId, displayName: accounts.displayName, withdrawHash: accounts.withdrawHash, createdAt: accounts.createdAt })
    .from(sessions)
    .innerJoin(accounts, eq(sessions.accountId, accounts.id))
    .where(and(eq(sessions.token, token), gt(sessions.expiresAt, new Date())))
  return row ?? null
}

async function requireAccount() {
  const account = await currentAccount()
  if (!account) throw new Error('Your session has expired. Please sign in again.')
  return account
}

async function accountTxs(accountId: number): Promise<Tx[]> {
  const rows = await db.select().from(transactions).where(eq(transactions.accountId, accountId)).orderBy(desc(transactions.createdAt))
  return rows.map((r) => ({
    reference: r.reference,
    type: r.type as TxType,
    asset: r.asset,
    amount: Number(r.amount),
    network: r.network,
    counterparty: r.counterparty,
    status: r.status,
    createdAt: r.createdAt.toISOString(),
  }))
}

const walletIdSchema = z.string().trim().toUpperCase().regex(/^LC-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/, 'Enter a Wallet ID like LC-XXXX-XXXX-XXXX')
const assetSchema = z.string().refine((s) => s in ASSET_MAP, 'Choose a supported cryptocurrency')
const amountSchema = z.number().positive('Enter an amount greater than zero').max(1e13)

// ---------- Auth ----------

export const getSession = createServerFn({ method: 'GET' }).handler(async () => {
  const account = await currentAccount()
  return account ? { walletId: account.walletId, displayName: account.displayName } : null
})

export const login = createServerFn({ method: 'POST' })
  .validator(z.object({ walletId: walletIdSchema, password: z.string().min(1, 'Enter your password').max(128) }))
  .handler(async ({ data }) => {
    const [account] = await db.select().from(accounts).where(eq(accounts.walletId, data.walletId))
    if (!account || !verifySecret(data.password, account.passwordHash)) {
      return { ok: false as const, error: 'Wallet ID or password is incorrect.' }
    }
    await startSession(account.id)
    return { ok: true as const }
  })

export const register = createServerFn({ method: 'POST' })
  .validator(z.object({ displayName: z.string().trim().min(2, 'Enter at least 2 characters').max(40) }))
  .handler(async ({ data }) => {
    const password = generatePassword()
    const withdrawPin = generateWithdrawPin()
    for (let attempt = 0; attempt < 5; attempt++) {
      const walletId = generateWalletId()
      const [created] = await db
        .insert(accounts)
        .values({ walletId, displayName: data.displayName, passwordHash: hashSecret(password), withdrawHash: hashSecret(withdrawPin) })
        .onConflictDoNothing()
        .returning({ id: accounts.id })
      if (created) {
        await startSession(created.id)
        return { walletId, password, withdrawPin, displayName: data.displayName }
      }
    }
    throw new Error('Could not create a wallet right now. Please try again.')
  })

export const logout = createServerFn({ method: 'POST' }).handler(async () => {
  const token = getCookie(COOKIE)
  if (token) await db.delete(sessions).where(eq(sessions.token, token))
  deleteCookie(COOKIE, { path: '/' })
  return { ok: true }
})

// ---------- Wallet ----------

export const getWallet = createServerFn({ method: 'GET' }).handler(async () => {
  const account = await currentAccount()
  if (!account) return null
  return {
    walletId: account.walletId,
    displayName: account.displayName,
    createdAt: account.createdAt.toISOString(),
    transactions: await accountTxs(account.id),
  }
})

async function availableUnits(accountId: number, asset: string) {
  const holdings = computeHoldings(await accountTxs(accountId))
  return holdings.find((h) => h.symbol === asset)?.units ?? 0
}

export const withdraw = createServerFn({ method: 'POST' })
  .validator(
    z.object({
      asset: assetSchema,
      amount: amountSchema,
      network: z.string().refine((n) => NETWORK_IDS.includes(n), 'Choose a withdrawal network'),
      address: z.string().trim().min(12, 'Enter a valid destination address').max(128),
      pin: z.string().min(1).max(32),
    }),
  )
  .handler(async ({ data }) => {
    const account = await requireAccount()
    if (!verifySecret(data.pin, account.withdrawHash)) return { ok: false as const, error: 'Withdrawal password is incorrect.' }
    const fee = networkFeeUnits(data.network, data.asset)
    if (data.amount + fee > (await availableUnits(account.id, data.asset))) {
      return { ok: false as const, error: 'Amount plus network fee exceeds your available balance.' }
    }
    const reference = newReference('LCW')
    await db.insert(transactions).values({
      accountId: account.id,
      reference,
      type: 'withdraw',
      asset: data.asset,
      amount: String(data.amount + fee),
      network: data.network,
      counterparty: data.address,
    })
    return { ok: true as const, reference, fee }
  })

export const deposit = createServerFn({ method: 'POST' })
  .validator(z.object({ asset: assetSchema, amount: amountSchema, network: z.string().refine((n) => NETWORK_IDS.includes(n)) }))
  .handler(async ({ data }) => {
    const account = await requireAccount()
    const reference = newReference('LCD')
    await db.insert(transactions).values({
      accountId: account.id,
      reference,
      type: 'deposit',
      asset: data.asset,
      amount: String(data.amount),
      network: data.network,
      counterparty: 'External wallet',
    })
    return { ok: true as const, reference }
  })

export const transfer = createServerFn({ method: 'POST' })
  .validator(z.object({ asset: assetSchema, amount: amountSchema, recipient: walletIdSchema, pin: z.string().min(1).max(32) }))
  .handler(async ({ data }) => {
    const account = await requireAccount()
    if (data.recipient === account.walletId) return { ok: false as const, error: 'You cannot transfer to your own wallet.' }
    if (!verifySecret(data.pin, account.withdrawHash)) return { ok: false as const, error: 'Withdrawal password is incorrect.' }
    const [recipient] = await db.select({ id: accounts.id }).from(accounts).where(eq(accounts.walletId, data.recipient))
    if (!recipient) return { ok: false as const, error: 'No Looniechain wallet exists with that Wallet ID.' }
    if (data.amount > (await availableUnits(account.id, data.asset))) {
      return { ok: false as const, error: 'Amount exceeds your available balance.' }
    }
    const reference = newReference('LCT')
    const base = { reference, asset: data.asset, amount: String(data.amount), network: 'Internal' }
    await db.insert(transactions).values([
      { ...base, accountId: account.id, type: 'transfer_out', counterparty: data.recipient },
      { ...base, accountId: recipient.id, type: 'transfer_in', counterparty: account.walletId },
    ])
    return { ok: true as const, reference }
  })
