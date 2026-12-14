# ZENVY Platform

ZENVY is a web-first digital-asset wallet prototype. This repository contains a demo-only foundation; it is not a licensed crypto service and must not be used to custody or transfer real funds.

## Stack
- Next.js 15, React 19, TypeScript
- PostgreSQL 16, Prisma 6
- JWT HttpOnly cookie sessions, bcrypt password hashing, Zod validation
- Internal demo ledger (not a blockchain)

## Local setup
Requirements: Node.js 20.9+, Docker, npm.

```bash
cp .env.example .env
docker compose up -d
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run db:seed
npm run dev
```

Open http://localhost:3000.

## Safety boundary
No real deposits, withdrawals, exchange, blockchain signing, private-key storage, or real-value transfers are implemented. Demo credits are test data only. Before production, obtain Uzbekistan-specific legal review and any required authorizations; add a professional custody/key-management design, AML/KYC, transaction monitoring, rate limits, audit/reconciliation, security testing, backups, and incident response.
