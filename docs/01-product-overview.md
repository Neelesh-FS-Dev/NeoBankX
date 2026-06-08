# 1. Product Overview

## What NeoBank X is

NeoBank X is a simulated, full-stack **digital banking ecosystem** built to
demonstrate enterprise architecture and senior-level engineering across mobile,
web, and backend. It looks and behaves like a modern Indian neobank (think
Jupiter / Fi / Niyo) but runs entirely on a developer's machine with no external
dependencies and no real money movement.

## Who it's for

- **Senior React Native interviews** — a real app with navigation, state,
  offline handling, animations, charts, biometrics.
- **FinTech portfolios** — realistic domain modelling (ledgers, EMIs, KYC, fraud).
- **System-design discussions** — clear service boundaries, a normalized schema,
  auth/session design, and an analytics surface.
- **Open-source demonstration** — one-command setup, seeded data, documented APIs.

## Personas

| Persona | App | Needs |
|---------|-----|-------|
| **Customer** | Mobile | Check balances, pay/transfer, manage cards, invest, borrow, get insights |
| **Support Agent** | Admin | Resolve tickets, view a customer 360 |
| **Operations** | Admin | KYC review, account lifecycle |
| **Fraud Analyst** | Admin | Triage fraud alerts, freeze/clear |
| **Admin** | Admin | Full oversight, analytics, user management |

## Core value pillars

1. **Money** — multi-account ledger, UPI/IMPS/NEFT transfers, cards.
2. **Grow** — investments (MF/SIP/Stocks/FD), goals, net-worth tracking.
3. **Borrow** — loans with real amortization schedules and EMI tracking.
4. **Insight** — budgeting, spending analytics, and an AI financial advisor.
5. **Safety** — KYC, device/session management, rule-based fraud detection.

## Headline features

- Email/password + refresh-token auth, device registration, biometric unlock.
- Simulated KYC pipeline (Aadhaar / PAN / selfie / liveness) with review states.
- 5,000+ realistic categorized transactions across 300 accounts.
- Debit / credit / virtual cards with freeze and granular control toggles.
- Investments with holdings, returns, asset allocation, and portfolio growth.
- Loans with generated EMI schedules, outstanding balances, payment history.
- Rewards (points, cashback, tiers Silver→Gold→Platinum, referrals).
- Budgeting + an AI advisor producing human-readable, data-grounded insights.
- Rule-based fraud engine (amount / velocity / new-device / new-location).
- Admin dashboard for KYC, fraud, support, and platform analytics.

## Non-goals (explicitly out of scope)

- No real payment rails, UPI PSP, card network, or bank integration.
- No real PII; no real Aadhaar/PAN validation; documents are mock file paths.
- No cloud infra (AWS/K8s/Kafka). Local Docker for Postgres/Redis only.
- No production-grade security hardening — secrets are throwaway dev values.

## Design principles

- **Realistic, not real.** Data is plausible (Indian names/cities/merchants/UPI
  handles) so the app demos convincingly, but nothing leaves the machine.
- **One command to run.** `docker compose up`, `npm install`, `npm run dev`.
- **Money is precise.** All currency is `Decimal(14,2)` in INR; never floats in
  the database.
- **Typed end-to-end.** TypeScript + Prisma + Zod/class-validator everywhere.
- **Feature-first.** Both apps are organized by feature/domain, not by file type.
