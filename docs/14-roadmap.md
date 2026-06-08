# 14. Development Roadmap

A phased plan from the current foundation to the full flagship. Each phase is
independently demoable.

## Status legend
✅ done · 🚧 in progress · ◻︎ planned

## Phase 0 — Foundation ✅ (this commit)
- Monorepo layout; RN shell at root; `backend/`; `docs/`.
- `docker-compose` (Postgres + Redis); typed config; `.env.example`.
- **Complete Prisma schema** (24 models, enums, indexes, relations).
- **Deterministic demo-data seeder** (100 users, 300 accounts, 5,000+ txns,
  cards, loans+EMI, investments, fraud, tickets, …).
- Runnable NestJS API: global guards/filter/interceptor, Swagger, **Auth**,
  **Accounts**, **Transactions**, **Health**.
- Full 14-section design spec (this `docs/`).

## Phase 1 — Backend domain completion ✅ (tests ◻︎)
1. ✅ KYC (submit/liveness/status) + admin review (profile-completion recompute).
2. ✅ Beneficiaries CRUD + verify/favorite.
3. ✅ **Payments/UPI** (transfer, QR, request, split) — transactional + fraud hook.
4. ✅ Cards (list/detail/transactions, freeze/unfreeze, controls).
5. ✅ Fraud engine (rules + queue) wired into Payments.
6. ✅ Notifications (producer + consumer endpoints).
7. ✅ Loans (schedule + pay-EMI), Investments (portfolio/allocation), Rewards (redeem), Budgets (computed spend).
8. ✅ AI advisor (insights + Q&A, grounded in real aggregates).
9. ✅ Analytics + Admin overview, users/360, fraud queue, KYC queue (role-gated). Support/tickets admin ◻︎.
- ◻︎ Unit + e2e tests alongside each module.

## Phase 2 — Mobile app build 🚧
1. ✅ Theme system + first components (Button, TextField, TransactionRow); ◻︎ Sheet/charts.
2. ✅ Navigation (AuthStack ↔ AppTabs) + providers (Query, Theme, SafeArea, Gestures).
3. ✅ Auth screens (Splash/Onboarding/Login/Signup) + MMKV token store + rotating-refresh client; ◻︎ Forgot, biometrics.
4. ✅ Dashboard (net worth, accounts, quick actions, recent activity); ◻︎ spend donut.
5. ✅ Transactions (FlashList infinite list + category filters) reachable from Home stack.
6. ✅ Cards (art + freeze + control toggles), ✅ Investments (allocation + holdings), ✅ Loans (schedule + pay-EMI).
7. ◻︎ Insights (Analytics, Budgeting, AI Advisor) — endpoints ready, screens pending.
8. ◻︎ Notifications, Support, Profile, KYC (Vision Camera), Settings (dark mode,
   offline handling).

## Phase 3 — Admin dashboard 🚧
1. ✅ Next.js + Tailwind scaffold + staff auth (login, guard, sidebar).
2. ✅ Overview KPIs (live, charted) + Users table; ◻︎ Customer 360 page.
3. ✅ Fraud monitoring (triage), ✅ KYC review (approve/reject); ◻︎ Support board.
4. ◻︎ Transactions/Cards/Loans/Investments explorers; Analytics; Broadcasts.

## Phase 4 — Polish & demo readiness
- Reanimated micro-interactions, glassmorphism, premium card art.
- Optional BullMQ jobs (EMI reminders, statement generation) on Redis.
- Seed scenarios (a "demo persona" with a rich, curated history).
- Test coverage to target; CI script; screenshots/GIFs in README.

## Suggested next step
Build **Phase 1.3 Payments + 1.5 Fraud** next — it's the transactional core that
makes the rest of the app feel alive, and it exercises `prisma.$transaction`,
the fraud engine, and notifications together. Then scaffold the mobile theme +
auth flow (Phase 2.1–2.3) to get a clickable app against the live API.

---

### Effort sketch (solo, focused)
| Phase | Rough effort |
|-------|--------------|
| 0 Foundation | done |
| 1 Backend completion | ~1–2 weeks |
| 2 Mobile app | ~2–3 weeks |
| 3 Admin | ~1 week |
| 4 Polish | ~3–5 days |
