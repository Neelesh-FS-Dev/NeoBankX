import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class LoansService {
  constructor(private readonly prisma: PrismaService) {}

  async list(userId: string) {
    const loans = await this.prisma.loan.findMany({ where: { userId }, orderBy: { disbursedAt: 'desc' } });
    const summary = {
      activeLoans: loans.filter((l) => l.status === 'ACTIVE').length,
      totalOutstanding: loans.reduce((s, l) => s + Number(l.outstanding), 0),
      monthlyEmi: loans.filter((l) => l.status === 'ACTIVE').reduce((s, l) => s + Number(l.emiAmount), 0),
    };
    return { loans, summary };
  }

  private async owned(userId: string, id: string) {
    const loan = await this.prisma.loan.findUnique({ where: { id } });
    if (!loan) throw new NotFoundException('Loan not found');
    if (loan.userId !== userId) throw new ForbiddenException('Not your loan');
    return loan;
  }

  async detail(userId: string, id: string) {
    const loan = await this.owned(userId, id);
    const [paid, total] = await this.prisma.$transaction([
      this.prisma.loanPayment.count({ where: { loanId: id, status: 'PAID' } }),
      this.prisma.loanPayment.count({ where: { loanId: id } }),
    ]);
    return { ...loan, progress: { paidInstallments: paid, totalInstallments: total, percent: total ? Math.round((paid / total) * 100) : 0 } };
  }

  async schedule(userId: string, id: string) {
    await this.owned(userId, id);
    return this.prisma.loanPayment.findMany({ where: { loanId: id }, orderBy: { installmentNo: 'asc' } });
  }

  /** Pay the earliest outstanding EMI. */
  async payEmi(userId: string, id: string) {
    const loan = await this.owned(userId, id);
    if (loan.status !== 'ACTIVE') throw new BadRequestException(`Loan is ${loan.status.toLowerCase()}`);

    const next = await this.prisma.loanPayment.findFirst({
      where: { loanId: id, status: { in: ['DUE', 'OVERDUE', 'UPCOMING'] } },
      orderBy: { installmentNo: 'asc' },
    });
    if (!next) throw new BadRequestException('No pending EMI to pay');

    return this.prisma.$transaction(async (tx) => {
      await tx.loanPayment.update({ where: { id: next.id }, data: { status: 'PAID', paidAt: new Date() } });

      const following = await tx.loanPayment.findFirst({
        where: { loanId: id, installmentNo: { gt: next.installmentNo } },
        orderBy: { installmentNo: 'asc' },
      });
      const remaining = await tx.loanPayment.count({ where: { loanId: id, status: { not: 'PAID' } } });

      const updated = await tx.loan.update({
        where: { id },
        data: {
          totalPaid: { increment: next.amount },
          outstanding: Math.max(0, Number(next.balanceAfter)),
          nextDueDate: following?.dueDate ?? null,
          ...(remaining === 0 ? { status: 'CLOSED', closedAt: new Date() } : {}),
        },
      });
      await tx.auditLog.create({
        data: { userId, actorRole: 'CUSTOMER', action: 'LOAN_EMI_PAID', entityType: 'Loan', entityId: id },
      });
      return { loan: updated, paidInstallment: next.installmentNo, amount: next.amount };
    });
  }
}
