import { Injectable } from '@nestjs/common';
import { Prisma, TransactionCategory } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';

export interface InsightCard {
  id: string;
  severity: 'info' | 'positive' | 'warning';
  title: string;
  body: string;
}

interface Metrics {
  balance: number;
  incomeThisMonth: number;
  spendThisMonth: number;
  spendLastMonth: number;
  savings: number;
  savingsRate: number;
  monthlyEmi: number;
  categoryThisMonth: Map<TransactionCategory, number>;
  categoryLastMonth: Map<TransactionCategory, number>;
  largest: { description: string; amount: number } | null;
}

const inr = (n: number) => `₹${Math.round(n).toLocaleString('en-IN')}`;
const roundTo = (n: number, step: number) => Math.round(n / step) * step;

@Injectable()
export class AiService {
  constructor(private readonly prisma: PrismaService) {}

  private monthRange(offset: number): { start: Date; end: Date } {
    const now = new Date();
    const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + offset, 1));
    const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + offset + 1, 1));
    return { start, end };
  }

  private async metrics(userId: string): Promise<Metrics> {
    const accounts = await this.prisma.account.findMany({ where: { ownerId: userId }, select: { id: true, balance: true } });
    const accountIds = accounts.map((a) => a.id);
    const balance = accounts.reduce((s, a) => s + Number(a.balance), 0);

    const thisM = this.monthRange(0);
    const lastM = this.monthRange(-1);
    const debitWhere = (r: { start: Date; end: Date }): Prisma.TransactionWhereInput => ({
      accountId: { in: accountIds },
      type: { in: ['DEBIT', 'TRANSFER'] },
      status: 'SUCCESS',
      createdAt: { gte: r.start, lt: r.end },
    });

    const [catThis, catLast, incomeAgg, largest, loans] = await Promise.all([
      accountIds.length ? this.prisma.transaction.groupBy({ by: ['category'], where: debitWhere(thisM), _sum: { amount: true } }) : [],
      accountIds.length ? this.prisma.transaction.groupBy({ by: ['category'], where: debitWhere(lastM), _sum: { amount: true } }) : [],
      accountIds.length
        ? this.prisma.transaction.aggregate({
            _sum: { amount: true },
            where: { accountId: { in: accountIds }, type: { in: ['CREDIT', 'REFUND'] }, status: 'SUCCESS', createdAt: { gte: thisM.start, lt: thisM.end } },
          })
        : { _sum: { amount: null } },
      accountIds.length
        ? this.prisma.transaction.findFirst({
            where: debitWhere(thisM),
            orderBy: { amount: 'desc' },
            select: { description: true, amount: true },
          })
        : null,
      this.prisma.loan.findMany({ where: { userId, status: 'ACTIVE' }, select: { emiAmount: true } }),
    ]);

    const toMap = (rows: Array<{ category: TransactionCategory; _sum: { amount: Prisma.Decimal | null } }>) =>
      new Map<TransactionCategory, number>(rows.map((r) => [r.category, Number(r._sum.amount ?? 0)]));
    const categoryThisMonth = toMap(catThis);
    const categoryLastMonth = toMap(catLast);

    const spendThisMonth = Array.from(categoryThisMonth.values()).reduce((a, b) => a + b, 0);
    const spendLastMonth = Array.from(categoryLastMonth.values()).reduce((a, b) => a + b, 0);
    const incomeThisMonth = Number(incomeAgg._sum.amount ?? 0);
    const monthlyEmi = loans.reduce((s, l) => s + Number(l.emiAmount), 0);
    const savings = incomeThisMonth - spendThisMonth;

    return {
      balance,
      incomeThisMonth,
      spendThisMonth,
      spendLastMonth,
      savings,
      savingsRate: incomeThisMonth > 0 ? savings / incomeThisMonth : 0,
      monthlyEmi,
      categoryThisMonth,
      categoryLastMonth,
      largest: largest ? { description: largest.description, amount: Number(largest.amount) } : null,
    };
  }

  async insights(userId: string) {
    const m = await this.metrics(userId);
    const cards: InsightCard[] = [];

    // 1) fastest-growing discretionary category
    let topGrowth: { cat: TransactionCategory; delta: number; pct: number } | null = null;
    for (const [cat, now] of m.categoryThisMonth) {
      const prev = m.categoryLastMonth.get(cat) ?? 0;
      if (prev > 0 && now > prev * 1.15) {
        const pct = (now / prev - 1) * 100;
        if (!topGrowth || pct > topGrowth.pct) topGrowth = { cat, delta: now - prev, pct };
      }
    }
    if (topGrowth) {
      const monthly = roundTo(topGrowth.delta, 100);
      cards.push({
        id: 'category-growth',
        severity: 'warning',
        title: `${this.label(topGrowth.cat)} spending is up`,
        body: `Your ${this.label(topGrowth.cat).toLowerCase()} spending increased by ${Math.round(topGrowth.pct)}% this month. Reducing it by ${inr(monthly)} could increase your annual savings by ${inr(monthly * 12)}.`,
      });
    }

    // 2) savings rate
    if (m.incomeThisMonth > 0) {
      const rate = Math.round(m.savingsRate * 100);
      cards.push({
        id: 'savings-rate',
        severity: rate >= 20 ? 'positive' : 'info',
        title: rate >= 20 ? 'Strong savings this month' : 'Savings opportunity',
        body: `You saved ${rate}% of your income this month (${inr(m.savings)} of ${inr(m.incomeThisMonth)}).`,
      });
    }

    // 3) largest spend
    if (m.largest) {
      cards.push({
        id: 'largest-spend',
        severity: 'info',
        title: 'Your biggest expense',
        body: `${inr(m.largest.amount)} on "${m.largest.description}" was your largest spend this month.`,
      });
    }

    // 4) idle cash
    if (m.balance > 200_000) {
      const annual = Math.round(m.balance * 0.07);
      cards.push({
        id: 'idle-cash',
        severity: 'info',
        title: 'Put idle cash to work',
        body: `${inr(m.balance)} is sitting in your accounts. A fixed deposit at ~7% could earn about ${inr(annual)}/year.`,
      });
    }

    if (!cards.length) {
      cards.push({ id: 'all-good', severity: 'positive', title: 'You’re on track', body: 'No unusual spending detected this month. Keep it up!' });
    }
    return { insights: cards };
  }

  async ask(userId: string, question: string) {
    const q = question.toLowerCase();
    const m = await this.metrics(userId);

    // affordability
    if (q.includes('afford')) {
      const price = this.extractAmount(question);
      const typicalSpend = m.spendLastMonth || m.spendThisMonth;
      const buffer = m.balance - m.monthlyEmi - typicalSpend - (price ?? 0);
      const verdict = price ? (buffer >= 0 ? 'affordable' : 'a stretch') : 'unclear';
      const answer = price
        ? buffer >= 0
          ? `A ${inr(price)} purchase looks ${verdict}. After your ${inr(m.monthlyEmi)} EMIs and typical ${inr(typicalSpend)} monthly spend, you'd retain about ${inr(buffer)} buffer.`
          : `A ${inr(price)} purchase is ${verdict}. After EMIs (${inr(m.monthlyEmi)}) and typical spend (${inr(typicalSpend)}) you'd be short by about ${inr(Math.abs(buffer))}. Consider spreading it out.`
        : 'Tell me the amount (e.g. "Can I afford a ₹40,000 phone?") and I’ll check your buffer.';
      return { intent: 'affordability', answer, metrics: { balance: m.balance, monthlyEmi: m.monthlyEmi, typicalSpend, price, buffer, verdict } };
    }

    // category spend
    const cat = this.detectCategory(q);
    if (cat && (q.includes('spend') || q.includes('spent') || q.includes('how much'))) {
      const amount = m.categoryThisMonth.get(cat) ?? 0;
      return { intent: 'category-spend', answer: `You've spent ${inr(amount)} on ${this.label(cat).toLowerCase()} this month.`, metrics: { category: cat, amount } };
    }

    // savings
    if (q.includes('save') || q.includes('saving')) {
      return { intent: 'savings', answer: `You saved ${inr(m.savings)} this month — that’s ${Math.round(m.savingsRate * 100)}% of your income.`, metrics: { savings: m.savings, savingsRate: m.savingsRate } };
    }

    // largest
    if (q.includes('biggest') || q.includes('largest') || q.includes('most')) {
      return m.largest
        ? { intent: 'largest', answer: `Your largest expense this month was ${inr(m.largest.amount)} on "${m.largest.description}".`, metrics: m.largest }
        : { intent: 'largest', answer: 'No expenses recorded this month yet.', metrics: null };
    }

    // generic spend
    if (q.includes('spend') || q.includes('spent')) {
      return { intent: 'total-spend', answer: `You've spent ${inr(m.spendThisMonth)} so far this month, versus ${inr(m.spendLastMonth)} last month.`, metrics: { spendThisMonth: m.spendThisMonth, spendLastMonth: m.spendLastMonth } };
    }

    // default summary
    return {
      intent: 'summary',
      answer: `This month you've earned ${inr(m.incomeThisMonth)}, spent ${inr(m.spendThisMonth)}, and saved ${inr(m.savings)}. Your balance is ${inr(m.balance)}.`,
      metrics: { balance: m.balance, income: m.incomeThisMonth, spend: m.spendThisMonth, savings: m.savings },
    };
  }

  // ── helpers ──────────────────────────────────────────────────────────────────
  private extractAmount(q: string): number | null {
    const match = q.replace(/,/g, '').match(/(\d+(?:\.\d+)?)\s*(k|lakh|l|cr)?/i);
    if (!match) return null;
    let n = parseFloat(match[1]);
    const unit = match[2]?.toLowerCase();
    if (unit === 'k') n *= 1_000;
    else if (unit === 'l' || unit === 'lakh') n *= 1_00_000;
    else if (unit === 'cr') n *= 1_00_00_000;
    return n;
  }

  private detectCategory(q: string): TransactionCategory | null {
    const map: Record<string, TransactionCategory> = {
      food: 'FOOD', dining: 'FOOD', eat: 'FOOD',
      shop: 'SHOPPING', shopping: 'SHOPPING',
      travel: 'TRAVEL', cab: 'TRAVEL', uber: 'TRAVEL',
      bill: 'UTILITIES', utilit: 'UTILITIES', recharge: 'UTILITIES',
      entertainment: 'ENTERTAINMENT', netflix: 'ENTERTAINMENT',
      invest: 'INVESTMENTS', rent: 'RENT', emi: 'EMI',
    };
    for (const key of Object.keys(map)) if (q.includes(key)) return map[key];
    return null;
  }

  private label(cat: TransactionCategory): string {
    return cat.charAt(0) + cat.slice(1).toLowerCase().replace('_', ' ');
  }
}
