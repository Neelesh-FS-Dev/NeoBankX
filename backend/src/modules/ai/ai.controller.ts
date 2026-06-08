import { Body, Controller, Get, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiProperty, ApiTags } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { AiService } from './ai.service';

class AskDto {
  @ApiProperty({ example: 'Can I afford a ₹40,000 phone?' })
  @IsString()
  @MinLength(2)
  question!: string;
}

@ApiTags('ai-advisor')
@ApiBearerAuth()
@Controller('ai')
export class AiController {
  constructor(private readonly ai: AiService) {}

  @Get('insights')
  @ApiOperation({ summary: 'Proactive, data-grounded financial insights' })
  insights(@CurrentUser('id') userId: string) {
    return this.ai.insights(userId);
  }

  @Post('ask')
  @ApiOperation({ summary: 'Ask a question — answered from your real aggregates' })
  ask(@CurrentUser('id') userId: string, @Body() dto: AskDto) {
    return this.ai.ask(userId, dto.question);
  }
}
