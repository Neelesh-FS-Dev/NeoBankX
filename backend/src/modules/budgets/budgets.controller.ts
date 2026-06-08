import { Body, Controller, Get, Put, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { BudgetsService } from './budgets.service';
import { BudgetQueryDto, UpsertBudgetDto } from './dto/budget.dto';

const currentMonth = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
};

@ApiTags('budgets')
@ApiBearerAuth()
@Controller('budgets')
export class BudgetsController {
  constructor(private readonly budgets: BudgetsService) {}

  @Get()
  @ApiOperation({ summary: 'Budgets for a month with computed spend' })
  list(@CurrentUser('id') userId: string, @Query() query: BudgetQueryDto) {
    return this.budgets.getByMonth(userId, query.month ?? currentMonth());
  }

  @Get('insights')
  @ApiOperation({ summary: 'Budget insights for a month' })
  insights(@CurrentUser('id') userId: string, @Query() query: BudgetQueryDto) {
    return this.budgets.insights(userId, query.month ?? currentMonth());
  }

  @Put()
  @ApiOperation({ summary: 'Create or update a category budget' })
  upsert(@CurrentUser('id') userId: string, @Body() dto: UpsertBudgetDto) {
    return this.budgets.upsert(userId, dto);
  }
}
