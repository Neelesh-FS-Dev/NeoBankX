import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { TicketCategory, TicketPriority } from '@prisma/client';
import { IsEnum, IsOptional, IsString, MinLength } from 'class-validator';

export class CreateTicketDto {
  @ApiProperty({ enum: TicketCategory, example: 'TRANSACTION' })
  @IsEnum(TicketCategory)
  category!: TicketCategory;

  @ApiProperty({ example: 'Transaction failed but amount debited' })
  @IsString()
  @MinLength(4)
  subject!: string;

  @ApiProperty({ example: 'My UPI payment failed but ₹500 was deducted.' })
  @IsString()
  @MinLength(4)
  message!: string;

  @ApiPropertyOptional({ enum: TicketPriority })
  @IsOptional()
  @IsEnum(TicketPriority)
  priority?: TicketPriority;
}

export class AddMessageDto {
  @ApiProperty({ example: 'Any update on this?' })
  @IsString()
  @MinLength(1)
  body!: string;
}
