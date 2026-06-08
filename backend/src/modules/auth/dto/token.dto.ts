import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class RefreshDto {
  @ApiProperty()
  @IsString()
  refreshToken!: string;
}

export class ChangePasswordDto {
  @ApiProperty({ example: 'Password@123' })
  @IsString()
  currentPassword!: string;

  @ApiProperty({ example: 'NewPassword@456' })
  @IsString()
  newPassword!: string;
}

export class ForgotPasswordDto {
  @ApiProperty({ example: 'rahul.sharma@example.com' })
  @IsString()
  email!: string;
}
