import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { BeneficiariesService } from './beneficiaries.service';
import { CreateBeneficiaryDto } from './dto/create-beneficiary.dto';

@ApiTags('beneficiaries')
@ApiBearerAuth()
@Controller('beneficiaries')
export class BeneficiariesController {
  constructor(private readonly beneficiaries: BeneficiariesService) {}

  @Get()
  @ApiOperation({ summary: 'List saved beneficiaries (favorites first)' })
  list(@CurrentUser('id') userId: string) {
    return this.beneficiaries.list(userId);
  }

  @Post()
  @ApiOperation({ summary: 'Add a beneficiary' })
  create(@CurrentUser('id') userId: string, @Body() dto: CreateBeneficiaryDto) {
    return this.beneficiaries.create(userId, dto);
  }

  @Patch(':id/favorite')
  @ApiOperation({ summary: 'Toggle favorite' })
  favorite(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.beneficiaries.toggleFavorite(userId, id);
  }

  @Post(':id/verify')
  @ApiOperation({ summary: 'Verify a beneficiary (simulated penny-drop)' })
  verify(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.beneficiaries.verify(userId, id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Remove a beneficiary' })
  remove(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.beneficiaries.remove(userId, id);
  }
}
