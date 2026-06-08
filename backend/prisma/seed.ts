/**
 * NeoBank X — demo data generator.
 *
 *   npm run db:seed          (or: prisma db seed)
 *
 * Deterministic (seeded PRNG) and idempotent (wipes tables first).
 * All data is fictional. Default login password for every seeded user is
 * taken from SEED_DEFAULT_PASSWORD (.env), defaulting to "Password@123".
 *
 * Note: enum values are passed as string literals — they match the Prisma
 * enums exactly and tsx strips types at runtime, so no enum imports needed.
 */
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { randomUUID } from 'node:crypto';
import {
  FIRST_NAMES_MALE,
  FIRST_NAMES_FEMALE,
  LAST_NAMES,
  CITIES,
  OCCUPATIONS,
  EMPLOYERS,
  MERCHANTS,
  BANKS,
  MUTUAL_FUNDS,
  STOCKS,
  UPI_HANDLES,
  SUPPORT_SUBJECTS,
  pick,
  randomMobile,
  maskAadhaar,
  panNumber,
} from './data/indian-data';

const prisma = new PrismaClient();

// ─── Deterministic RNG + helpers ────────────────────────────────────────────
function mulberry32(seed: number) {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(20260608);
const NOW = new Date('2026-06-08T00:00:00.000Z');

const ri = (min: number, max: number) => Math.floor(rand() * (max - min + 1)) + min;
const money = (min: number, max: number) => Math.round((rand() * (max - min) + min) * 100) / 100;
const chance = (p: number) => rand() < p;
const daysAgo = (n: number) => new Date(NOW.getTime() - n * 86_400_000);
const pastDate = (maxDays: number) => daysAgo(Math.floor(rand() * maxDays));
const futureDate = (days: number) => new Date(NOW.getTime() + days * 86_400_000);

const ENV = process.env;
const N_USERS = Number(ENV.SEED_USERS ?? 100);
const N_TXNS = Number(ENV.SEED_TRANSACTIONS ?? 5000);
const DEFAULT_PW = ENV.SEED_DEFAULT_PASSWORD ?? 'Password@123';

let accSeq = 10_000_001;
const nextAccountNo = () => `5012${String(accSeq++).padStart(8, '0')}`;
let loanSeq = 1;
const nextLoanNo = () => `LN${String(loanSeq++).padStart(8, '0')}`;
let ticketSeq = 1;
const nextTicketNo = () => `TKT${String(ticketSeq++).padStart(7, '0')}`;
const txnRef = () => `NEOX${Math.floor(rand() * 1e12).toString().padStart(12, '0')}`;

async function wipe() {
  // delete in FK-safe order
  const tables = [
    'auditLog', 'session', 'device', 'supportMessage', 'supportTicket',
    'fraudAlert', 'notification', 'budget', 'referral', 'rewardTransaction',
    'rewardAccount', 'loanPayment', 'loan', 'investmentHolding', 'investment',
    'cardTransaction', 'card', 'splitParticipant', 'splitBill', 'moneyRequest',
    'transaction', 'beneficiary', 'accountHolder', 'account', 'kycRecord', 'user',
  ];
  for (const t of tables) {
    // @ts-expect-error dynamic model access
    await prisma[t].deleteMany({});
  }
}

type SeedUser = {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  city: { city: string; state: string; pin: string };
  role: string;
  accounts: { id: string; type: string; balance: number }[];
};

async function main() {
  console.log('🌱  NeoBank X seed starting…');
  await wipe();

  const passwordHash = await bcrypt.hash(DEFAULT_PW, 10);

  // ── Staff accounts (fixed, well-known emails for demo login) ──────────────
  const staff = [
    { email: 'admin@neobankx.dev', role: 'ADMIN', firstName: 'Aditi', lastName: 'Admin' },
    { email: 'support@neobankx.dev', role: 'SUPPORT_AGENT', firstName: 'Sahil', lastName: 'Support' },
    { email: 'ops@neobankx.dev', role: 'OPERATIONS', firstName: 'Omkar', lastName: 'Ops' },
    { email: 'fraud@neobankx.dev', role: 'FRAUD_ANALYST', firstName: 'Farah', lastName: 'Fraud' },
  ];
  const agentIds: string[] = [];
  for (const s of staff) {
    const city = pick(CITIES, rand);
    const u = await prisma.user.create({
      data: {
        email: s.email,
        phone: randomMobile(rand),
        passwordHash,
        role: s.role as any,
        status: 'ACTIVE',
        firstName: s.firstName,
        lastName: s.lastName,
        gender: 'UNSPECIFIED',
        city: city.city,
        state: city.state,
        profileCompletion: 100,
      },
    });
    if (s.role === 'SUPPORT_AGENT' || s.role === 'ADMIN') agentIds.push(u.id);
  }
  console.log(`   • ${staff.length} staff users`);

  // ── Customers ─────────────────────────────────────────────────────────────
  const users: SeedUser[] = [];
  const nCustomers = Math.max(1, N_USERS - staff.length);

  for (let i = 0; i < nCustomers; i++) {
    const isMale = chance(0.55);
    const firstName = isMale ? pick(FIRST_NAMES_MALE, rand) : pick(FIRST_NAMES_FEMALE, rand);
    const lastName = pick(LAST_NAMES, rand);
    const city = pick(CITIES, rand);
    const kycApproved = chance(0.7);
    const status = kycApproved ? 'ACTIVE' : chance(0.5) ? 'PENDING' : 'ACTIVE';
    const handle = `${firstName.toLowerCase()}.${lastName.toLowerCase()}${ri(1, 999)}`;

    const u = await prisma.user.create({
      data: {
        email: `${handle}@example.com`,
        phone: randomMobile(rand),
        passwordHash,
        role: 'CUSTOMER',
        status: status as any,
        firstName,
        lastName,
        dateOfBirth: new Date(ri(1975, 2003), ri(0, 11), ri(1, 28)),
        gender: isMale ? 'MALE' : 'FEMALE',
        avatarUrl: `https://i.pravatar.cc/150?u=${handle}`,
        occupation: pick(OCCUPATIONS, rand),
        employerName: pick(EMPLOYERS, rand),
        annualIncome: money(400000, 4000000),
        riskProfile: pick(['CONSERVATIVE', 'MODERATE', 'AGGRESSIVE'], rand) as any,
        profileCompletion: kycApproved ? ri(80, 100) : ri(30, 70),
        addressLine1: `${ri(1, 999)}, ${pick(['Green', 'Lake', 'Park', 'MG', 'Hill'], rand)} Road`,
        city: city.city,
        state: city.state,
        pincode: `${city.pin}${ri(10, 99)}`,
        biometricEnabled: chance(0.6),
        lastLoginAt: pastDate(10),
        kycRecords: {
          create: (['AADHAAR', 'PAN', 'SELFIE'] as const).map((docType) => ({
            docType,
            docNumber: docType === 'AADHAAR' ? maskAadhaar(rand) : docType === 'PAN' ? panNumber(rand) : null,
            documentUrl: `/mock/kyc/${handle}-${docType.toLowerCase()}.jpg`,
            status: (kycApproved ? 'APPROVED' : pick(['PENDING', 'UNDER_REVIEW', 'REJECTED'], rand)) as any,
            livenessScore: docType === 'SELFIE' ? Math.round(rand() * 40 + 60) / 100 : null,
            submittedAt: pastDate(120),
          })),
        },
        rewardAccount: {
          create: {
            pointsBalance: ri(0, 25000),
            lifetimePoints: ri(1000, 80000),
            cashbackEarned: money(0, 12000),
            tier: pick(['SILVER', 'SILVER', 'GOLD', 'PLATINUM'], rand) as any,
            referralCode: `NEOX${i.toString(36).toUpperCase().padStart(4, '0')}`,
          },
        },
      },
    });

    // Accounts (1-3 per customer; first is primary savings)
    const accounts: SeedUser['accounts'] = [];
    const nAcc = pick([1, 1, 2, 2, 3], rand);
    for (let a = 0; a < nAcc; a++) {
      const type = a === 0 ? 'SAVINGS' : pick(['SALARY', 'CURRENT', 'SAVINGS'], rand);
      const opening = money(2000, 250000);
      const acc = await prisma.account.create({
        data: {
          accountNumber: nextAccountNo(),
          ownerId: u.id,
          type: type as any,
          status: 'ACTIVE',
          balance: opening,
          availableBalance: opening,
          isPrimary: a === 0,
          nickname: a === 0 ? 'Primary Savings' : `${type} Account`,
          openedAt: pastDate(900),
          holders: { create: { userId: u.id, isPrimary: true } },
        },
      });
      accounts.push({ id: acc.id, type, balance: opening });
    }

    users.push({
      id: u.id, firstName, lastName, fullName: `${firstName} ${lastName}`,
      city, role: 'CUSTOMER', accounts,
    });
  }
  console.log(`   • ${users.length} customers, ${users.reduce((s, u) => s + u.accounts.length, 0)} accounts`);

  // ── Beneficiaries ─────────────────────────────────────────────────────────
  const benData: any[] = [];
  for (const u of users) {
    const n = ri(0, 4);
    for (let b = 0; b < n; b++) {
      const name = `${pick([...FIRST_NAMES_MALE, ...FIRST_NAMES_FEMALE], rand)} ${pick(LAST_NAMES, rand)}`;
      const isUpi = chance(0.5);
      benData.push({
        userId: u.id,
        name,
        type: isUpi ? 'UPI' : 'BANK_ACCOUNT',
        upiId: isUpi ? `${name.split(' ')[0].toLowerCase()}${ri(10, 99)}@${pick(UPI_HANDLES, rand)}` : null,
        accountNumber: isUpi ? null : `${ri(10, 99)}${Math.floor(rand() * 1e10)}`,
        ifsc: isUpi ? null : `${pick(['HDFC', 'ICIC', 'SBIN', 'UTIB'], rand)}0${ri(100000, 999999)}`,
        bankName: isUpi ? null : pick(BANKS, rand),
        isFavorite: chance(0.3),
        isVerified: chance(0.8),
        verifiedAt: chance(0.8) ? pastDate(200) : null,
      });
    }
  }
  await prisma.beneficiary.createMany({ data: benData });
  console.log(`   • ${benData.length} beneficiaries`);

  // ── Cards (target ~100) ──────────────────────────────────────────────────
  const cardData: any[] = [];
  const cardOwners: { cardId: string; userId: string }[] = [];
  const N_CARDS = 100;
  for (let c = 0; c < N_CARDS; c++) {
    const u = pick(users, rand);
    const acc = u.accounts[0];
    const type = pick(['DEBIT', 'DEBIT', 'CREDIT', 'VIRTUAL'], rand);
    const last4 = String(ri(1000, 9999));
    const isCredit = type === 'CREDIT';
    const creditLimit = isCredit ? money(50000, 500000) : null;
    const outstanding = isCredit ? money(0, creditLimit! * 0.7) : null;
    const id = randomUUID();
    cardData.push({
      id,
      userId: u.id,
      accountId: type === 'VIRTUAL' ? null : acc.id,
      type,
      network: pick(['VISA', 'MASTERCARD', 'RUPAY'], rand),
      status: pick(['ACTIVE', 'ACTIVE', 'ACTIVE', 'FROZEN'], rand),
      maskedNumber: `**** **** **** ${last4}`,
      last4,
      cardHolder: u.fullName.toUpperCase(),
      expiryMonth: ri(1, 12),
      expiryYear: ri(2027, 2031),
      creditLimit,
      availableCredit: isCredit ? creditLimit! - outstanding! : null,
      outstanding,
      isFrozen: false,
      internationalEnabled: chance(0.2),
      issuedAt: pastDate(700),
    });
    cardOwners.push({ cardId: id, userId: u.id });
  }
  await prisma.card.createMany({ data: cardData });

  // card transactions
  const cardTxnData: any[] = [];
  for (const co of cardOwners) {
    const n = ri(3, 25);
    for (let t = 0; t < n; t++) {
      const m = pick(MERCHANTS, rand);
      cardTxnData.push({
        cardId: co.cardId,
        amount: money(m.min, m.max),
        merchantName: m.name,
        merchantCategory: m.category,
        status: chance(0.95) ? 'SUCCESS' : 'FAILED',
        isInternational: chance(0.08),
        isOnline: chance(0.7),
        city: pick(CITIES, rand).city,
        createdAt: pastDate(120),
      });
    }
  }
  await prisma.cardTransaction.createMany({ data: cardTxnData });
  console.log(`   • ${cardData.length} cards, ${cardTxnData.length} card transactions`);

  // ── Account transactions (target N_TXNS) ─────────────────────────────────
  const allAccounts = users.flatMap((u) => u.accounts.map((a) => ({ ...a, userId: u.id, user: u })));
  // bucket transactions per account
  const perAccount = new Map<string, any[]>();
  for (let t = 0; t < N_TXNS; t++) {
    const acc = pick(allAccounts, rand);
    const roll = rand();
    let tx: any;
    if (roll < 0.18) {
      // salary / income credit
      const isSalary = acc.type === 'SALARY' || chance(0.5);
      tx = {
        type: 'CREDIT',
        channel: isSalary ? 'NEFT' : pick(['UPI', 'IMPS'], rand),
        category: 'INCOME',
        amount: isSalary ? money(35000, 180000) : money(500, 25000),
        description: isSalary ? 'Salary credited' : 'Money received',
        counterpartyName: isSalary ? pick(EMPLOYERS, rand) : `${pick(FIRST_NAMES_MALE, rand)} ${pick(LAST_NAMES, rand)}`,
      };
    } else if (roll < 0.30) {
      // P2P transfer (debit)
      const name = `${pick([...FIRST_NAMES_MALE, ...FIRST_NAMES_FEMALE], rand)} ${pick(LAST_NAMES, rand)}`;
      tx = {
        type: 'TRANSFER',
        channel: pick(['UPI', 'UPI', 'IMPS', 'NEFT'], rand),
        category: 'TRANSFER',
        amount: money(100, 25000),
        description: `Transfer to ${name}`,
        counterpartyName: name,
        counterpartyUpiId: `${name.split(' ')[0].toLowerCase()}${ri(10, 99)}@${pick(UPI_HANDLES, rand)}`,
      };
    } else if (roll < 0.36) {
      // refund credit
      const m = pick(MERCHANTS, rand);
      tx = { type: 'REFUND', channel: 'UPI', category: m.category as any, amount: money(m.min, m.max), description: `Refund from ${m.name}`, merchantName: m.name, merchantCategory: m.category };
    } else {
      // merchant debit
      const m = pick(MERCHANTS, rand);
      const failed = chance(0.04);
      tx = {
        type: 'DEBIT',
        channel: pick(['UPI', 'UPI', 'CARD', 'AUTO_DEBIT'], rand),
        category: m.category as any,
        amount: money(m.min, m.max),
        description: `Paid to ${m.name}`,
        merchantName: m.name,
        merchantCategory: m.category,
        status: failed ? 'FAILED' : 'SUCCESS',
        failureReason: failed ? pick(['Insufficient balance', 'Bank declined', 'Timeout'], rand) : null,
      };
    }
    tx.reference = txnRef();
    tx.accountId = acc.id;
    tx.currency = 'INR';
    tx.status = tx.status ?? 'SUCCESS';
    tx.createdAt = pastDate(180);
    if (!perAccount.has(acc.id)) perAccount.set(acc.id, []);
    perAccount.get(acc.id)!.push(tx);
  }

  // compute running balances chronologically; set final account balance
  const txnData: any[] = [];
  for (const acc of allAccounts) {
    const list = (perAccount.get(acc.id) ?? []).sort((a, b) => +a.createdAt - +b.createdAt);
    let bal = acc.balance;
    for (const tx of list) {
      if (tx.status === 'SUCCESS' || tx.status === 'REVERSED') {
        const credit = tx.type === 'CREDIT' || tx.type === 'REFUND';
        bal = Math.round((bal + (credit ? tx.amount : -tx.amount)) * 100) / 100;
        if (bal < 0) bal = Math.round((bal + tx.amount * 2) * 100) / 100; // avoid negatives in demo
      }
      tx.runningBalance = bal;
      txnData.push(tx);
    }
    await prisma.account.update({ where: { id: acc.id }, data: { balance: bal, availableBalance: bal } });
  }
  // bulk insert in chunks
  for (let i = 0; i < txnData.length; i += 1000) {
    await prisma.transaction.createMany({ data: txnData.slice(i, i + 1000) });
  }
  console.log(`   • ${txnData.length} account transactions`);

  // ── Investments (~50 portfolios) ──────────────────────────────────────────
  let invHoldings = 0;
  for (let p = 0; p < 50; p++) {
    const u = pick(users, rand);
    const type = pick(['MUTUAL_FUND', 'SIP', 'STOCK', 'FIXED_DEPOSIT'], rand);
    let data: any = { userId: u.id, type, status: 'ACTIVE', startedAt: pastDate(800) };
    if (type === 'STOCK') {
      const s = pick(STOCKS, rand);
      const units = ri(1, 200);
      const buy = money(200, 4000);
      const nav = Math.round(buy * (0.7 + rand() * 0.8) * 100) / 100;
      const invested = Math.round(units * buy * 100) / 100;
      const current = Math.round(units * nav * 100) / 100;
      data = { ...data, name: s.name, symbol: s.symbol, units, nav, investedAmount: invested, currentValue: current, returnsAbs: Math.round((current - invested) * 100) / 100, returnsPct: Math.round(((current - invested) / invested) * 10000) / 100 };
    } else if (type === 'FIXED_DEPOSIT') {
      const principal = money(25000, 500000);
      const rate = Math.round((6.5 + rand() * 1.8) * 100) / 100;
      const months = pick([12, 24, 36, 60], rand);
      const maturity = Math.round(principal * (1 + (rate / 100) * (months / 12)) * 100) / 100;
      data = { ...data, name: `${pick(BANKS, rand)} Fixed Deposit`, investedAmount: principal, currentValue: principal, returnsAbs: 0, returnsPct: 0, interestRate: rate, maturityDate: futureDate(months * 30), maturityValue: maturity };
    } else {
      const fund = pick(MUTUAL_FUNDS, rand);
      const invested = money(5000, 300000);
      const growth = 0.85 + rand() * 0.6;
      const current = Math.round(invested * growth * 100) / 100;
      const isSip = type === 'SIP';
      data = {
        ...data, name: fund, symbol: fund.split(' ')[0].toUpperCase(),
        investedAmount: invested, currentValue: current,
        returnsAbs: Math.round((current - invested) * 100) / 100,
        returnsPct: Math.round(((current - invested) / invested) * 10000) / 100,
        nav: money(12, 280), units: Math.round((invested / 50) * 100) / 100,
        ...(isSip ? { sipAmount: pick([500, 1000, 2500, 5000, 10000], rand), sipFrequency: 'MONTHLY', sipNextDate: futureDate(ri(1, 30)) } : {}),
      };
    }
    const inv = await prisma.investment.create({ data });
    // holdings / installments
    const nH = type === 'SIP' ? ri(6, 24) : ri(1, 5);
    const holdings = Array.from({ length: nH }).map(() => ({
      investmentId: inv.id,
      units: Math.round((rand() * 50 + 1) * 10000) / 10000,
      navAtPurchase: money(12, 280),
      amount: money(500, 20000),
      purchasedAt: pastDate(700),
    }));
    await prisma.investmentHolding.createMany({ data: holdings });
    invHoldings += holdings.length;
  }
  console.log(`   • 50 investments, ${invHoldings} holdings`);

  // ── Loans (~50) with EMI schedules ────────────────────────────────────────
  const loanCfg: Record<string, { min: number; max: number; rate: [number, number]; tenure: number[] }> = {
    PERSONAL: { min: 50000, max: 1500000, rate: [11, 18], tenure: [12, 24, 36, 48] },
    VEHICLE: { min: 100000, max: 2000000, rate: [8, 12], tenure: [36, 48, 60, 84] },
    EDUCATION: { min: 100000, max: 3000000, rate: [9, 13], tenure: [60, 84, 120] },
    HOME: { min: 1500000, max: 15000000, rate: [7.5, 9.5], tenure: [120, 180, 240] },
  };
  for (let l = 0; l < 50; l++) {
    const u = pick(users, rand);
    const type = pick(['PERSONAL', 'VEHICLE', 'EDUCATION', 'HOME'], rand);
    const cfg = loanCfg[type];
    const principal = money(cfg.min, cfg.max);
    const rate = Math.round((cfg.rate[0] + rand() * (cfg.rate[1] - cfg.rate[0])) * 100) / 100;
    const tenure = pick(cfg.tenure, rand);
    const r = rate / 1200;
    const emi = Math.round((principal * r * Math.pow(1 + r, tenure)) / (Math.pow(1 + r, tenure) - 1) * 100) / 100;
    const monthsPaid = ri(0, Math.min(tenure - 1, 24));
    const disbursedAt = daysAgo(monthsPaid * 30 + ri(0, 25));

    const loan = await prisma.loan.create({
      data: {
        loanNumber: nextLoanNo(), userId: u.id, type: type as any, status: 'ACTIVE',
        principal, interestRate: rate, tenureMonths: tenure, emiAmount: emi,
        outstanding: principal, disbursedAt,
      },
    });

    // amortization schedule
    let balance = principal;
    let paidTotal = 0;
    const payments: any[] = [];
    for (let n = 1; n <= tenure; n++) {
      const interestPart = Math.round(balance * r * 100) / 100;
      let principalPart = Math.round((emi - interestPart) * 100) / 100;
      if (n === tenure) principalPart = balance; // final settles remainder
      balance = Math.round((balance - principalPart) * 100) / 100;
      const dueDate = new Date(disbursedAt.getTime() + n * 30 * 86_400_000);
      const isPaid = n <= monthsPaid;
      const isOverdue = !isPaid && dueDate < NOW;
      if (isPaid) paidTotal += emi;
      payments.push({
        loanId: loan.id, installmentNo: n, dueDate,
        amount: Math.round((principalPart + interestPart) * 100) / 100,
        principalPart, interestPart, balanceAfter: Math.max(0, balance),
        status: isPaid ? 'PAID' : isOverdue ? 'OVERDUE' : n === monthsPaid + 1 ? 'DUE' : 'UPCOMING',
        paidAt: isPaid ? dueDate : null,
      });
    }
    await prisma.loanPayment.createMany({ data: payments });
    const nextDue = payments.find((p) => p.status === 'DUE' || p.status === 'UPCOMING')?.dueDate ?? null;
    await prisma.loan.update({
      where: { id: loan.id },
      data: { outstanding: Math.max(0, Math.round((principal - payments.slice(0, monthsPaid).reduce((s, p) => s + p.principalPart, 0)) * 100) / 100), totalPaid: Math.round(paidTotal * 100) / 100, nextDueDate: nextDue },
    });
  }
  console.log('   • 50 loans with EMI schedules');

  // ── Notifications (>=100; a few per random users) ────────────────────────
  const notifTemplates = [
    { type: 'TRANSACTION', title: 'Salary Credited', body: '₹{amt} credited to your account.' },
    { type: 'TRANSACTION', title: 'Card Used', body: 'Your card ending {last4} was used for ₹{amt}.' },
    { type: 'REMINDER', title: 'EMI Reminder', body: 'Your EMI of ₹{amt} is due in 3 days.' },
    { type: 'REWARD', title: 'Reward Earned', body: 'You earned {pts} reward points!' },
    { type: 'SECURITY', title: 'Suspicious Login', body: 'New login detected from {city}.' },
    { type: 'PROMOTION', title: 'Upgrade to Gold', body: 'Spend ₹5,000 more to unlock Gold tier.' },
  ];
  const notifData: any[] = [];
  for (let i = 0; i < 220; i++) {
    const u = pick(users, rand);
    const t = pick(notifTemplates, rand);
    const body = t.body
      .replace('{amt}', money(199, 90000).toLocaleString('en-IN'))
      .replace('{last4}', String(ri(1000, 9999)))
      .replace('{pts}', String(ri(10, 500)))
      .replace('{city}', pick(CITIES, rand).city);
    notifData.push({
      userId: u.id, type: t.type as any, channel: pick(['PUSH', 'IN_APP', 'EMAIL'], rand) as any,
      title: t.title, body, isRead: chance(0.5), createdAt: pastDate(60),
    });
  }
  await prisma.notification.createMany({ data: notifData });
  console.log(`   • ${notifData.length} notifications`);

  // ── Fraud alerts (~20) on high-value/odd transactions ─────────────────────
  const highTxns = await prisma.transaction.findMany({
    where: { amount: { gte: 15000 }, type: { in: ['DEBIT', 'TRANSFER'] } },
    take: 40, include: { account: true },
  });
  const rules = ['HIGH_AMOUNT', 'NEW_DEVICE', 'NEW_LOCATION', 'VELOCITY', 'ODD_HOUR', 'INTERNATIONAL'];
  const fraudData: any[] = [];
  for (let i = 0; i < Math.min(20, highTxns.length); i++) {
    const tx = highTxns[i];
    const score = ri(45, 98);
    const level = score >= 85 ? 'CRITICAL' : score >= 70 ? 'HIGH' : score >= 55 ? 'MEDIUM' : 'LOW';
    fraudData.push({
      userId: tx.account.ownerId, transactionId: tx.id,
      rule: pick(rules, rand) as any, riskLevel: level as any, riskScore: score,
      status: pick(['OPEN', 'INVESTIGATING', 'CONFIRMED', 'FALSE_POSITIVE'], rand) as any,
      reason: `Transaction of ₹${Number(tx.amount).toLocaleString('en-IN')} flagged by rule engine (score ${score}).`,
      createdAt: tx.createdAt,
    });
  }
  await prisma.fraudAlert.createMany({ data: fraudData });
  console.log(`   • ${fraudData.length} fraud alerts`);

  // ── Support tickets (~100) with messages ──────────────────────────────────
  for (let i = 0; i < 100; i++) {
    const u = pick(users, rand);
    const status = pick(['OPEN', 'PENDING', 'RESOLVED', 'RESOLVED', 'CLOSED'], rand);
    const createdAt = pastDate(90);
    const ticket = await prisma.supportTicket.create({
      data: {
        ticketNo: nextTicketNo(), userId: u.id,
        agentId: status === 'OPEN' ? null : pick(agentIds, rand),
        category: pick(['TRANSACTION', 'CARD', 'LOAN', 'KYC', 'ACCOUNT', 'FRAUD', 'GENERAL'], rand) as any,
        priority: pick(['LOW', 'MEDIUM', 'MEDIUM', 'HIGH', 'URGENT'], rand) as any,
        status: status as any,
        subject: pick(SUPPORT_SUBJECTS, rand),
        createdAt,
        resolvedAt: status === 'RESOLVED' || status === 'CLOSED' ? new Date(createdAt.getTime() + ri(1, 72) * 3_600_000) : null,
      },
    });
    const msgs: any[] = [
      { ticketId: ticket.id, senderType: 'CUSTOMER', senderId: u.id, body: 'Hi, I need help with this issue. Please look into it.', createdAt },
    ];
    if (status !== 'OPEN') {
      msgs.push({ ticketId: ticket.id, senderType: 'AGENT', senderId: ticket.agentId, body: 'Thanks for reaching out. We are investigating and will update you shortly.', createdAt: new Date(createdAt.getTime() + 3_600_000) });
    }
    if (status === 'RESOLVED' || status === 'CLOSED') {
      msgs.push({ ticketId: ticket.id, senderType: 'AGENT', senderId: ticket.agentId, body: 'This has now been resolved. Please let us know if you need anything else.', createdAt: ticket.resolvedAt! });
    }
    await prisma.supportMessage.createMany({ data: msgs });
  }
  console.log('   • 100 support tickets with messages');

  // ── Budgets (current month, a few categories per customer) ───────────────
  const month = '2026-06';
  const budgetData: any[] = [];
  const cats = ['FOOD', 'SHOPPING', 'TRAVEL', 'UTILITIES', 'ENTERTAINMENT', 'INVESTMENTS'];
  for (const u of users) {
    for (const c of cats.filter(() => chance(0.6))) {
      const limit = money(2000, 30000);
      budgetData.push({ userId: u.id, category: c as any, month, limitAmount: limit, spentAmount: money(0, limit * 1.1) });
    }
  }
  await prisma.budget.createMany({ data: budgetData, skipDuplicates: true });

  // ── Devices + sessions ────────────────────────────────────────────────────
  const deviceData: any[] = [];
  const deviceOwners: { id: string; userId: string }[] = [];
  for (const u of users) {
    const n = pick([1, 1, 2], rand);
    for (let d = 0; d < n; d++) {
      const id = randomUUID();
      const platform = pick(['IOS', 'ANDROID'], rand);
      deviceData.push({
        id, userId: u.id, deviceId: randomUUID(), name: platform === 'IOS' ? 'iPhone' : pick(['Pixel', 'OnePlus', 'Samsung Galaxy'], rand),
        platform, model: platform === 'IOS' ? `iPhone ${ri(12, 16)}` : 'SM-G991B',
        osVersion: platform === 'IOS' ? `iOS ${ri(15, 18)}.${ri(0, 4)}` : `Android ${ri(12, 15)}`,
        isTrusted: d === 0, lastSeenAt: pastDate(7),
      });
      deviceOwners.push({ id, userId: u.id });
    }
  }
  await prisma.device.createMany({ data: deviceData });

  const sessionData = deviceOwners.filter(() => chance(0.7)).map((d) => ({
    userId: d.userId, deviceId: d.id,
    refreshTokenHash: randomUUID().replace(/-/g, ''),
    ipAddress: `49.${ri(0, 255)}.${ri(0, 255)}.${ri(1, 254)}`,
    userAgent: 'NeoBankX/1.0 (mobile)', city: pick(CITIES, rand).city,
    expiresAt: futureDate(30), createdAt: pastDate(5),
  }));
  await prisma.session.createMany({ data: sessionData });
  console.log(`   • ${deviceData.length} devices, ${sessionData.length} sessions`);

  // ── Audit logs ────────────────────────────────────────────────────────────
  const actions = ['AUTH_LOGIN', 'AUTH_LOGOUT', 'PROFILE_UPDATE', 'CARD_FREEZE', 'BENEFICIARY_ADD', 'KYC_SUBMIT', 'TRANSFER_INIT'];
  const auditData = Array.from({ length: 300 }).map(() => {
    const u = pick(users, rand);
    return {
      userId: u.id, actorRole: 'CUSTOMER' as any, action: pick(actions, rand),
      entityType: 'User', entityId: u.id, ipAddress: `49.${ri(0, 255)}.${ri(0, 255)}.${ri(1, 254)}`,
      createdAt: pastDate(60),
    };
  });
  await prisma.auditLog.createMany({ data: auditData });
  console.log(`   • ${auditData.length} audit logs`);

  console.log('\n✅  Seed complete.');
  console.log(`    Demo logins (password: ${DEFAULT_PW})`);
  console.log('      admin@neobankx.dev  •  support@neobankx.dev  •  fraud@neobankx.dev');
  const sample = await prisma.user.findFirst({ where: { role: 'CUSTOMER' }, select: { email: true } });
  console.log(`      sample customer: ${sample?.email}`);
}

main()
  .catch((e) => {
    console.error('❌  Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
