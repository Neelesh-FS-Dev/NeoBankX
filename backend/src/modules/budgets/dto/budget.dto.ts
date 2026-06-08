import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { TransactionCategory } from '@prisma/client';
import { IsEnum, IsNumber, IsOptional, Matches, Min } from 'class-validator';

export class UpsertBudgetDto {
  @ApiProperty({ enum: TransactionCategory, example: 'FOOD' })
  @IsEnum(TransactionCategory)
  category!: TransactionCategory;

  @ApiProperty({ example: '2026-06' })
  @Matches(/^\d{4}-\d{2}$/, { message: 'month must be in YYYY-MM format' })
  month!: string;

  @ApiProperty({ example: 8000 })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  limitAmount!: number;
}

export class BudgetQueryDto {
  @ApiPropertyOptional({ example: '2026-06' })
  @IsOptional()
  @Matches(/^\d{4}-\d{2}$/, { message: 'month must be in YYYY-MM format' })
  month?: string;
}
