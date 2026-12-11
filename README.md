# Looniechain

Looniechain is a premium, futuristic crypto wallet demo. It has login with an on-screen keyboard, account creation that generates a Wallet ID and passwords, and a dashboard showing a 175,650 BTC portfolio. It also has markets, transaction history, and deposit, withdraw and transfer flows. All funds and prices are simulated.

## Tech
TanStack Start (React 19), Tailwind CSS 4, shadcn/ui, Netlify Database (Postgres with Drizzle ORM), deployed on Netlify.

## Run locally
```bash
pnpm install
netlify dev --port 8889
```

## Demo account
The demo account is created by a database setup file (a migration).
- Wallet ID: `LC-5YQM-M8SL-TNXX`
- Login password: `ffdn@UV4TH$V`
- Withdrawal password: `362672`

## Roadmap
- Live market prices from a real data feed
- Password reset and changing the withdrawal password
