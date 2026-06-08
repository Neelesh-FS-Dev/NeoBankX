import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { TransactionsService } from './transactions.service';
import { QueryTransactionsDto } from './dto/query-transactions.dto';

@ApiTags('transactions')
@ApiBearerAuth()
@Controller('transactions')
export class TransactionsController {
  constructor(private readonly transactions: TransactionsService) {}

  @Get()
  @ApiOperation({ summary: 'List transactions (filterable + paginated)' })
  list(@CurrentUser('id') userId: string, @Query() query: QueryTransactionsDto) {
    return this.transactions.list(userId, query);
  }

  @Get('summary/by-category')
  @ApiOperation({ summary: 'Spending grouped by category (for budgeting/analytics)' })
  summary(
    @CurrentUser('id') userId: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.transactions.categorySummary(userId, from, to);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a single transaction' })
  detail(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.transactions.findOne(userId, id);
  }
}
