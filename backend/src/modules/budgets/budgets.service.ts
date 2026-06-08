import { Injectable } from '@nestjs/common';
import { TransactionCategory } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { UpsertBudgetDto } from './dto/budget.dto';

@Injectable()
export class BudgetsService {
  constructor(private readonly prisma: PrismaService) {}

  private async ownedAccountIds(userId: string): Promise<string[]> {
    const accounts = await this.prisma.account.findMany({ where: { ownerId: userId }, select: { id: true } });
    return accounts.map((a) => a.id);
  }

  private monthRange(month: string): { start: Date; end: Date } {
    const [y, m] = month.split('-').map(Number);
    return { start: new Date(Date.UTC(y, m - 1, 1)), end: new Date(Date.UTC(y, m, 1)) };
  }

  private async spentByCategory(userId: string, month: string): Promise<Map<TransactionCategory, number>> {
    const accountIds = await this.ownedAccountIds(userId);
    const { start, end } = this.monthRange(month);
    const grouped = accountIds.length
      ? await this.prisma.transaction.groupBy({
          by: ['category'],
          where: {
            accountId: { in: accountIds },
            type: { in: ['DEBIT', 'TRANSFER'] },
            status: 'SUCCESS',
            createdAt: { gte: start, lt: end },
          },
          _sum: { amount: true },
        })
      : [];
    return new Map(grouped.map((g) => [g.category, Number(g._sum.amount ?? 0)]));
  }

  async getByMonth(userId: string, month: string) {
    const [budgets, spentMap] = await Promise.all([
      this.prisma.budget.findMany({ where: { userId, month }, orderBy: { category: 'asc' } }),
      this.spentByCategory(userId, month),
    ]);

    const items = budgets.map((b) => {
      const spent = spentMap.get(b.category) ?? Number(b.spentAmount);
      const limit = Number(b.limitAmount);
      return {
        id: b.id,
        category: b.category,
        limitAmount: limit,
        spentAmount: Math.round(spent * 100) / 100,
        remaining: Math.round((limit - spent) * 100) / 100,
        usedPct: limit ? Math.round((spent / limit) * 1000) / 10 : 0,
        overBudget: spent > limit,
      };
    });

    return {
      month,
      budgets: items,
      totalLimit: items.reduce((s, b) => s + b.limitAmount, 0),
      totalSpent: Math.round(items.reduce((s, b) => s + b.spentAmount, 0) * 100) / 100,
    };
  }

  async upsert(userId: string, dto: UpsertBudgetDto) {
    return this.prisma.budget.upsert({
      where: { userId_category_month: { userId, category: dto.category, month: dto.month } },
      create: { userId, category: dto.category, month: dto.month, limitAmount: dto.limitAmount },
      update: { limitAmount: dto.limitAmount },
    });
  }

  async insights(userId: string, month: string) {
    const { budgets } = await this.getByMonth(userId, month);
    const over = budgets.filter((b) => b.overBudget);
    const tips = over.map(
      (b) => `You've spent ${b.usedPct}% of your ${b.category.toLowerCase()} budget (₹${b.spentAmount.toLocaleString('en-IN')} of ₹${b.limitAmount.toLocaleString('en-IN')}).`,
    );
    if (!tips.length) tips.push('Nice! All your category budgets are on track this month.');
    return { month, overBudgetCount: over.length, tips };
  }
}
