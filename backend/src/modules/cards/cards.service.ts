import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { paginate, PaginationDto } from '../../common/dto/pagination.dto';
import { UpdateControlsDto } from './dto/card.dto';

@Injectable()
export class CardsService {
  constructor(private readonly prisma: PrismaService) {}

  list(userId: string) {
    return this.prisma.card.findMany({ where: { userId }, orderBy: { issuedAt: 'desc' } });
  }

  private async owned(userId: string, id: string) {
    const card = await this.prisma.card.findUnique({ where: { id } });
    if (!card) throw new NotFoundException('Card not found');
    if (card.userId !== userId) throw new ForbiddenException('Not your card');
    return card;
  }

  async detail(userId: string, id: string) {
    return this.owned(userId, id);
  }

  async transactions(userId: string, id: string, pg: PaginationDto) {
    await this.owned(userId, id);
    const [items, total] = await this.prisma.$transaction([
      this.prisma.cardTransaction.findMany({
        where: { cardId: id },
        orderBy: { createdAt: 'desc' },
        skip: pg.skip,
        take: pg.limit,
      }),
      this.prisma.cardTransaction.count({ where: { cardId: id } }),
    ]);
    return paginate(items, total, pg.page, pg.limit);
  }

  async setFrozen(userId: string, id: string, frozen: boolean) {
    const card = await this.owned(userId, id);
    if (card.status === 'BLOCKED' || card.status === 'EXPIRED') {
      throw new ForbiddenException(`Card is ${card.status.toLowerCase()} and cannot be changed`);
    }
    const updated = await this.prisma.card.update({
      where: { id },
      data: { isFrozen: frozen, status: frozen ? 'FROZEN' : 'ACTIVE' },
    });
    await this.prisma.auditLog.create({
      data: { userId, actorRole: 'CUSTOMER', action: frozen ? 'CARD_FREEZE' : 'CARD_UNFREEZE', entityType: 'Card', entityId: id },
    });
    return updated;
  }

  async updateControls(userId: string, id: string, dto: UpdateControlsDto) {
    await this.owned(userId, id);
    return this.prisma.card.update({
      where: { id },
      data: {
        ...(dto.onlineEnabled !== undefined && { onlineEnabled: dto.onlineEnabled }),
        ...(dto.internationalEnabled !== undefined && { internationalEnabled: dto.internationalEnabled }),
        ...(dto.atmEnabled !== undefined && { atmEnabled: dto.atmEnabled }),
        ...(dto.contactlessEnabled !== undefined && { contactlessEnabled: dto.contactlessEnabled }),
        ...(dto.dailyLimit !== undefined && { dailyLimit: dto.dailyLimit }),
        ...(dto.perTxnLimit !== undefined && { perTxnLimit: dto.perTxnLimit }),
      },
    });
  }
}
