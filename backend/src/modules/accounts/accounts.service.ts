import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class AccountsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAllForUser(userId: string) {
    const accounts = await this.prisma.account.findMany({
      where: { ownerId: userId },
      orderBy: [{ isPrimary: 'desc' }, { openedAt: 'asc' }],
    });
    const netWorth = accounts.reduce((sum, a) => sum + Number(a.balance), 0);
    return { accounts, summary: { totalAccounts: accounts.length, netWorth } };
  }

  async findOne(userId: string, id: string) {
    const account = await this.prisma.account.findUnique({ where: { id } });
    if (!account) throw new NotFoundException('Account not found');
    if (account.ownerId !== userId) throw new ForbiddenException('Not your account');
    return account;
  }

  async getBalance(userId: string, id: string) {
    const account = await this.findOne(userId, id);
    return {
      accountId: account.id,
      accountNumber: account.accountNumber,
      balance: account.balance,
      availableBalance: account.availableBalance,
      currency: account.currency,
    };
  }
}
