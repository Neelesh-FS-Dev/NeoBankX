import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { FraudStatus, RiskLevel } from '@prisma/client';
import { IsEnum, IsIn, IsOptional } from 'class-validator';
import { PaginationDto } from '../../../common/dto/pagination.dto';

export class FraudQueueDto extends PaginationDto {
  @ApiPropertyOptional({ enum: FraudStatus })
  @IsOptional()
  @IsEnum(FraudStatus)
  status?: FraudStatus;

  @ApiPropertyOptional({ enum: RiskLevel })
  @IsOptional()
  @IsEnum(RiskLevel)
  riskLevel?: RiskLevel;
}

export class TriageDto {
  @ApiProperty({ enum: ['CONFIRM', 'FALSE_POSITIVE', 'RESOLVE'] })
  @IsIn(['CONFIRM', 'FALSE_POSITIVE', 'RESOLVE'])
  action!: 'CONFIRM' | 'FALSE_POSITIVE' | 'RESOLVE';
}
