import { Body, Controller, Get, Param, Patch, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { CardsService } from './cards.service';
import { UpdateControlsDto } from './dto/card.dto';

@ApiTags('cards')
@ApiBearerAuth()
@Controller('cards')
export class CardsController {
  constructor(private readonly cards: CardsService) {}

  @Get()
  @ApiOperation({ summary: "List the user's cards" })
  list(@CurrentUser('id') userId: string) {
    return this.cards.list(userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a card' })
  detail(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.cards.detail(userId, id);
  }

  @Get(':id/transactions')
  @ApiOperation({ summary: 'List a card’s transactions' })
  transactions(@CurrentUser('id') userId: string, @Param('id') id: string, @Query() pg: PaginationDto) {
    return this.cards.transactions(userId, id, pg);
  }

  @Patch(':id/freeze')
  @ApiOperation({ summary: 'Freeze a card' })
  freeze(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.cards.setFrozen(userId, id, true);
  }

  @Patch(':id/unfreeze')
  @ApiOperation({ summary: 'Unfreeze a card' })
  unfreeze(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.cards.setFrozen(userId, id, false);
  }

  @Patch(':id/controls')
  @ApiOperation({ summary: 'Update card controls (online/international/atm/limits)' })
  controls(@CurrentUser('id') userId: string, @Param('id') id: string, @Body() dto: UpdateControlsDto) {
    return this.cards.updateControls(userId, id, dto);
  }
}
