import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateBeneficiaryDto } from './dto/create-beneficiary.dto';

@Injectable()
export class BeneficiariesService {
  constructor(private readonly prisma: PrismaService) {}

  list(userId: string) {
    return this.prisma.beneficiary.findMany({
      where: { userId },
      orderBy: [{ isFavorite: 'desc' }, { createdAt: 'desc' }],
    });
  }

  async create(userId: string, dto: CreateBeneficiaryDto) {
    if (dto.type === 'UPI' && !dto.upiId) {
      throw new BadRequestException('upiId is required for UPI beneficiaries');
    }
    if (dto.type === 'BANK_ACCOUNT' && (!dto.accountNumber || !dto.ifsc)) {
      throw new BadRequestException('accountNumber and ifsc are required for bank beneficiaries');
    }
    return this.prisma.beneficiary.create({
      data: {
        userId,
        name: dto.name,
        type: dto.type,
        upiId: dto.upiId,
        accountNumber: dto.accountNumber,
        ifsc: dto.ifsc,
        bankName: dto.bankName,
        nickname: dto.nickname,
        isFavorite: dto.isFavorite ?? false,
      },
    });
  }

  private async owned(userId: string, id: string) {
    const ben = await this.prisma.beneficiary.findUnique({ where: { id } });
    if (!ben) throw new NotFoundException('Beneficiary not found');
    if (ben.userId !== userId) throw new ForbiddenException('Not your beneficiary');
    return ben;
  }

  async toggleFavorite(userId: string, id: string) {
    const ben = await this.owned(userId, id);
    return this.prisma.beneficiary.update({
      where: { id },
      data: { isFavorite: !ben.isFavorite },
    });
  }

  /** Simulated penny-drop verification. */
  async verify(userId: string, id: string) {
    await this.owned(userId, id);
    return this.prisma.beneficiary.update({
      where: { id },
      data: { isVerified: true, verifiedAt: new Date() },
    });
  }

  async remove(userId: string, id: string) {
    await this.owned(userId, id);
    await this.prisma.beneficiary.delete({ where: { id } });
    return { message: 'Beneficiary removed' };
  }
}
