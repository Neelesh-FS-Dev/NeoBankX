import { Controller, Get, Param, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { LoansService } from './loans.service';

@ApiTags('loans')
@ApiBearerAuth()
@Controller('loans')
export class LoansController {
  constructor(private readonly loans: LoansService) {}

  @Get()
  @ApiOperation({ summary: "List the user's loans + summary" })
  list(@CurrentUser('id') userId: string) {
    return this.loans.list(userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Loan detail + repayment progress' })
  detail(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.loans.detail(userId, id);
  }

  @Get(':id/schedule')
  @ApiOperation({ summary: 'EMI amortization schedule' })
  schedule(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.loans.schedule(userId, id);
  }

  @Post(':id/pay')
  @ApiOperation({ summary: 'Pay the next EMI' })
  pay(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.loans.payEmi(userId, id);
  }
}
