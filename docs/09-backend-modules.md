# 9. Backend Modules

NestJS modular monolith. Each module = controller (HTTP/DTOs/Swagger) + service
(logic, owns Prisma transactions) + dto/. ✅ = implemented, ◻︎ = specified.

## ✅ AuthModule
Register, login, refresh (rotating), logout (revoke), change-password,
forgot-password (mock), `me`. JWT access (15m) + refresh (30d) hashed into
`Session`. `JwtStrategy` (passport), global `JwtAuthGuard`/`RolesGuard`. Writes
`AuditLog` on auth events. Files: `auth.{module,service,controller}.ts`,
`strategies/jwt.strategy.ts`, `dto/*`.

## ✅ AccountsModule
List accounts + net-worth summary; account detail; balance. Ownership enforced.

## ✅ TransactionsModule
Paginated, filterable statement (`type/category/channel/status/search/from/to`);
transaction detail; `summary/by-category` aggregate (`groupBy`) for budgeting/
analytics. Ownership enforced via owned-account scoping.

## ✅ HealthModule
Liveness + `SELECT 1` DB probe.

## ◻︎ KycModule
Submit documents (Aadhaar/PAN/selfie/address as mock paths), simulated liveness
score, status lookup, admin review (approve/reject) updating `profileCompletion`.

## ✅ BeneficiariesModule
CRUD, verify (mock penny-drop), favorite toggle, ownership-checked.

## ✅ PaymentsModule (UPI/IMPS/NEFT)
Transfer (beneficiary / UPI id / bank account): opens `prisma.$transaction`,
validates balance, writes the debit ledger entry, decrements balance, invokes
`FraudService` (holds the txn as `PENDING` on HIGH/CRITICAL), emits a
`Notification`. Also UPI QR pay, request money, split bill. The transactional
heart of the app.

## ◻︎ CardsModule
List/detail, card transactions, freeze/unfreeze, control toggles (online/
international/atm), limit changes. Writes `AuditLog`.

## ◻︎ InvestmentsModule
Portfolio summary + asset allocation, holding detail with growth series,
watchlist, start-SIP. Aggregates `Investment`/`InvestmentHolding`.

## ◻︎ LoansModule
Loan list/detail, EMI schedule, statement, outstanding/next-due. Read-mostly over
the seeded amortization data; "Pay EMI" marks the next `LoanPayment` paid.

## ◻︎ RewardsModule
Balance + tier + progress, reward ledger, redeem, referrals.

## ◻︎ BudgetsModule
Get/set monthly caps, compute spent vs limit, insights.

## ✅ NotificationsModule
List/unread, unread-count, mark read, mark-all, delete. Producer (`create`) used
by Payments (and Fraud/Loans as they land).

## ✅ FraudModule
Rule engine evaluated on payment creation (see §11) + admin queue/triage
(`/admin/fraud`, role-gated).

## ◻︎ SupportModule
Tickets CRUD, threaded messages, agent assignment + status transitions.

## ◻︎ AiModule
Deterministic insight generation + Q&A grounded in the user's real aggregates
(see §10).

## ✅ AnalyticsModule / AdminModule (partial)
Platform KPI overview (`/admin/analytics/overview`) + customer list & 360
(`/admin/users`, `/admin/users/:id`), role-gated (see §12). KYC/tickets admin
CRUD still planned.

## Conventions recap

- **DTO validation** everywhere; unknown fields rejected.
- **Services own transactions**; controllers stay thin.
- **Consistent envelopes** via global interceptor/filter.
- **AuditLog** on sensitive writes; **ownership checks** on every customer read.
- **Swagger** decorators on every endpoint.
