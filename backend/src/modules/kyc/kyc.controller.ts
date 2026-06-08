import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { KycService } from './kyc.service';
import { KycQueueDto, ReviewKycDto, SubmitDocDto } from './dto/kyc.dto';

@ApiTags('kyc')
@ApiBearerAuth()
@Controller('kyc')
export class KycController {
  constructor(private readonly kyc: KycService) {}

  @Get('status')
  @ApiOperation({ summary: 'KYC status for the current user' })
  status(@CurrentUser('id') userId: string) {
    return this.kyc.status(userId);
  }

  @Post('documents')
  @ApiOperation({ summary: 'Submit/replace a KYC document (mock upload)' })
  submit(@CurrentUser('id') userId: string, @Body() dto: SubmitDocDto) {
    return this.kyc.submitDoc(userId, dto);
  }

  @Post('liveness')
  @ApiOperation({ summary: 'Run a simulated liveness check' })
  liveness(@CurrentUser('id') userId: string) {
    return this.kyc.liveness(userId);
  }
}

@ApiTags('kyc (admin)')
@ApiBearerAuth()
@Roles(UserRole.OPERATIONS, UserRole.ADMIN)
@Controller('admin/kyc')
export class KycAdminController {
  constructor(private readonly kyc: KycService) {}

  @Get()
  @ApiOperation({ summary: 'KYC review queue' })
  queue(@Query() pg: KycQueueDto) {
    return this.kyc.queue(pg);
  }

  @Patch(':id/review')
  @ApiOperation({ summary: 'Approve / reject a KYC document' })
  review(@CurrentUser('id') reviewerId: string, @Param('id') id: string, @Body() dto: ReviewKycDto) {
    return this.kyc.review(reviewerId, id, dto);
  }
}
