import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { AddMessageDto, CreateTicketDto } from './dto/support.dto';

@Injectable()
export class SupportService {
  constructor(private readonly prisma: PrismaService) {}

  list(userId: string) {
    return this.prisma.supportTicket.findMany({
      where: { userId },
      orderBy: { updatedAt: 'desc' },
      include: { _count: { select: { messages: true } } },
    });
  }

  async create(userId: string, dto: CreateTicketDto) {
    const ticketNo = `TKT${String(Date.now()).slice(-7)}`;
    return this.prisma.supportTicket.create({
      data: {
        ticketNo,
        userId,
        category: dto.category,
        subject: dto.subject,
        priority: dto.priority ?? 'MEDIUM',
        status: 'OPEN',
        messages: { create: { senderType: 'CUSTOMER', senderId: userId, body: dto.message } },
      },
      include: { messages: true },
    });
  }

  private async owned(userId: string, id: string) {
    const ticket = await this.prisma.supportTicket.findUnique({ where: { id } });
    if (!ticket) throw new NotFoundException('Ticket not found');
    if (ticket.userId !== userId) throw new ForbiddenException('Not your ticket');
    return ticket;
  }

  async detail(userId: string, id: string) {
    await this.owned(userId, id);
    return this.prisma.supportTicket.findUnique({
      where: { id },
      include: { messages: { orderBy: { createdAt: 'asc' } } },
    });
  }

  async addMessage(userId: string, id: string, dto: AddMessageDto) {
    const ticket = await this.owned(userId, id);
    if (ticket.status === 'CLOSED') throw new BadRequestException('Ticket is closed');
    await this.prisma.supportMessage.create({
      data: { ticketId: id, senderType: 'CUSTOMER', senderId: userId, body: dto.body },
    });
    return this.prisma.supportTicket.update({
      where: { id },
      data: { status: ticket.status === 'RESOLVED' ? 'OPEN' : ticket.status },
      include: { messages: { orderBy: { createdAt: 'asc' } } },
    });
  }
}
