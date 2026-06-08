import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';

export class TransferDto {
  @ApiProperty({ description: 'Source account id (must be owned by the caller)' })
  @IsString()
  fromAccountId!: string;

  @ApiPropertyOptional({ description: 'Pay a saved beneficiary by id' })
  @IsOptional()
  @IsString()
  beneficiaryId?: string;

  @ApiPropertyOptional({ description: 'Or pay a UPI id directly' })
  @IsOptional()
  @IsString()
  upiId?: string;

  @ApiPropertyOptional({ description: 'Or pay a bank account' })
  @IsOptional()
  @IsString()
  accountNumber?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  ifsc?: string;

  @ApiPropertyOptional({ description: 'Display name for ad-hoc payee' })
  @IsOptional()
  @IsString()
  payeeName?: string;

  @ApiProperty({ example: 500, minimum: 1 })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(1)
  amount!: number;

  @ApiPropertyOptional({ example: 'Dinner' })
  @IsOptional()
  @IsString()
  note?: string;
}

export class UpiQrDto {
  @ApiProperty()
  @IsString()
  fromAccountId!: string;

  @ApiProperty({ example: 'merchant@okhdfcbank' })
  @IsString()
  payeeUpiId!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  payeeName?: string;

  @ApiProperty({ example: 250, minimum: 1 })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(1)
  amount!: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  note?: string;
}

export class RequestMoneyDto {
  @ApiProperty({ example: 'friend@okaxis' })
  @IsString()
  payerUpiId!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  payerName?: string;

  @ApiProperty({ example: 1200, minimum: 1 })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(1)
  amount!: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  note?: string;
}

class SplitParticipantDto {
  @ApiProperty()
  @IsString()
  name!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  upiId?: string;

  @ApiProperty({ example: 300 })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  share!: number;
}

export class SplitBillDto {
  @ApiProperty({ example: 'Goa trip' })
  @IsString()
  @MinLength(2)
  title!: string;

  @ApiProperty({ example: 1200 })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(1)
  totalAmount!: number;

  @ApiProperty({ type: [SplitParticipantDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => SplitParticipantDto)
  participants!: SplitParticipantDto[];
}
