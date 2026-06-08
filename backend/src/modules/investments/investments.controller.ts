import { Controller, Get, Param } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { InvestmentsService } from './investments.service';

@ApiTags('investments')
@ApiBearerAuth()
@Controller('investments')
export class InvestmentsController {
  constructor(private readonly investments: InvestmentsService) {}

  @Get()
  @ApiOperation({ summary: 'Portfolio summary + asset allocation + holdings' })
  portfolio(@CurrentUser('id') userId: string) {
    return this.investments.portfolio(userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Investment detail with lots/installments' })
  detail(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.investments.detail(userId, id);
  }
}
