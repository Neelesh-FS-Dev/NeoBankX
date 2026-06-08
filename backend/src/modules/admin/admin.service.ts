import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { paginate, PaginationDto } from '../../common/dto/pagination.dto';

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  /** Platform KPI block for the admin overview dashboard. */
  async overview() {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 86_400_000);

    const [
      deposits,
      withdrawals,
      interest,
      loanVolume,
      investmentVolume,
      activeUsers,
      totalUsers,
      totalAccounts,
      totalTransactions,
      totalCards,
      fraudByStatus,
      kycTotal,
      kycApproved,
    ] = await this.prisma.$transaction([
      this.prisma.transaction.aggregate({ _sum: { amount: true }, where: { type: { in: ['CREDIT', 'REFUND'] }, status: 'SUCCESS' } }),
      this.prisma.transaction.aggregate({ _sum: { amount: true }, where: { type: { in: ['DEBIT', 'TRANSFER'] }, status: 'SUCCESS' } }),
      this.prisma.loanPayment.aggregate({ _sum: { interestPart: true }, where: { status: 'PAID' } }),
      this.prisma.loan.aggregate({ _sum: { outstanding: true }, where: { status: 'ACTIVE' } }),
      this.prisma.investment.aggregate({ _sum: { currentValue: true } }),
      this.prisma.user.count({ where: { lastLoginAt: { gte: thirtyDaysAgo } } }),
      this.prisma.user.count({ where: { role: 'CUSTOMER' } }),
      this.prisma.account.count(),
      this.prisma.transaction.count(),
      this.prisma.card.count(),
      this.prisma.fraudAlert.findMany({ select: { status: true } }),
      this.prisma.kycRecord.count(),
      this.prisma.kycRecord.count({ where: { status: 'APPROVED' } }),
    ]);

    const fraud = fraudByStatus.reduce<Record<string, number>>((acc, f) => {
      acc[f.status] = (acc[f.status] ?? 0) + 1;
      return acc;
    }, {});

    return {
      totalDeposits: Number(deposits._sum.amount ?? 0),
      totalWithdrawals: Number(withdrawals._sum.amount ?? 0),
      revenue: Number(interest._sum.interestPart ?? 0),
      loanVolume: Number(loanVolume._sum.outstanding ?? 0),
      investmentVolume: Number(investmentVolume._sum.currentValue ?? 0),
      activeUsers,
      counts: { totalUsers, totalAccounts, totalTransactions, totalCards },
      fraudAlerts: { open: fraud['OPEN'] ?? 0, byStatus: fraud, total: Object.values(fraud).reduce((a, b) => a + b, 0) },
      kycSuccessRate: kycTotal ? Math.round((kycApproved / kycTotal) * 1000) / 10 : 0,
    };
  }

  async users(search: string | undefined, pg: PaginationDto) {
    const where: Prisma.UserWhereInput = {
      role: 'CUSTOMER',
      ...(search && {
        OR: [
          { firstName: { contains: search, mode: 'insensitive' } },
          { lastName: { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } },
          { phone: { contains: search } },
        ],
      }),
    };
    const [items, total] = await this.prisma.$transaction([
      this.prisma.user.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: pg.skip,
        take: pg.limit,
        select: {
          id: true, firstName: true, lastName: true, email: true, phone: true,
          status: true, city: true, profileCompletion: true, createdAt: true,
          _count: { select: { accounts: true, cards: true, loans: true } },
        },
      }),
      this.prisma.user.count({ where }),
    ]);
    return paginate(items, total, pg.page, pg.limit);
  }

  /** Customer 360. */
  async userDetail(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true, firstName: true, lastName: true, email: true, phone: true,
        status: true, role: true, city: true, state: true, occupation: true,
        annualIncome: true, riskProfile: true, profileCompletion: true, createdAt: true,
        accounts: { select: { id: true, accountNumber: true, type: true, balance: true, status: true } },
        cards: { select: { id: true, maskedNumber: true, type: true, network: true, status: true } },
        loans: { select: { id: true, loanNumber: true, type: true, outstanding: true, status: true } },
        kycRecords: { select: { docType: true, status: true } },
        rewardAccount: { select: { tier: true, pointsBalance: true } },
        _count: { select: { tickets: true, fraudAlerts: true } },
      },
    });
    if (!user) throw new NotFoundException('User not found');

    const accountIds = user.accounts.map((a) => a.id);
    const recentTransactions = accountIds.length
      ? await this.prisma.transaction.findMany({
          where: { accountId: { in: accountIds } },
          orderBy: { createdAt: 'desc' },
          take: 10,
        })
      : [];

    return { ...user, recentTransactions };
  }
}
