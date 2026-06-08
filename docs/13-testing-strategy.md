# 13. Testing Strategy

A pragmatic pyramid: many fast unit tests, focused integration tests against a
real (local/test) Postgres, and a small but meaningful E2E set.

## Backend

### Unit (Jest)
- **Services with mocked Prisma** — assert business rules, not the DB.
  - `AuthService`: password compare, conflict on dup email/phone, token issuance,
    session rotation, change-password revokes sessions.
  - `FraudService`: rule matrix — e.g. `amount=₹60k + new device → HIGH`,
    `velocity > 5/10min → VELOCITY`, score→level boundaries (54/55/69/70/84/85).
  - `TransactionsService`: filter→`where` mapping, ownership scoping, category
    summary math + percentages.
  - `AiService`: insight templates produce the expected phrasing/numbers from
    fixture aggregates (deterministic).
  - Loan amortization: schedule sums to principal; final balance = 0.

### Integration (Jest + test DB)
- Spin a Postgres test schema; run migrations; seed a small fixture.
- Exercise services end-to-end through Prisma: transfer debits source + records
  ledger + updates balance atomically; refund/reversal linkage; pagination.

### E2E (Supertest)
- Boot the Nest app against the test DB.
- Flows: **register → login → me**; **login → list accounts → list transactions →
  filter by category**; **403 on another user's account**; **401 without token**;
  **429 when rate-limited**; **refresh rotates tokens, old refresh rejected**.

```bash
cd backend
npm test            # unit
npm run test:e2e    # e2e (needs a test DATABASE_URL)
```

## Mobile (React Native)

### Unit / component (Jest + @testing-library/react-native)
- Pure utils: currency formatting (INR lakh/crore), date helpers, masking,
  Zod schemas (valid/invalid login & transfer payloads).
- Components: `TransactionRow`, `AccountCard`, `Button` states, empty/error
  states render correctly.
- Hooks: React Query hooks with a mocked client (loading→success→error).

### Store
- Zustand `authStore` transitions (login persists token to MMKV; logout clears).

### E2E (Detox — plan)
- Onboarding → Login (seeded customer) → Dashboard renders balances → open
  Transactions → filter → open a transaction → back. Card freeze toggle reflects
  state. Biometric mock path.

## Admin
- Component tests for `DataTable` filters; query-hook tests; a Playwright smoke
  test (login → users table → open customer 360).

## Coverage targets & CI

- Targets: services/utils **≥ 80%**, critical paths (auth, payments, fraud) higher.
- CI (local script / GitHub Actions): `lint → typecheck → unit → integration →
  build`. E2E run on demand.

## Test data principle

The deterministic seed doubles as a fixture source: tests assert against known,
reproducible records (e.g., "admin@neobankx.dev exists with role ADMIN").
