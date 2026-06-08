import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import configuration from './config/configuration';
import { PrismaModule } from './prisma/prisma.module';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { RolesGuard } from './common/guards/roles.guard';
import { AuthModule } from './modules/auth/auth.module';
import { AccountsModule } from './modules/accounts/accounts.module';
import { TransactionsModule } from './modules/transactions/transactions.module';
import { HealthModule } from './modules/health/health.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { BeneficiariesModule } from './modules/beneficiaries/beneficiaries.module';
import { FraudModule } from './modules/fraud/fraud.module';
import { PaymentsModule } from './modules/payments/payments.module';
import { AdminModule } from './modules/admin/admin.module';
import { CardsModule } from './modules/cards/cards.module';
import { LoansModule } from './modules/loans/loans.module';
import { InvestmentsModule } from './modules/investments/investments.module';
import { RewardsModule } from './modules/rewards/rewards.module';
import { BudgetsModule } from './modules/budgets/budgets.module';
import { KycModule } from './modules/kyc/kyc.module';
import { SupportModule } from './modules/support/support.module';
import { AiModule } from './modules/ai/ai.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, load: [configuration] }),
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 120 }]),
    PrismaModule,
    AuthModule,
    AccountsModule,
    TransactionsModule,
    NotificationsModule,
    BeneficiariesModule,
    FraudModule,
    PaymentsModule,
    CardsModule,
    LoansModule,
    InvestmentsModule,
    RewardsModule,
    BudgetsModule,
    KycModule,
    SupportModule,
    AiModule,
    AdminModule,
    HealthModule,
  ],
  providers: [
    // Order matters: authenticate first, then check roles, then rate-limit.
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
    { provide: APP_GUARD, useClass: ThrottlerGuard },
  ],
})
export class AppModule {}
