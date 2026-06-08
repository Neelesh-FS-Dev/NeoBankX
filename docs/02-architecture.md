# 2. Architecture

## System context

```
        ┌──────────────────────┐        ┌──────────────────────┐
        │  React Native app     │        │  Next.js Admin        │
        │  (customer)           │        │  (staff)              │
        │  RN · Zustand · RQuery │       │  Shadcn · TanStack    │
        └───────────┬──────────┘        └───────────┬──────────┘
                    │  HTTPS/JSON (JWT)              │
                    └───────────────┬───────────────┘
                                    ▼
                    ┌───────────────────────────────┐
                    │        NestJS API (REST)       │
                    │  Auth · Accounts · Txns · Cards │
                    │  Loans · Investments · Fraud …  │
                    │  Guards · Pipes · Interceptors  │
                    └───────┬───────────────┬────────┘
                            │ Prisma        │ ioredis/BullMQ (optional)
                            ▼               ▼
                    ┌───────────────┐  ┌───────────┐
                    │  PostgreSQL    │  │  Redis     │
                    │  (system of    │  │  cache /   │
                    │   record)      │  │  queues    │
                    └───────────────┘  └───────────┘
```

## Style & boundaries

- **Modular monolith** on the backend. Each domain is a NestJS module
  (`auth`, `accounts`, `transactions`, `cards`, `loans`, `investments`,
  `rewards`, `fraud`, `notifications`, `support`, `kyc`, `analytics`, `ai`,
  `admin`). One deployable, clear seams — easy to reason about and to split
  later if ever needed.
- **Prisma as the single data-access layer.** No raw SQL except read-only
  analytics aggregates. `PrismaModule` is global; every service injects
  `PrismaService`.
- **Stateless API.** JWT access tokens (15 min) + rotating refresh tokens
  (30 days) persisted as hashed `Session` rows so they can be revoked.
- **Thin controllers, rich services.** Controllers validate (DTOs) and delegate;
  services hold business logic and own transactions (`prisma.$transaction`).

## Cross-cutting concerns

| Concern | Mechanism |
|---------|-----------|
| AuthN | `JwtAuthGuard` (global) + `passport-jwt`; `@Public()` opt-out |
| AuthZ | `RolesGuard` (global) + `@Roles(...)` decorator |
| Validation | `ValidationPipe` (whitelist + transform) over class-validator DTOs |
| Error shape | `AllExceptionsFilter` → `{ success:false, statusCode, error[] }` |
| Success shape | `TransformInterceptor` → `{ success:true, data }` |
| Rate limiting | `@nestjs/throttler` (120 req/min default) |
| Audit | `AuditLog` rows written on sensitive actions |
| Security headers | `helmet` |
| API docs | `@nestjs/swagger` at `/api/v1/docs` |

## Mobile architecture (high level)

- **Navigation:** React Navigation — a root stack switching between an
  `AuthStack` and an `AppTabs` (bottom tabs: Home, Cards, Invest, Insights,
  Profile) with nested stacks per tab.
- **Server state:** React Query (caching, retries, background refetch, optimistic
  updates for transfers/card toggles).
- **Client state:** Zustand stores (`authStore`, `themeStore`, `uiStore`),
  persisted to **MMKV** (fast, synchronous, encrypted-capable storage).
- **Forms:** React Hook Form + Zod resolvers; one schema reused for client
  validation and typing.
- **Lists:** FlashList for transaction/notification feeds.
- **Animations:** Reanimated (worklet-driven) for cards, sheets, charts, splash.
- **Camera:** Vision Camera for KYC document + selfie capture (simulated).
- **Offline:** React Query cache persisted to MMKV + a connectivity banner;
  mutations queue and replay on reconnect.

## Admin architecture (high level)

- Next.js App Router, server components for data tables, client components for
  interactive widgets. TanStack Query against the same REST API with a
  staff-scoped JWT. Shadcn UI + Tailwind for the design system.

## Data flow example — "Pay ₹450 to Swiggy via UPI"

1. Mobile submits `POST /payments/upi` (validated DTO).
2. `PaymentsService` opens a `prisma.$transaction`: checks balance, writes a
   `DEBIT` `Transaction` (channel `UPI`, category `FOOD`), decrements
   `Account.balance`, sets `runningBalance`.
3. `FraudService` evaluates rules synchronously; if triggered, writes a
   `FraudAlert` and (optionally) holds the txn.
4. `NotificationsService` enqueues a push/in-app notification.
5. Response returns the persisted transaction; React Query invalidates
   `['accounts']` and `['transactions']`, UI updates optimistically.

## Local infrastructure

- **PostgreSQL 16** and **Redis 7** via `docker-compose.yml`. Redis is optional;
  the app runs without it (BullMQ queues and the rate-limit store degrade to
  in-memory). No cloud services of any kind.
