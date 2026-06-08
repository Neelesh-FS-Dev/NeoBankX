import { Injectable, NotFoundException } from '@nestjs/common';
import { KycDocType, Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { paginate, PaginationDto } from '../../common/dto/pagination.dto';
import { ReviewKycDto, SubmitDocDto } from './dto/kyc.dto';

const REQUIRED: KycDocType[] = ['AADHAAR', 'PAN', 'SELFIE'];

@Injectable()
export class KycService {
  constructor(private readonly prisma: PrismaService) {}

  async status(userId: string) {
    const records = await this.prisma.kycRecord.findMany({ where: { userId } });
    const byType = new Map(records.map((r) => [r.docType, r.status]));
    const approved = REQUIRED.filter((d) => byType.get(d) === 'APPROVED').length;
    const overall =
      approved === REQUIRED.length
        ? 'APPROVED'
        : records.some((r) => r.status === 'REJECTED')
          ? 'ACTION_REQUIRED'
          : records.length
            ? 'IN_PROGRESS'
            : 'NOT_STARTED';
    return { overall, approvedDocs: approved, requiredDocs: REQUIRED.length, records };
  }

  async submitDoc(userId: string, dto: SubmitDocDto) {
    return this.prisma.kycRecord.upsert({
      where: { userId_docType: { userId, docType: dto.docType } },
      create: {
        userId,
        docType: dto.docType,
        docNumber: dto.docNumber,
        documentUrl: dto.documentUrl ?? `/mock/kyc/${userId}-${dto.docType.toLowerCase()}.jpg`,
        status: 'UNDER_REVIEW',
        submittedAt: new Date(),
      },
      update: {
        docNumber: dto.docNumber,
        documentUrl: dto.documentUrl,
        status: 'UNDER_REVIEW',
        rejectionReason: null,
        submittedAt: new Date(),
      },
    });
  }

  /** Simulated liveness check — produces a score and updates the selfie record. */
  async liveness(userId: string) {
    const score = Math.round((0.6 + Math.random() * 0.39) * 100) / 100;
    const passed = score >= 0.7;
    await this.prisma.kycRecord.upsert({
      where: { userId_docType: { userId, docType: 'SELFIE' } },
      create: { userId, docType: 'SELFIE', livenessScore: score, status: passed ? 'UNDER_REVIEW' : 'REJECTED' },
      update: { livenessScore: score, status: passed ? 'UNDER_REVIEW' : 'REJECTED' },
    });
    return { score, passed };
  }

  // ── Admin ───────────────────────────────────────────────────────────────────
  async queue(pg: PaginationDto) {
    const where: Prisma.KycRecordWhereInput = { status: { in: ['PENDING', 'UNDER_REVIEW'] } };
    const [items, total] = await this.prisma.$transaction([
      this.prisma.kycRecord.findMany({
        where,
        orderBy: { submittedAt: 'asc' },
        skip: pg.skip,
        take: pg.limit,
        include: { user: { select: { id: true, firstName: true, lastName: true, email: true } } },
      }),
      this.prisma.kycRecord.count({ where }),
    ]);
    return paginate(items, total, pg.page, pg.limit);
  }

  async review(reviewerId: string, id: string, dto: ReviewKycDto) {
    const record = await this.prisma.kycRecord.findUnique({ where: { id } });
    if (!record) throw new NotFoundException('KYC record not found');

    const status = dto.decision === 'APPROVE' ? 'APPROVED' : 'REJECTED';

    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.kycRecord.update({
        where: { id },
        data: { status, reviewedById: reviewerId, reviewedAt: new Date(), rejectionReason: dto.decision === 'REJECT' ? dto.reason ?? 'Document unclear' : null },
      });

      // recompute the customer's profile completion + activation
      const records = await tx.kycRecord.findMany({ where: { userId: record.userId } });
      const approved = REQUIRED.filter((d) => records.find((r) => r.docType === d)?.status === 'APPROVED').length;
      const completion = 40 + Math.round((approved / REQUIRED.length) * 50);
      await tx.user.update({
        where: { id: record.userId },
        data: { profileCompletion: completion, ...(approved === REQUIRED.length ? { status: 'ACTIVE' } : {}) },
      });
      await tx.auditLog.create({
        data: { userId: reviewerId, actorRole: 'OPERATIONS', action: `KYC_${status}`, entityType: 'KycRecord', entityId: id },
      });
      return updated;
    });
  }
}
