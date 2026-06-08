import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { TransactionChannel } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { FraudService } from '../fraud/fraud.service';
import { NotificationsService } from '../notifications/notifications.service';
import { RequestMoneyDto, SplitBillDto, TransferDto, UpiQrDto } from './dto/payment.dto';

interface Counterparty {
  name: string;
  upiId?: string;
  account?: string;
  channel: TransactionChannel;
}

const ref = () => `NEOX${Math.floor(Math.random() * 1e12).toString().padStart(12, '0')}`;
const round2 = (n: number) => Math.round(n * 100) / 100;

@Injectable()
export class PaymentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly fraud: FraudService,
    private readonly notifications: NotificationsService,
  ) {}

  // ── public flows ────────────────────────────────────────────────────────────
  async transfer(userId: string, dto: TransferDto) {
    const cp = await this.resolveCounterparty(userId, dto);
    return this.debit(userId, dto.fromAccountId, dto.amount, {
      channel: cp.channel,
      description: `Transfer to ${cp.name}`,
      counterpartyName: cp.name,
      counterpartyUpiId: cp.upiId,
      counterpartyAccount: cp.account,
      note: dto.note,
    });
  }

  async upiPay(userId: string, dto: UpiQrDto) {
    return this.debit(userId, dto.fromAccountId, dto.amount, {
      channel: 'UPI',
      description: `Paid to ${dto.payeeName ?? dto.payeeUpiId}`,
      counterpartyName: dto.payeeName ?? dto.payeeUpiId,
      counterpartyUpiId: dto.payeeUpiId,
      note: dto.note,
    });
  }

  async requestMoney(userId: string, dto: RequestMoneyDto) {
    return this.prisma.moneyRequest.create({
      data: {
        requesterId: userId,
        payerUpiId: dto.payerUpiId,
        payerName: dto.payerName,
        amount: dto.amount,
        note: dto.note,
        expiresAt: new Date(Date.now() + 24 * 3600 * 1000),
      },
    });
  }

  async splitBill(userId: string, dto: SplitBillDto) {
    const sum = round2(dto.participants.reduce((s, p) => s + p.share, 0));
    if (sum > round2(dto.totalAmount)) {
      throw new BadRequestException('Participant shares exceed the total amount');
    }
    return this.prisma.splitBill.create({
      data: {
        creatorId: userId,
        title: dto.title,
        totalAmount: dto.totalAmount,
        participants: {
          create: dto.participants.map((p) => ({ name: p.name, upiId: p.upiId, share: p.share })),
        },
      },
      include: { participants: true },
    });
  }

  // ── core debit: balance check → fraud → atomic write → notify ───────────────
  private async debit(
    userId: string,
    fromAccountId: string,
    amount: number,
    meta: {
      channel: TransactionChannel;
      description: string;
      counterpartyName?: string;
      counterpartyUpiId?: string;
      counterpartyAccount?: string;
      note?: string;
    },
  ) {
    const account = await this.prisma.account.findUnique({ where: { id: fromAccountId } });
    if (!account) throw new NotFoundException('Account not found');
    if (account.ownerId !== userId) throw new ForbiddenException('Not your account');
    if (account.status !== 'ACTIVE') throw new BadRequestException(`Account is ${account.status.toLowerCase()}`);

    const available = Number(account.availableBalance);
    if (amount > available) throw new BadRequestException('Insufficient balance');

    // 1) fraud evaluation
    const evaln = await this.fraud.evaluate({ userId, accountId: fromAccountId, amount });
    const status = evaln.hold ? 'PENDING' : 'SUCCESS';
    const newBalance = evaln.hold ? available : round2(available - amount);

    // 2) atomic write
    const txn = await this.prisma.$transaction(async (tx) => {
      const created = await tx.transaction.create({
        data: {
          reference: ref(),
          accountId: fromAccountId,
          type: 'TRANSFER',
          status,
          channel: meta.channel,
          category: 'TRANSFER',
          amount,
          runningBalance: evaln.hold ? null : newBalance,
          description: meta.note ? `${meta.description} — ${meta.note}` : meta.description,
          counterpartyName: meta.counterpartyName,
          counterpartyUpiId: meta.counterpartyUpiId,
          counterpartyAccount: meta.counterpartyAccount,
        },
      });

      if (!evaln.hold) {
        await tx.account.update({
          where: { id: fromAccountId },
          data: { balance: { decrement: amount }, availableBalance: { decrement: amount } },
        });
      }

      await tx.auditLog.create({
        data: { userId, actorRole: 'CUSTOMER', action: 'TRANSFER_INIT', entityType: 'Transaction', entityId: created.id },
      });
      return created;
    });

    // 3) fraud alert (outside the money txn — observability, not correctness)
    const alert = await this.fraud.createAlert(userId, txn.id, evaln);

    // 4) notify
    if (evaln.hold) {
      await this.notifications.create(userId, {
        type: 'SECURITY',
        title: 'Transaction held for review',
        body: `Your ₹${amount.toLocaleString('en-IN')} payment to ${meta.counterpartyName ?? 'payee'} is under review (risk ${evaln.level}).`,
        data: { transactionId: txn.id, alertId: alert?.id },
      });
    } else {
      await this.notifications.create(userId, {
        type: 'TRANSACTION',
        title: 'Payment successful',
        body: `₹${amount.toLocaleString('en-IN')} sent to ${meta.counterpartyName ?? 'payee'}.`,
        data: { transactionId: txn.id },
      });
    }

    return {
      transaction: txn,
      newBalance: evaln.hold ? available : newBalance,
      fraud: { score: evaln.score, level: evaln.level, held: evaln.hold, rules: evaln.matched },
    };
  }

  // ── helpers ──────────────────────────────────────────────────────────────────
  private async resolveCounterparty(userId: string, dto: TransferDto): Promise<Counterparty> {
    if (dto.beneficiaryId) {
      const ben = await this.prisma.beneficiary.findUnique({ where: { id: dto.beneficiaryId } });
      if (!ben || ben.userId !== userId) throw new NotFoundException('Beneficiary not found');
      return ben.type === 'UPI'
        ? { name: ben.name, upiId: ben.upiId ?? undefined, channel: 'UPI' }
        : { name: ben.name, account: ben.accountNumber ?? undefined, channel: 'IMPS' };
    }
    if (dto.upiId) return { name: dto.payeeName ?? dto.upiId, upiId: dto.upiId, channel: 'UPI' };
    if (dto.accountNumber && dto.ifsc) {
      return { name: dto.payeeName ?? 'Bank transfer', account: dto.accountNumber, channel: 'IMPS' };
    }
    throw new BadRequestException('Provide a beneficiaryId, a upiId, or accountNumber + ifsc');
  }
}
