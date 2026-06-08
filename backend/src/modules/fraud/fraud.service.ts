import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { FraudRule, Prisma, RiskLevel } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { paginate, PaginationDto } from '../../common/dto/pagination.dto';

export interface FraudSignalInput {
  userId: string;
  accountId: string;
  amount: number;
  isInternational?: boolean;
  deviceId?: string;
  sessionCity?: string;
  hour?: number; // 0-23, defaults to now
}

export interface FraudEvaluation {
  matched: FraudRule[];
  score: number; // 0-100
  level: RiskLevel;
  hold: boolean; // HIGH/CRITICAL → hold the transaction
  reason: string;
}

// Base weights per rule (see docs/11-fraud-system.md)
const RULE_WEIGHT: Record<FraudRule, number> = {
  HIGH_AMOUNT: 35,
  VELOCITY: 30,
  NEW_DEVICE: 20,
  NEW_LOCATION: 15,
  ODD_HOUR: 10,
  INTERNATIONAL: 25,
  BLACKLISTED_BENEFICIARY: 40,
};

const HIGH_AMOUNT_THRESHOLD = 50_000;
const VELOCITY_WINDOW_MS = 10 * 60 * 1000;
const VELOCITY_LIMIT = 5;

@Injectable()
export class FraudService {
  constructor(private readonly prisma: PrismaService) {}

  /** Synchronous rule evaluation, called by PaymentsService before committing. */
  async evaluate(input: FraudSignalInput): Promise<FraudEvaluation> {
    const matched: FraudRule[] = [];
    let score = 0;

    const since = new Date(Date.now() - VELOCITY_WINDOW_MS);
    const [recentCount, agg] = await this.prisma.$transaction([
      this.prisma.transaction.count({ where: { accountId: input.accountId, createdAt: { gte: since } } }),
      this.prisma.transaction.aggregate({
        where: { accountId: input.accountId, type: { in: ['DEBIT', 'TRANSFER'] }, status: 'SUCCESS' },
        _avg: { amount: true },
      }),
    ]);
    const avg = Number(agg._avg.amount ?? 0);

    const add = (rule: FraudRule) => {
      matched.push(rule);
      score += RULE_WEIGHT[rule];
    };

    if (input.amount >= HIGH_AMOUNT_THRESHOLD || (avg > 0 && input.amount >= 3 * avg)) add('HIGH_AMOUNT');
    if (recentCount >= VELOCITY_LIMIT) add('VELOCITY');

    if (input.deviceId) {
      const trusted = await this.prisma.device.findFirst({
        where: { userId: input.userId, deviceId: input.deviceId, isTrusted: true },
      });
      if (!trusted) add('NEW_DEVICE');
    }

    if (input.sessionCity) {
      const user = await this.prisma.user.findUnique({ where: { id: input.userId }, select: { city: true } });
      if (user?.city && input.sessionCity !== user.city) add('NEW_LOCATION');
    }

    const hour = input.hour ?? new Date().getHours();
    if (hour < 5) add('ODD_HOUR');
    if (input.isInternational) add('INTERNATIONAL');

    // amount nudges the score
    score += Math.min(25, input.amount / 4000);
    score = Math.max(0, Math.min(100, Math.round(score)));

    const level: RiskLevel =
      score >= 85 ? 'CRITICAL' : score >= 70 ? 'HIGH' : score >= 55 ? 'MEDIUM' : 'LOW';

    const reason = matched.length
      ? `Flagged by ${matched.join(', ')} (score ${score}).`
      : `No rules triggered (score ${score}).`;

    return { matched, score, level, hold: level === 'HIGH' || level === 'CRITICAL', reason };
  }

  /** Persist an alert for a matched evaluation. */
  async createAlert(userId: string, transactionId: string | null, evaln: FraudEvaluation) {
    if (!evaln.matched.length) return null;
    // representative rule = highest-weight matched rule
    const rule = [...evaln.matched].sort((a, b) => RULE_WEIGHT[b] - RULE_WEIGHT[a])[0];
    return this.prisma.fraudAlert.create({
      data: {
        userId,
        transactionId,
        rule,
        riskLevel: evaln.level,
        riskScore: evaln.score,
        reason: evaln.reason,
      },
    });
  }

  // ── Admin triage ───────────────────────────────────────────────────────────
  async queue(filters: { status?: string; riskLevel?: string }, pg: PaginationDto) {
    const where: Prisma.FraudAlertWhereInput = {
      ...(filters.status && { status: filters.status as any }),
      ...(filters.riskLevel && { riskLevel: filters.riskLevel as any }),
    };
    const [items, total] = await this.prisma.$transaction([
      this.prisma.fraudAlert.findMany({
        where,
        orderBy: [{ riskScore: 'desc' }, { createdAt: 'desc' }],
        skip: pg.skip,
        take: pg.limit,
        include: {
          user: { select: { id: true, firstName: true, lastName: true, email: true } },
          transaction: { select: { id: true, amount: true, description: true, channel: true, createdAt: true } },
        },
      }),
      this.prisma.fraudAlert.count({ where }),
    ]);
    return paginate(items, total, pg.page, pg.limit);
  }

  async triage(reviewerId: string, id: string, action: 'CONFIRM' | 'FALSE_POSITIVE' | 'RESOLVE') {
    const alert = await this.prisma.fraudAlert.findUnique({ where: { id }, include: { transaction: true } });
    if (!alert) throw new NotFoundException('Alert not found');

    const status = action === 'CONFIRM' ? 'CONFIRMED' : action === 'FALSE_POSITIVE' ? 'FALSE_POSITIVE' : 'RESOLVED';

    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.fraudAlert.update({
        where: { id },
        data: { status, reviewedById: reviewerId, reviewedAt: new Date() },
      });
      // On confirmation, freeze the affected account as a containment action.
      if (action === 'CONFIRM' && alert.transaction?.accountId) {
        await tx.account.update({ where: { id: alert.transaction.accountId }, data: { status: 'FROZEN' } });
      }
      await tx.auditLog.create({
        data: { userId: reviewerId, actorRole: 'FRAUD_ANALYST', action: `FRAUD_${action}`, entityType: 'FraudAlert', entityId: id },
      });
      return updated;
    });
  }
}
