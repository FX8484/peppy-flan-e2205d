import { integer, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core'

export const accounts = pgTable('accounts', {
  id: serial().primaryKey(),
  walletId: text('wallet_id').notNull().unique(),
  displayName: text('display_name').notNull(),
  passwordHash: text('password_hash').notNull(),
  withdrawHash: text('withdraw_hash').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export const sessions = pgTable('sessions', {
  token: text().primaryKey(),
  accountId: integer('account_id')
    .notNull()
    .references(() => accounts.id, { onDelete: 'cascade' }),
  expiresAt: timestamp('expires_at').notNull(),
})

export const transactions = pgTable('transactions', {
  id: serial().primaryKey(),
  accountId: integer('account_id')
    .notNull()
    .references(() => accounts.id, { onDelete: 'cascade' }),
  reference: text().notNull(),
  type: text().notNull(), // deposit | withdraw | transfer_in | transfer_out
  asset: text().notNull(),
  amount: text().notNull(), // decimal string, always positive
  network: text().notNull().default(''),
  counterparty: text().notNull().default(''),
  status: text().notNull().default('completed'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})
