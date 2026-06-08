import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { KycDocType } from '@prisma/client';
import { IsEnum, IsIn, IsOptional, IsString } from 'class-validator';
import { PaginationDto } from '../../../common/dto/pagination.dto';

export class SubmitDocDto {
  @ApiProperty({ enum: KycDocType, example: 'AADHAAR' })
  @IsEnum(KycDocType)
  docType!: KycDocType;

  @ApiPropertyOptional({ example: 'XXXX-XXXX-1234' })
  @IsOptional()
  @IsString()
  docNumber?: string;

  @ApiPropertyOptional({ description: 'Mock document path / base64 reference' })
  @IsOptional()
  @IsString()
  documentUrl?: string;
}

export class ReviewKycDto {
  @ApiProperty({ enum: ['APPROVE', 'REJECT'] })
  @IsIn(['APPROVE', 'REJECT'])
  decision!: 'APPROVE' | 'REJECT';

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  reason?: string;
}

export class KycQueueDto extends PaginationDto {}
