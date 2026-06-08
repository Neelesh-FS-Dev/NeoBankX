import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { Roles } from '../../common/decorators/roles.decorator';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { AdminService } from './admin.service';

@ApiTags('admin')
@ApiBearerAuth()
@Roles(UserRole.SUPPORT_AGENT, UserRole.OPERATIONS, UserRole.FRAUD_ANALYST, UserRole.ADMIN)
@Controller('admin')
export class AdminController {
  constructor(private readonly admin: AdminService) {}

  @Get('analytics/overview')
  @ApiOperation({ summary: 'Platform KPI overview' })
  overview() {
    return this.admin.overview();
  }

  @Get('users')
  @ApiOperation({ summary: 'List customers (search + paginate)' })
  users(@Query() pg: PaginationDto, @Query('search') search?: string) {
    return this.admin.users(search, pg);
  }

  @Get('users/:id')
  @ApiOperation({ summary: 'Customer 360 detail' })
  userDetail(@Param('id') id: string) {
    return this.admin.userDetail(id);
  }
}
