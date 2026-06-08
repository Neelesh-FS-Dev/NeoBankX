import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { SupportService } from './support.service';
import { AddMessageDto, CreateTicketDto } from './dto/support.dto';

@ApiTags('support')
@ApiBearerAuth()
@Controller('support/tickets')
export class SupportController {
  constructor(private readonly support: SupportService) {}

  @Get()
  @ApiOperation({ summary: "List the user's support tickets" })
  list(@CurrentUser('id') userId: string) {
    return this.support.list(userId);
  }

  @Post()
  @ApiOperation({ summary: 'Create a support ticket' })
  create(@CurrentUser('id') userId: string, @Body() dto: CreateTicketDto) {
    return this.support.create(userId, dto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Ticket detail + message thread' })
  detail(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.support.detail(userId, id);
  }

  @Post(':id/messages')
  @ApiOperation({ summary: 'Reply to a ticket' })
  reply(@CurrentUser('id') userId: string, @Param('id') id: string, @Body() dto: AddMessageDto) {
    return this.support.addMessage(userId, id, dto);
  }
}
