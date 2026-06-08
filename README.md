# 🏦 NeoBank X

> A portfolio-grade, **local-only** digital banking platform — React Native app,
> NestJS API, PostgreSQL, an admin dashboard, an AI advisor, and rule-based fraud
> detection. **No real banking, UPI, KYC, or payment APIs** — everything runs on
> realistic, seeded mock data.

It looks and behaves like a modern Indian neobank, but nothing leaves your
machine. Built to showcase enterprise architecture, advanced React Native, and
scalable backend design.

---

## What's in the box

| App | Stack | Location | Status |
|-----|-------|----------|--------|
| Customer mobile app | React Native · TS · React Navigation · React Query · Zustand · MMKV · RHF · Zod · FlashList | repo root + [`src/`](src/) | **auth + dashboard + transactions + cards + investments + loans** |
| Backend API | NestJS · TS · Prisma · PostgreSQL · Redis (opt) | [`backend/`](backend/) | **runnable — 17 modules** (auth, accounts, transactions, payments, fraud, cards, loans, investments, rewards, budgets, kyc, support, ai, notifications, beneficiaries, admin) |
| Admin dashboard | Next.js · TS · Tailwind · TanStack Query · Recharts | [`admin/`](admin/) | **runnable** (login, overview, users, fraud triage, KYC review) |
| Design spec | — | [`docs/`](docs/) | **complete (14 sections)** |

📖 **Start with the spec:** [`docs/README.md`](docs/README.md) — product,
architecture, schema, APIs, screens, fraud, AI, analytics, testing, roadmap.

---

## Quickstart — backend + data

Prereqs: Node ≥ 20, and **either** Docker **or** a local PostgreSQL.

```bash
# 1) Local infra (Postgres + Redis)
docker compose up -d
#   …no Docker? Install Postgres (brew install postgresql@16), create a
#   `neobankx` db + role, and point backend/.env DATABASE_URL at it.

# 2) Backend
cd backend
cp .env.example .env
npm install
npm run prisma:generate
npm run prisma:migrate        # create the schema
npm run db:seed               # 100 users · 300 accounts · 5,000+ transactions …
npm run dev                   # → http://localhost:4000/api/v1
#   Swagger UI:                  http://localhost:4000/api/v1/docs
```

**Try it:**
```bash
curl -X POST http://localhost:4000/api/v1/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"admin@neobankx.dev","password":"Password@123"}'
```

**Demo logins** (password `Password@123`): `admin@neobankx.dev`,
`support@neobankx.dev`, `ops@neobankx.dev`, `fraud@neobankx.dev`, + 96 seeded
customers.

---

## Quickstart — mobile app

```bash
# from the repo root
npm install
npm start                     # Metro
npm run ios                   # or: npm run android
```
The mobile feature architecture lives under [`src/`](src/) (see
[`src/README.md`](src/README.md)). The auth flow (Splash → Onboarding → Login/
Signup) and the Dashboard are wired to the live API; native modules (MMKV,
Reanimated, Gesture Handler, Vision Camera) need a `pod install` + rebuild to run
on device/simulator.

---

## Quickstart — admin dashboard

```bash
cd admin
cp .env.local.example .env.local
npm install
npm run dev                   # → http://localhost:3000  (sign in as admin@neobankx.dev)
```
Staff-only console (login guard + role-gated APIs). Includes a live KPI overview
(charted) and a searchable users table; other modules are stubbed routes.

---

## Highlights

- **24-model Prisma schema** with enums, indexes, relations, and an amortized
  loan schedule generator.
- **Deterministic, idempotent seeder** — same data every run; great for demos
  and tests.
- **Auth done right** — JWT access + rotating refresh tokens persisted as
  revocable sessions, role-based guards, audit logging.
- **Consistent API envelopes**, global validation, Swagger on every endpoint.
- **Transactional payments** — transfer/UPI moves money atomically
  (`prisma.$transaction`), runs the fraud engine inline, holds risky payments, and
  emits notifications.
- **Rule-based, explainable fraud engine** and a **deterministic AI advisor**
  grounded in real ledger aggregates (no API keys, runs offline).
- **Three real tiers** — RN app, NestJS API, and a Next.js staff console all
  typecheck/build clean today.

## Repository layout

```
NeoBankX/
├── App.tsx, index.js, android/, ios/   # React Native shell
├── src/                                # mobile feature architecture
├── backend/                            # NestJS API + Prisma + seed
├── admin/                              # Next.js dashboard (planned)
├── docs/                               # 14-section design spec
└── docker-compose.yml                  # Postgres + Redis
```

## License

MIT — for educational/portfolio use. Not a real bank. 🙂
