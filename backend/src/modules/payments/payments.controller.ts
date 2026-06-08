import { Body, Controller, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { PaymentsService } from './payments.service';
import { RequestMoneyDto, SplitBillDto, TransferDto, UpiQrDto } from './dto/payment.dto';

@ApiTags('payments')
@ApiBearerAuth()
@Controller('payments')
export class PaymentsController {
  constructor(private readonly payments: PaymentsService) {}

  @Post('transfer')
  @ApiOperation({ summary: 'Transfer money (beneficiary / UPI id / bank account)' })
  transfer(@CurrentUser('id') userId: string, @Body() dto: TransferDto) {
    return this.payments.transfer(userId, dto);
  }

  @Post('upi/qr')
  @ApiOperation({ summary: 'Pay a UPI id (scan-and-pay)' })
  upiPay(@CurrentUser('id') userId: string, @Body() dto: UpiQrDto) {
    return this.payments.upiPay(userId, dto);
  }

  @Post('upi/request')
  @ApiOperation({ summary: 'Request money from a UPI id' })
  requestMoney(@CurrentUser('id') userId: string, @Body() dto: RequestMoneyDto) {
    return this.payments.requestMoney(userId, dto);
  }

  @Post('split')
  @ApiOperation({ summary: 'Create a split bill' })
  split(@CurrentUser('id') userId: string, @Body() dto: SplitBillDto) {
    return this.payments.splitBill(userId, dto);
  }
}
