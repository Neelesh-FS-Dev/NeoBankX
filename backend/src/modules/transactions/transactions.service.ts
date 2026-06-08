import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { paginate } from '../../common/dto/pagination.dto';
import { QueryTransactionsDto } from './dto/query-transactions.dto';

@Injectable()
export class TransactionsService {
  constructor(private readonly prisma: PrismaService) {}

  private async ownedAccountIds(userId: string): Promise<string[]> {
    const accounts = await this.prisma.account.findMany({
      where: { ownerId: userId },
      select: { id: true },
    });
    return accounts.map((a) => a.id);
  }

  async list(userId: string, q: QueryTransactionsDto) {
    const accountIds = await this.ownedAccountIds(userId);

    const where: Prisma.TransactionWhereInput = {
      accountId: q.accountId ? q.accountId : { in: accountIds },
      ...(q.type && { type: q.type }),
      ...(q.category && { category: q.category }),
      ...(q.channel && { channel: q.channel }),
      ...(q.status && { status: q.status }),
      ...(q.search && {
        OR: [
          { description: { contains: q.search, mode: 'insensitive' } },
          { merchantName: { contains: q.search, mode: 'insensitive' } },
        ],
      }),
      ...((q.from || q.to) && {
        createdAt: {
          ...(q.from && { gte: new Date(q.from) }),
          ...(q.to && { lte: new Date(q.to) }),
        },
      }),
    };

    // guard: requested accountId must belong to the user
    if (q.accountId && !accountIds.includes(q.accountId)) {
      throw new ForbiddenException('Not your account');
    }

    const [items, total] = await this.prisma.$transaction([
      this.prisma.transaction.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: q.skip,
        take: q.limit,
      }),
      this.prisma.transaction.count({ where }),
    ]);

    return paginate(items, total, q.page, q.limit);
  }

  async findOne(userId: string, id: string) {
    const txn = await this.prisma.transaction.findUnique({
      where: { id },
      include: { account: { select: { ownerId: true, accountNumber: true, type: true } } },
    });
    if (!txn) throw new NotFoundException('Transaction not found');
    if (txn.account.ownerId !== userId) throw new ForbiddenException('Not your transaction');
    return txn;
  }

  /** Spending grouped by category for the budgeting / analytics screens. */
  async categorySummary(userId: string, from?: string, to?: string) {
    const accountIds = await this.ownedAccountIds(userId);
    const grouped = await this.prisma.transaction.groupBy({
      by: ['category'],
      where: {
        accountId: { in: accountIds },
        type: { in: ['DEBIT', 'TRANSFER'] },
        status: 'SUCCESS',
        ...((from || to) && {
          createdAt: { ...(from && { gte: new Date(from) }), ...(to && { lte: new Date(to) }) },
        }),
      },
      _sum: { amount: true },
      _count: true,
    });

    const categories = grouped
      .map((g) => ({
        category: g.category,
        total: Number(g._sum.amount ?? 0),
        count: g._count,
      }))
      .sort((a, b) => b.total - a.total);

    const totalSpend = categories.reduce((s, c) => s + c.total, 0);
    return {
      totalSpend,
      categories: categories.map((c) => ({
        ...c,
        percentage: totalSpend ? Math.round((c.total / totalSpend) * 1000) / 10 : 0,
      })),
    };
  }
}
