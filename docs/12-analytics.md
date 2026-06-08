# 12. Analytics

Two audiences: **customer** analytics (personal spend/income/savings, in the
mobile Insights tab) and **platform** analytics (admin dashboards). Both are
computed from the ledger with Prisma `groupBy`/`aggregate` — no warehouse needed.

## Customer analytics (mobile)

| Metric | Source |
|--------|--------|
| Spend by category | `Transaction.groupBy(category)` debits, this month |
| Income vs expense | sum credits vs debits per month |
| Savings rate | `(income − expense) / income` |
| Net worth | Σ account balances (+ investments − loan outstanding) |
| Top merchants | `groupBy(merchantName)` by total |
| Budget adherence | `Budget.spent / limit` per category |

Exposed via `GET /transactions/summary/by-category` (implemented) and
`GET /budgets/insights` (planned).

## Platform analytics (admin)

`GET /admin/analytics/overview` returns the KPI block:

| KPI | Definition |
|-----|-----------|
| **Total deposits** | Σ successful CREDIT amounts |
| **Total withdrawals** | Σ successful DEBIT/TRANSFER amounts |
| **Revenue** | Σ loan interest accrued + card/processing fees (modeled) |
| **Active users** | users with ≥1 transaction in the last 30 days |
| **Loan volume** | Σ outstanding principal across active loans |
| **Investment volume** | Σ `Investment.currentValue` |
| **Fraud alerts** | count by `status`/`riskLevel` |
| **KYC success rate** | `APPROVED / submitted` documents |

Supporting series for charts:
- deposits vs withdrawals over time (daily/weekly buckets),
- new users per week (cohorts),
- fraud alerts by risk level (donut),
- loan book by type & investment AUM by type,
- KYC funnel (submitted → under review → approved/rejected).

## Implementation notes

- **Aggregation in SQL/Prisma**, not in app memory — `groupBy` + `_sum`/`_count`.
- **Date bucketing** via `date_trunc` (raw read-only query) for time series.
- **Caching:** overview KPIs cached in Redis (when enabled) with a short TTL; the
  app works without Redis (recomputes each call).
- **Money formatting** to INR (`en-IN`, lakh/crore grouping) at the edge only;
  storage/compute stays in paise-accurate Decimals.
- **Charts:** mobile uses Reanimated/Skia (donut, line, bars); admin uses a React
  charting lib (e.g. Recharts) inside Shadcn cards.
