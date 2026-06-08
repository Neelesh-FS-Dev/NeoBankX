import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { MembershipTier } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { paginate, PaginationDto } from '../../common/dto/pagination.dto';

const TIER_THRESHOLD: Record<MembershipTier, number> = { SILVER: 0, GOLD: 25_000, PLATINUM: 75_000 };
const NEXT_TIER: Record<MembershipTier, MembershipTier | null> = { SILVER: 'GOLD', GOLD: 'PLATINUM', PLATINUM: null };

@Injectable()
export class RewardsService {
  constructor(private readonly prisma: PrismaService) {}

  private async account(userId: string) {
    const acc = await this.prisma.rewardAccount.findUnique({ where: { userId } });
    if (!acc) throw new NotFoundException('Reward account not found');
    return acc;
  }

  async summary(userId: string) {
    const acc = await this.account(userId);
    const next = NEXT_TIER[acc.tier];
    const pointsToNext = next ? Math.max(0, TIER_THRESHOLD[next] - acc.lifetimePoints) : 0;
    return {
      pointsBalance: acc.pointsBalance,
      lifetimePoints: acc.lifetimePoints,
      cashbackEarned: acc.cashbackEarned,
      tier: acc.tier,
      referralCode: acc.referralCode,
      nextTier: next,
      pointsToNextTier: pointsToNext,
    };
  }

  async transactions(userId: string, pg: PaginationDto) {
    const acc = await this.account(userId);
    const [items, total] = await this.prisma.$transaction([
      this.prisma.rewardTransaction.findMany({
        where: { rewardAccountId: acc.id },
        orderBy: { createdAt: 'desc' },
        skip: pg.skip,
        take: pg.limit,
      }),
      this.prisma.rewardTransaction.count({ where: { rewardAccountId: acc.id } }),
    ]);
    return paginate(items, total, pg.page, pg.limit);
  }

  async redeem(userId: string, points: number) {
    const acc = await this.account(userId);
    if (points <= 0) throw new BadRequestException('Points must be positive');
    if (points > acc.pointsBalance) throw new BadRequestException('Not enough points');

    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.rewardAccount.update({
        where: { id: acc.id },
        data: { pointsBalance: { decrement: points } },
      });
      await tx.rewardTransaction.create({
        data: { rewardAccountId: acc.id, type: 'REDEEMED', points, description: `Redeemed ${points} points` },
      });
      return { pointsBalance: updated.pointsBalance, redeemed: points };
    });
  }
}
