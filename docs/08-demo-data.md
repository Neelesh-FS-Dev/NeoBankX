# 8. Demo Data

Generator: [`backend/prisma/seed.ts`](../backend/prisma/seed.ts) + reference data
in [`backend/prisma/data/indian-data.ts`](../backend/prisma/data/indian-data.ts).

```bash
npm run db:seed        # or: prisma db seed   (configurable via .env)
```

## Properties

- **Deterministic.** A seeded PRNG (`mulberry32`) + a fixed reference date means
  every run produces the same dataset — stable demos and tests.
- **Idempotent.** Wipes all tables (FK-safe order) before inserting.
- **Configurable** via `.env`: `SEED_USERS`, `SEED_TRANSACTIONS`,
  `SEED_DEFAULT_PASSWORD`.
- **Consistent balances.** Per account, transactions are sorted chronologically
  and a running balance is computed; the account's final balance matches.

## Volumes (defaults)

| Entity | Count |
|--------|-------|
| Users | 100 (4 staff + 96 customers) |
| Accounts | ~300 (1–3 per customer) |
| Transactions | 5,000+ (with running balances) |
| Cards + card transactions | 100 cards, ~1,400 txns |
| Beneficiaries | ~250 |
| Investments + holdings | 50 portfolios, ~400 holdings |
| Loans + EMI rows | 50 loans, full amortization schedules |
| Notifications | ~220 |
| Fraud alerts | 20 |
| Support tickets + messages | 100 tickets, 1–3 messages each |
| Budgets | per-customer current-month caps |
| Devices + sessions | ~150 devices, ~100 sessions |
| Audit logs | 300 |

## Realism — Indian context

- **Names:** curated first/last name pools (Aarav Sharma, Priya Iyer, …).
- **Cities/States/PIN:** Mumbai/Maharashtra/400xx, Bengaluru/Karnataka/560xx, …
- **Mobiles:** valid-format 10-digit numbers starting 6–9.
- **Merchants:** Amazon, Flipkart, Swiggy, Zomato, Uber, Ola, DMart, BigBasket,
  Netflix, Spotify, IRCTC, Airtel, Jio, … each with a realistic amount range and
  spending category.
- **UPI IDs:** `name##@oksbi|okhdfcbank|okicici|ybl|paytm|…`.
- **Banks/IFSC, Mutual funds, Stocks (RELIANCE/TCS/INFY…), PAN/Aadhaar (masked).**

## Transaction realism

- Mix: ~18% income (salary via NEFT, P2P credits), ~12% P2P transfers, ~6%
  refunds, ~64% merchant debits; ~4% failed with a failure reason.
- Spread over the last 180 days; categories derived from the merchant.
- Salary credits sized ₹35k–₹1.8L; everyday spends within per-merchant ranges.

## Loan realism

Each loan gets a true reducing-balance **amortization schedule**: EMI computed
with the standard formula, then per-installment principal/interest split, running
balance, and statuses (`PAID` for elapsed months, `DUE`/`OVERDUE`/`UPCOMING`
ahead), with `outstanding`, `totalPaid`, and `nextDueDate` reconciled.

## Demo logins

Password for all seeded users = `SEED_DEFAULT_PASSWORD` (default `Password@123`).

```
admin@neobankx.dev      ADMIN
support@neobankx.dev    SUPPORT_AGENT
ops@neobankx.dev        OPERATIONS
fraud@neobankx.dev      FRAUD_ANALYST
<firstname.lastname###@example.com>   96 customers (see seed output for a sample)
```
