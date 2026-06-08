import { Controller, Get, Param } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { AccountsService } from './accounts.service';

@ApiTags('accounts')
@ApiBearerAuth()
@Controller('accounts')
export class AccountsController {
  constructor(private readonly accounts: AccountsService) {}

  @Get()
  @ApiOperation({ summary: "List the authenticated user's accounts + net worth" })
  list(@CurrentUser('id') userId: string) {
    return this.accounts.findAllForUser(userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a single account' })
  detail(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.accounts.findOne(userId, id);
  }

  @Get(':id/balance')
  @ApiOperation({ summary: 'Get the balance for an account' })
  balance(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.accounts.getBalance(userId, id);
  }
}
