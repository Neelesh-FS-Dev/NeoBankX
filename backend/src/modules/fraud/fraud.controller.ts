import { Body, Controller, Get, Param, Patch, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { FraudService } from './fraud.service';
import { FraudQueueDto, TriageDto } from './dto/triage.dto';

@ApiTags('fraud (admin)')
@ApiBearerAuth()
@Roles(UserRole.FRAUD_ANALYST, UserRole.ADMIN)
@Controller('admin/fraud')
export class FraudController {
  constructor(private readonly fraud: FraudService) {}

  @Get()
  @ApiOperation({ summary: 'Fraud alert queue (sorted by risk score)' })
  queue(@Query() query: FraudQueueDto) {
    return this.fraud.queue({ status: query.status, riskLevel: query.riskLevel }, query);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Triage an alert (confirm / false-positive / resolve)' })
  triage(@CurrentUser('id') reviewerId: string, @Param('id') id: string, @Body() dto: TriageDto) {
    return this.fraud.triage(reviewerId, id, dto.action);
  }
}
