# NeoBank X — Design & Engineering Specification

> A portfolio-grade, **local-only** digital banking platform. No real banking,
> UPI, KYC or payment APIs are used — everything runs on realistic seeded mock data.

This `docs/` folder is the canonical design spec, written in the required 14-section
order. Each file is self-contained.

| #  | Section | File |
|----|---------|------|
| 1  | Product Overview      | [01-product-overview.md](01-product-overview.md) |
| 2  | Architecture          | [02-architecture.md](02-architecture.md) |
| 3  | Folder Structure      | [03-folder-structure.md](03-folder-structure.md) |
| 4  | Database Schema       | [04-database-schema.md](04-database-schema.md) |
| 5  | API Design            | [05-api-design.md](05-api-design.md) |
| 6  | Mobile Screens        | [06-mobile-screens.md](06-mobile-screens.md) |
| 7  | Admin Dashboard       | [07-admin-dashboard.md](07-admin-dashboard.md) |
| 8  | Demo Data             | [08-demo-data.md](08-demo-data.md) |
| 9  | Backend Modules       | [09-backend-modules.md](09-backend-modules.md) |
| 10 | AI Advisor            | [10-ai-advisor.md](10-ai-advisor.md) |
| 11 | Fraud System          | [11-fraud-system.md](11-fraud-system.md) |
| 12 | Analytics             | [12-analytics.md](12-analytics.md) |
| 13 | Testing Strategy      | [13-testing-strategy.md](13-testing-strategy.md) |
| 14 | Development Roadmap    | [14-roadmap.md](14-roadmap.md) |

## The three apps

```
NeoBankX/
├── backend/      NestJS + Prisma + PostgreSQL   (the system of record)
├── (root)        React Native customer app       (Metro entry at ./index.js)
│   └── src/      feature-based mobile architecture
├── admin/        Next.js admin dashboard          (planned — see roadmap)
└── docs/         this specification
```

## Quickstart (backend + data)

```bash
# 1. infra (Postgres + Redis)
docker compose up -d            # or run a local Postgres and set DATABASE_URL

# 2. backend
cd backend
cp .env.example .env
npm install
npm run prisma:generate
npm run prisma:migrate          # creates the schema
npm run db:seed                 # 100 users, 300 accounts, 5000+ transactions…
npm run dev                     # http://localhost:4000/api/v1  (Swagger at /docs)

# 3. mobile (separate terminal, from repo root)
npm install
npm start                       # Metro; then `npm run ios` / `npm run android`
```

**Demo logins** (password `Password@123`): `admin@neobankx.dev`,
`support@neobankx.dev`, `ops@neobankx.dev`, `fraud@neobankx.dev`, plus 96 seeded
customers (`*@example.com` — see seed output for a sample).

## Implementation status

This is a phased build. What exists today vs. what's specced is tracked in
[14-roadmap.md](14-roadmap.md). The data model (Prisma schema), the demo-data
generator, and an auth + accounts + transactions API slice are implemented and
runnable; the remaining modules are fully specified here and built out in phases.
