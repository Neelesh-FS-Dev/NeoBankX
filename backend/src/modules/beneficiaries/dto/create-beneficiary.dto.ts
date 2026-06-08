import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { BeneficiaryType } from '@prisma/client';
import { IsBoolean, IsEnum, IsOptional, IsString, Matches, MinLength } from 'class-validator';

export class CreateBeneficiaryDto {
  @ApiProperty({ example: 'Priya Sharma' })
  @IsString()
  @MinLength(2)
  name!: string;

  @ApiProperty({ enum: BeneficiaryType, example: 'UPI' })
  @IsEnum(BeneficiaryType)
  type!: BeneficiaryType;

  @ApiPropertyOptional({ example: 'priya@oksbi' })
  @IsOptional()
  @IsString()
  upiId?: string;

  @ApiPropertyOptional({ example: '50100123456789' })
  @IsOptional()
  @IsString()
  accountNumber?: string;

  @ApiPropertyOptional({ example: 'HDFC0001234' })
  @IsOptional()
  @Matches(/^[A-Z]{4}0[A-Z0-9]{6}$/, { message: 'ifsc must be a valid IFSC code' })
  ifsc?: string;

  @ApiPropertyOptional({ example: 'HDFC Bank' })
  @IsOptional()
  @IsString()
  bankName?: string;

  @ApiPropertyOptional({ example: 'Sister' })
  @IsOptional()
  @IsString()
  nickname?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isFavorite?: boolean;
}
