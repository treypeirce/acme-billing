# Acme Billing API

Invoice issuance service (Express + TypeScript). Session-bearer auth on every
invoice route.

> **Sentinel fleet fixture.** Pins `jsonwebtoken@8.5.1` (CVE-2022-23539), used
> by `requireAuth` in `src/middleware/auth.ts` on the hot path for all
> `/invoices` traffic. Reachable on a live call path with a clean upstream fix,
> so Sentinel routes it to **FIX**. Intentional; do not deploy.

## Run
```bash
npm install && npm test
npm run dev   # http://localhost:8081
```

## API
- `GET /health`
- `POST /auth/token` → session token
- `POST /invoices` (bearer) → create an invoice
- `GET /invoices/:id` (bearer)
