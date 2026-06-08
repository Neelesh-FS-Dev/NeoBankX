# 6. Mobile Screens

React Native + TypeScript. Navigation: a root stack toggling `AuthStack` ↔
`AppTabs`. Bottom tabs: **Home · Cards · Invest · Insights · Profile**, each a
nested stack. Every screen below lists Purpose / Components / States / API /
Navigation.

> Legend for States: **Loading** (skeletons), **Empty**, **Error** (retry),
> **Offline** (cached + banner), **Success**.

## Auth flow (`AuthStack`)

### Splash
- **Purpose:** Brand reveal + bootstrap (read MMKV token, refresh session).
- **Components:** animated logo (Reanimated), gradient bg.
- **States:** checking-session → routes to Onboarding / Login / Dashboard.
- **API:** `POST /auth/refresh` (silent).
- **Nav:** → Onboarding (first run) · Login (logged out) · Dashboard (valid token).

### Onboarding
- **Purpose:** 3–4 swipeable value slides; shown once.
- **Components:** carousel, page dots, "Get Started".
- **States:** static. Persists `onboarded=true` to MMKV.
- **Nav:** → Signup / Login.

### Login
- **Purpose:** Email + password (and biometric unlock if enrolled).
- **Components:** RHF form (Zod), password field, "Face ID / Fingerprint" button, error toast.
- **States:** idle, submitting, error (401), biometric-prompt.
- **API:** `POST /auth/login`; biometric path re-issues via stored refresh token.
- **Nav:** → Dashboard · Signup · Forgot Password.

### Signup
- **Purpose:** Create account (name, email, phone, password).
- **Components:** multi-field RHF form, strength meter, T&C checkbox.
- **States:** idle, submitting, conflict (409 email/phone), success.
- **API:** `POST /auth/register`.
- **Nav:** → KYC intro (new users) / Dashboard.

### Forgot Password
- **Purpose:** Request reset link (mock).
- **API:** `POST /auth/forgot-password`. **Nav:** → Login.

## Home tab

### Dashboard
- **Purpose:** Financial home — net worth, accounts, quick actions, recent activity, insights.
- **Components:** greeting header, **net-worth card** (glassmorphic, animated counter),
  account carousel, quick-action grid (Pay, Transfer, Scan, Request),
  spending donut (Reanimated/Skia), recent-transactions list (FlashList),
  AI insight banner, promo cards.
- **States:** loading (skeleton cards), error, offline (cached), success.
- **API:** `GET /accounts`, `GET /transactions?limit=5`,
  `GET /transactions/summary/by-category`, `GET /ai/insights`.
- **Nav:** → Accounts, Transactions, Transaction Detail, Pay/Transfer, AI Advisor.

### Accounts
- **Purpose:** All accounts with balances and type badges.
- **Components:** account cards, net-worth header, "Add account" CTA.
- **API:** `GET /accounts`. **Nav:** → Account Detail → Transactions (filtered by account).

### Transactions (Statement)
- **Purpose:** Searchable, filterable statement.
- **Components:** search bar, filter sheet (type/category/channel/date), sticky
  date headers, FlashList rows, month spend summary, export stub.
- **States:** loading, empty ("No transactions"), error, paginated infinite-scroll.
- **API:** `GET /transactions?…` (infinite query). **Nav:** → Transaction Detail.

### Transaction Detail
- **Purpose:** Full record + actions.
- **Components:** amount hero, status chip, merchant/counterparty, channel,
  category (editable), running balance, "Report problem", "Split", "Repeat".
- **API:** `GET /transactions/:id`; `POST /support/tickets` (report).
- **Nav:** → Support, Split Bill.

## Cards tab

### Cards
- **Purpose:** Wallet of debit/credit/virtual cards.
- **Components:** swipeable 3D card carousel (Reanimated), freeze toggle,
  control switches (online/international/ATM), limit sliders, card transactions list.
- **States:** loading, frozen state, optimistic toggle, error rollback.
- **API:** `GET /cards`, `GET /cards/:id/transactions`, `PATCH /cards/:id/freeze`,
  `PATCH /cards/:id/controls`.
- **Nav:** → Card Detail, Card Transactions.

## Invest tab

### Investments
- **Purpose:** Portfolio overview — value, returns, allocation, holdings.
- **Components:** portfolio value header (animated), returns ▲▼, **asset-allocation
  donut**, growth line chart, holdings list (MF/SIP/Stocks/FD tabs), watchlist.
- **API:** `GET /investments`, `GET /investments/:id`, `GET /investments/watchlist`.
- **Nav:** → Holding Detail, Start SIP.

### Loans
- **Purpose:** Active loans, EMIs, schedules.
- **Components:** loan cards (outstanding, next EMI), progress ring, **EMI schedule
  table**, payment history, "Pay EMI" CTA.
- **API:** `GET /loans`, `GET /loans/:id/schedule`, `GET /loans/:id/statement`.
- **Nav:** → Loan Detail → EMI Schedule.

## Insights tab

### Analytics
- **Purpose:** Spend/income trends over time.
- **Components:** month switcher, income-vs-expense bars, category breakdown,
  savings-rate gauge, merchant top-10.
- **API:** `GET /transactions/summary/by-category`, `GET /budgets/insights`.

### Budgeting
- **Purpose:** Set & track category budgets.
- **Components:** per-category progress bars (green→amber→red), edit sheet,
  overspend alerts, savings trend.
- **API:** `GET /budgets`, `PUT /budgets`. **Nav:** → Category transactions.

### AI Advisor
- **Purpose:** Conversational, data-grounded financial guidance.
- **Components:** chat thread, suggested prompts ("Can I afford a ₹40k phone?"),
  insight cards with referenced numbers, typing indicator.
- **States:** idle, thinking, answer (with metrics), error.
- **API:** `POST /ai/ask`, `GET /ai/insights`. **Nav:** → linked screens (e.g. Budgeting).

## Profile tab

### Notifications
- **Purpose:** In-app notification center.
- **Components:** grouped list (Today/Earlier), unread dots, type icons, swipe-to-read.
- **API:** `GET /notifications`, `PATCH /notifications/:id/read`, `PATCH /read-all`.

### Support
- **Purpose:** Tickets + chat.
- **Components:** ticket list (status chips), new-ticket sheet, chat thread.
- **API:** `GET /support/tickets`, `POST /support/tickets`, `POST /tickets/:id/messages`.

### Profile
- **Purpose:** Personal info, KYC status, completion %.
- **Components:** avatar, completion ring, info sections, KYC badge, edit forms.
- **API:** `GET /auth/me`, `GET /kyc/status`, profile update.
- **Nav:** → KYC, Settings.

### KYC
- **Purpose:** Simulated verification (Aadhaar/PAN/selfie/liveness/address).
- **Components:** step progress, **Vision Camera** capture, doc preview, liveness
  prompt ("blink / turn head" — simulated), status timeline.
- **API:** `POST /kyc/documents`, `POST /kyc/liveness`, `GET /kyc/status`.

### Settings
- **Purpose:** Theme (dark mode), biometrics, devices, security, logout.
- **Components:** theme switch, biometric toggle, device list (revoke), change
  password, language.
- **API:** `GET /auth/me`, devices/sessions endpoints, `POST /auth/change-password`,
  `POST /auth/logout`.

## Shared UX

- **Dark mode** via `themeStore` + `useColorScheme`, persisted to MMKV.
- **Offline:** connectivity hook shows a banner; React Query serves cached data;
  mutations queue and replay.
- **Skeletons** for all primary loads; **toasts** for mutation results;
  **haptics** on key actions; **biometric gate** before payments/settings.
