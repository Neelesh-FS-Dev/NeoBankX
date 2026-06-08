import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiProperty, ApiTags } from '@nestjs/swagger';
import { IsInt, Min } from 'class-validator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { RewardsService } from './rewards.service';

class RedeemDto {
  @ApiProperty({ example: 500 })
  @IsInt()
  @Min(1)
  points!: number;
}

@ApiTags('rewards')
@ApiBearerAuth()
@Controller('rewards')
export class RewardsController {
  constructor(private readonly rewards: RewardsService) {}

  @Get()
  @ApiOperation({ summary: 'Reward balance, tier and progress' })
  summary(@CurrentUser('id') userId: string) {
    return this.rewards.summary(userId);
  }

  @Get('transactions')
  @ApiOperation({ summary: 'Reward ledger' })
  transactions(@CurrentUser('id') userId: string, @Query() pg: PaginationDto) {
    return this.rewards.transactions(userId, pg);
  }

  @Post('redeem')
  @ApiOperation({ summary: 'Redeem reward points' })
  redeem(@CurrentUser('id') userId: string, @Body() dto: RedeemDto) {
    return this.rewards.redeem(userId, dto.points);
  }
}
