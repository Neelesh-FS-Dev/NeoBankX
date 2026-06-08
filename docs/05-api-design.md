# 5. API Design

REST over JSON. Base URL: `http://localhost:4000/api/v1`. Interactive docs
(OpenAPI) at `/api/v1/docs`.

## Conventions

- **Auth:** `Authorization: Bearer <accessToken>`. Routes are protected by a
  global `JwtAuthGuard`; public routes use `@Public()`.
- **Success envelope:** `{ "success": true, "data": <payload> }`.
- **Error envelope:** `{ "success": false, "statusCode": 400, "path": "...",
  "timestamp": "...", "error": ["message", ...] }`.
- **Pagination:** `?page=1&limit=20` → `data: { items:[...], meta:{ total, page,
  limit, totalPages, hasNext } }`.
- **Validation:** class-validator DTOs with `whitelist + forbidNonWhitelisted`;
  unknown fields are rejected (`400`).
- **Status codes:** `200` ok, `201` created, `400` validation, `401`
  unauthenticated, `403` wrong role/ownership, `404` missing, `409` conflict,
  `429` rate-limited.

## Authentication — `/auth` (implemented)

| Method | Path | Auth | Body | Returns |
|--------|------|------|------|---------|
| POST | `/auth/register` | public | `{email,phone,password,firstName,lastName}` | `{user, accessToken, refreshToken}` |
| POST | `/auth/login` | public | `{email,password,deviceId?}` | `{user, accessToken, refreshToken}` |
| POST | `/auth/refresh` | public | `{refreshToken}` | `{accessToken, refreshToken}` |
| POST | `/auth/forgot-password` | public | `{email}` | `{message, devResetToken?}` |
| POST | `/auth/logout` | bearer | `{refreshToken}` | `{message}` |
| POST | `/auth/change-password` | bearer | `{currentPassword,newPassword}` | `{message}` |
| GET | `/auth/me` | bearer | — | sanitized `User` (+ counts, reward account) |

### Example — `POST /auth/login`

Request:
```json
{ "email": "admin@neobankx.dev", "password": "Password@123" }
```
Response `200`:
```json
{
  "success": true,
  "data": {
    "user": { "id": "…", "email": "admin@neobankx.dev", "role": "ADMIN", "status": "ACTIVE" },
    "accessToken": "eyJhbGciOi…",
    "refreshToken": "eyJhbGciOi…"
  }
}
```
Validation: `email` must be a valid email; `password` ≥ 8 chars. Errors:
`401 Invalid credentials`; `401 Account is blocked/suspended`.

## Accounts — `/accounts` (implemented)

| Method | Path | Returns |
|--------|------|---------|
| GET | `/accounts` | `{ accounts:[...], summary:{ totalAccounts, netWorth } }` |
| GET | `/accounts/:id` | single `Account` (404 if missing, 403 if not owner) |
| GET | `/accounts/:id/balance` | `{ balance, availableBalance, currency }` |

## Transactions — `/transactions` (implemented)

| Method | Path | Query | Returns |
|--------|------|-------|---------|
| GET | `/transactions` | `accountId,type,category,channel,status,search,from,to,page,limit` | paginated transactions |
| GET | `/transactions/summary/by-category` | `from,to` | `{ totalSpend, categories:[{category,total,count,percentage}] }` |
| GET | `/transactions/:id` | — | single transaction (ownership-checked) |

### Example — `GET /transactions?category=FOOD&limit=2`
```json
{
  "success": true,
  "data": {
    "items": [
      { "id":"…","reference":"NEOX0000…","type":"DEBIT","channel":"UPI",
        "category":"FOOD","amount":"480.00","description":"Paid to Swiggy",
        "merchantName":"Swiggy","runningBalance":"42310.50","createdAt":"…" }
    ],
    "meta": { "total": 137, "page": 1, "limit": 2, "totalPages": 69, "hasNext": true }
  }
}
```

## Planned endpoints (specified, built in phases)

### KYC — `/kyc`
- `POST /kyc/documents` `{docType, documentBase64|mockPath, docNumber?}` → submits a doc (status `PENDING`).
- `POST /kyc/liveness` `{frames|mockScore}` → simulated liveness, returns score.
- `GET /kyc/status` → per-document statuses + overall.
- *(admin)* `PATCH /kyc/:id/review` `{decision:APPROVED|REJECTED, reason?}` (role OPERATIONS/ADMIN).

### Beneficiaries — `/beneficiaries`
- `GET /` list · `POST /` add `{name,type,accountNumber?,ifsc?,upiId?}` ·
  `PATCH /:id/favorite` · `POST /:id/verify` · `DELETE /:id`.

### Payments / UPI — `/payments`
- `POST /payments/transfer` `{fromAccountId, beneficiaryId|{upiId|account+ifsc}, amount, note?}` → creates ledger entries, runs fraud checks.
- `POST /payments/upi/qr` `{payeeUpiId, amount}` · `POST /payments/upi/request` `{payerUpiId, amount, note}` · `POST /payments/split` `{title,total,participants[]}`.
- Validation: positive amount, ≤ available balance, beneficiary owned by user.

### Cards — `/cards`
- `GET /` · `GET /:id` · `GET /:id/transactions` ·
  `PATCH /:id/freeze` · `PATCH /:id/unfreeze` ·
  `PATCH /:id/controls` `{onlineEnabled?,internationalEnabled?,atmEnabled?,dailyLimit?,perTxnLimit?}`.

### Investments — `/investments`
- `GET /` (portfolio summary + allocation) · `GET /:id` (holdings, growth series) ·
  `GET /watchlist` · `POST /sip` `{name,amount,frequency}`.

### Loans — `/loans`
- `GET /` · `GET /:id` (with outstanding, next due) ·
  `GET /:id/schedule` (EMI rows) · `GET /:id/statement`.

### Rewards — `/rewards`
- `GET /` (balance, tier, progress) · `GET /transactions` · `POST /redeem` `{points}` · `GET /referrals`.

### Budgets — `/budgets`
- `GET /?month=YYYY-MM` · `PUT /` `{category,month,limitAmount}` · `GET /insights`.

### Notifications — `/notifications`
- `GET /?unread=true` · `PATCH /:id/read` · `PATCH /read-all` · `DELETE /:id`.

### AI Advisor — `/ai`
- `POST /ai/ask` `{question}` → grounded answer + referenced metrics.
- `GET /ai/insights` → proactive insight cards.

### Support — `/support`
- `GET /tickets` · `POST /tickets` `{category,subject,priority?}` ·
  `GET /tickets/:id` · `POST /tickets/:id/messages` `{body}` · `PATCH /tickets/:id` (agent).

### Analytics & Admin — `/admin/*` (roles: SUPPORT_AGENT/OPERATIONS/FRAUD_ANALYST/ADMIN)
- `GET /admin/analytics/overview` → deposits, withdrawals, revenue, active users,
  loan/investment volume, fraud alerts, KYC success rate.
- `GET /admin/users` · `GET /admin/users/:id` (customer 360) ·
  `GET /admin/fraud` (queue) · `PATCH /admin/fraud/:id` ·
  `GET /admin/kyc` · `GET /admin/tickets`.

## Error handling philosophy

- Domain errors throw typed Nest exceptions (`NotFoundException`,
  `ForbiddenException`, `ConflictException`) → consistent envelope via the filter.
- Ownership is enforced in services (a user can only see their own accounts/
  transactions/cards); staff scopes are enforced by `@Roles`.
- 5xx are logged with stack traces; 4xx are not (expected client errors).
