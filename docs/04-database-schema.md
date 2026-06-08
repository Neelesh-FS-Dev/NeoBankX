# 4. Database Schema

Full source: [`backend/prisma/schema.prisma`](../backend/prisma/schema.prisma).
PostgreSQL 16 + Prisma. Money is `Decimal(14,2)` INR; timestamps are UTC; PKs are
UUIDs; every table is `@@map`'d to snake_case.

## Entity map (24 models)

```
User ─┬─< Account ─┬─< Transaction >─ (self: relatedTransaction)
      │            ├─< Card ─< CardTransaction
      │            └─< AccountHolder (joint)        FraudAlert >─ Transaction
      ├─< KycRecord
      ├─< Beneficiary
      ├─< Investment ─< InvestmentHolding
      ├─< Loan ─< LoanPayment (EMI schedule)
      ├─< Notification
      ├─< FraudAlert
      ├─< SupportTicket ─< SupportMessage
      ├─1 RewardAccount ─< RewardTransaction
      ├─< Referral (referrer/referee self-rel via User)
      ├─< Budget
      ├─< MoneyRequest        SplitBill ─< SplitParticipant
      ├─< Device ─< Session
      └─< AuditLog
```

## Core tables

### `User`
Identity + profile + security in one row (a customer has one primary address and
profile). Key fields: `email`/`phone` (unique), `passwordHash`, `role`, `status`,
profile (`occupation`, `annualIncome`, `riskProfile`, `profileCompletion`),
security (`mpinHash`, `biometricEnabled`, `lastLoginAt`, `failedLoginCount`).
Indexes: `role`, `status`, `city`.

### `Account`
Belongs to an owner; `AccountHolder` join table supports **joint** accounts.
`accountNumber` is a unique 12-digit string. Carries `balance` /
`availableBalance`, `type` (SAVINGS/CURRENT/SALARY/JOINT), `status`. A user can
hold multiple accounts. Indexes: `ownerId`, `type`, `status`.

### `Transaction` (the ledger)
One row per money movement on an account. `type` (CREDIT/DEBIT/TRANSFER/REFUND/
REVERSAL), `status`, `channel` (UPI/NEFT/IMPS/RTGS/CARD/ATM/…), `category`
(FOOD/SHOPPING/…). Stores `runningBalance`, `merchantName`, counterparty fields,
and a **self-relation** `relatedTransaction` to link the two legs of a transfer
or a reversal↔original. Composite index `(accountId, createdAt)` powers the
paginated statement; plus indexes on `category`, `status`, `channel`, `createdAt`.

## Domain tables

| Model | Purpose | Notable fields / constraints |
|-------|---------|------------------------------|
| `KycRecord` | Per-document KYC | `@@unique(userId, docType)`; `status`, `livenessScore` |
| `Beneficiary` | Saved payees | `type` BANK/UPI/SELF; `isFavorite`, `isVerified` |
| `MoneyRequest` / `SplitBill`+`SplitParticipant` | UPI request & split | share amounts, paid flags |
| `Card` | Debit/Credit/Virtual | masked PAN only; controls (`isFrozen`, `online/international/atm`, limits); credit fields |
| `CardTransaction` | Card spend | merchant, `isInternational`, `isOnline`, decline reason |
| `Investment` | MF/SIP/Stock/FD | `investedAmount`, `currentValue`, `returnsAbs/Pct`, SIP + FD fields |
| `InvestmentHolding` | Lots / SIP installments | units, NAV-at-purchase, amount |
| `Loan` | Personal/Home/Vehicle/Edu | `principal`, `interestRate`, `tenureMonths`, `emiAmount`, `outstanding` |
| `LoanPayment` | Amortized EMI schedule | `@@unique(loanId, installmentNo)`; principal/interest split, `EmiStatus` |
| `RewardAccount` | 1:1 per user | `pointsBalance`, `tier`, unique `referralCode` |
| `RewardTransaction` | Earn/redeem/cashback | points + cashback delta |
| `Referral` | Referral program | referrer/referee, `status`, `bonusPoints` |
| `Budget` | Monthly caps | `@@unique(userId, category, month)` |
| `Notification` | Multi-channel | `type`, `channel`, `isRead`, JSON `data` |
| `FraudAlert` | Rule hits | `rule`, `riskLevel`, `riskScore`, `status`, →`Transaction` |
| `SupportTicket`+`SupportMessage` | Tickets + chat | `ticketNo`, two User relations (owner+agent, named) |
| `Device` | Registered devices | `@@unique(userId, deviceId)`, `pushToken`, `isTrusted` |
| `Session` | Refresh sessions | hashed token, `expiresAt`, `revokedAt` |
| `AuditLog` | Sensitive actions | `action`, `entityType/Id`, JSON `metadata` |

## Enums (selected)

`UserRole`, `UserStatus`, `RiskProfile`, `KycStatus`, `KycDocType`,
`AccountType`, `AccountStatus`, `TransactionType`, `TransactionStatus`,
`TransactionChannel`, `TransactionCategory`, `CardType/Network/Status`,
`InvestmentType`, `SipFrequency`, `LoanType`, `EmiStatus`, `NotificationType/
Channel`, `FraudRule`, `RiskLevel`, `FraudStatus`, `TicketStatus/Priority/
Category`, `MembershipTier`, `RewardType`, `ReferralStatus`, `DevicePlatform`.

## Design decisions

- **Decimal, never float.** All money is `@db.Decimal(14,2)`; computations round
  to 2 places. Avoids the classic floating-point ledger bug.
- **Running balance stored** on each transaction so statements render without
  recomputing, and the seed keeps balances internally consistent.
- **Cascading deletes** (`onDelete: Cascade`) from `User`/`Account` down to child
  rows keep test resets clean; `Transaction.relatedTransaction` and review
  references are nullable to avoid cycles.
- **Indexes follow access patterns:** statement pagination `(accountId,
  createdAt)`, admin queues on `status`/`riskLevel`, lookups on `userId`.
- **Named relations** where two FKs point at the same model
  (`SupportTicket` owner vs agent, `Referral` referrer vs referee).
- **No secrets at rest beyond hashes:** passwords (`bcrypt`), refresh tokens
  (`sha256`); card PANs are never stored — only `maskedNumber`/`last4`.

## Migrations & seeding

```bash
npm run prisma:migrate     # dev migration + client generate
npm run db:seed            # deterministic, idempotent (wipes then fills)
npm run prisma:studio      # browse the data
```
