# 7. Admin Dashboard

Next.js (App Router) + TypeScript + Tailwind + **Shadcn UI** + TanStack Query +
Zustand. Staff-only; authenticates against the same API with a JWT carrying a
staff role. All tables are server-paginated, filterable, and sortable.

## Access model

| Role | Sees |
|------|------|
| SUPPORT_AGENT | Tickets, customer 360 (read), notifications |
| OPERATIONS | KYC review, accounts lifecycle, users |
| FRAUD_ANALYST | Fraud queue, transaction forensics |
| ADMIN | Everything + platform analytics + user management |

Routes are guarded client-side (redirect) **and** server-side (every `/admin/*`
API enforces `@Roles`).

## Modules / pages

### Overview (`/`)
Platform KPIs at a glance: total deposits, total withdrawals, revenue, active
users, loan volume, investment volume, open fraud alerts, KYC success rate.
Charts: deposits vs withdrawals (area), new users (bar), fraud by risk (donut).
**API:** `GET /admin/analytics/overview`.

### User Management (`/users`)
- Searchable, paginated user table (name, email, status, KYC, role).
- **Customer 360** drawer: profile, accounts + balances, recent transactions,
  cards, loans, investments, tickets, devices, audit trail.
- Actions: suspend/activate, reset KYC, force-logout sessions.
- **API:** `GET /admin/users`, `GET /admin/users/:id`, `PATCH /admin/users/:id`.

### KYC Review (`/kyc`)
- Queue of `PENDING`/`UNDER_REVIEW` documents with previews + liveness score.
- Approve / reject with reason → updates `KycRecord` + user `profileCompletion`.
- **API:** `GET /admin/kyc`, `PATCH /kyc/:id/review`.

### Fraud Monitoring (`/fraud`)
- Alert queue sorted by `riskScore`, filter by `riskLevel`/`status`/`rule`.
- Detail: the flagged transaction, the rule(s) hit, the customer's recent
  velocity, device/location context.
- Actions: confirm fraud (freeze account/card), mark false-positive, resolve.
- **API:** `GET /admin/fraud`, `PATCH /admin/fraud/:id`.

### Transactions (`/transactions`)
- Global ledger explorer with rich filters (amount range, channel, category,
  status, date). Drill into any transaction; see linked legs and fraud alerts.
- **API:** `GET /admin/transactions`.

### Cards / Investments / Loans (`/cards`, `/investments`, `/loans`)
- Operational tables: card status & controls, investment volumes by type, loan
  book (outstanding, overdue EMIs, defaults).
- **API:** `GET /admin/cards|investments|loans`.

### Support Tickets (`/support`)
- Ticket board by status (Open/Pending/Resolved/Closed), assign to agent, reply
  in-thread, set priority. SLA timers.
- **API:** `GET /admin/tickets`, `PATCH /admin/tickets/:id`, `POST /tickets/:id/messages`.

### Notifications (`/notifications`)
- Broadcast composer (segment by tier/city/status) and delivery history.
- **API:** `POST /admin/notifications/broadcast`, `GET /admin/notifications`.

### Analytics (`/analytics`)
- Deep dashboards: cohort growth, spend categories platform-wide, loan/investment
  trends, fraud rate over time, KYC funnel.
- **API:** `GET /admin/analytics/*`.

## UX standards

- Shadcn `DataTable` (TanStack Table) with column visibility, CSV export.
- Optimistic mutations with toast feedback and query invalidation.
- Skeleton loaders, empty states, and role-aware navigation.
- Dark mode; responsive down to tablet.
