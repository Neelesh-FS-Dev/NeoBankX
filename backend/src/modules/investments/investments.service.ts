import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InvestmentType } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class InvestmentsService {
  constructor(private readonly prisma: PrismaService) {}

  async portfolio(userId: string) {
    const investments = await this.prisma.investment.findMany({
      where: { userId },
      orderBy: { currentValue: 'desc' },
    });

    const invested = investments.reduce((s, i) => s + Number(i.investedAmount), 0);
    const current = investments.reduce((s, i) => s + Number(i.currentValue), 0);
    const returnsAbs = Math.round((current - invested) * 100) / 100;

    const byType = new Map<InvestmentType, number>();
    for (const inv of investments) {
      byType.set(inv.type, (byType.get(inv.type) ?? 0) + Number(inv.currentValue));
    }
    const allocation = Array.from(byType.entries())
      .map(([type, value]) => ({
        type,
        value: Math.round(value * 100) / 100,
        percentage: current ? Math.round((value / current) * 1000) / 10 : 0,
      }))
      .sort((a, b) => b.value - a.value);

    return {
      summary: {
        invested: Math.round(invested * 100) / 100,
        current: Math.round(current * 100) / 100,
        returnsAbs,
        returnsPct: invested ? Math.round((returnsAbs / invested) * 10000) / 100 : 0,
        holdingsCount: investments.length,
      },
      allocation,
      investments,
    };
  }

  async detail(userId: string, id: string) {
    const investment = await this.prisma.investment.findUnique({
      where: { id },
      include: { holdings: { orderBy: { purchasedAt: 'asc' } } },
    });
    if (!investment) throw new NotFoundException('Investment not found');
    if (investment.userId !== userId) throw new ForbiddenException('Not your investment');
    return investment;
  }
}
