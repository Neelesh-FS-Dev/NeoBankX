/** Domain DTOs for cards, investments, loans (money fields arrive as strings). */
import type { TransactionCategory } from './api';

export type CardType = 'DEBIT' | 'CREDIT' | 'VIRTUAL';
export type CardNetwork = 'VISA' | 'MASTERCARD' | 'RUPAY';
export type CardStatus = 'ACTIVE' | 'FROZEN' | 'BLOCKED' | 'EXPIRED';

export interface Card {
  id: string;
  type: CardType;
  network: CardNetwork;
  status: CardStatus;
  maskedNumber: string;
  last4: string;
  cardHolder: string;
  expiryMonth: number;
  expiryYear: number;
  isFrozen: boolean;
  onlineEnabled: boolean;
  internationalEnabled: boolean;
  atmEnabled: boolean;
  contactlessEnabled: boolean;
  dailyLimit: string;
  perTxnLimit: string;
  creditLimit: string | null;
  availableCredit: string | null;
  outstanding: string | null;
}

export type InvestmentType = 'MUTUAL_FUND' | 'SIP' | 'STOCK' | 'FIXED_DEPOSIT';

export interface Investment {
  id: string;
  type: InvestmentType;
  name: string;
  symbol: string | null;
  status: string;
  investedAmount: string;
  currentValue: string;
  returnsAbs: string;
  returnsPct: number;
  units: string | null;
  nav: string | null;
  sipAmount: string | null;
}

export interface Portfolio {
  summary: { invested: number; current: number; returnsAbs: number; returnsPct: number; holdingsCount: number };
  allocation: Array<{ type: InvestmentType; value: number; percentage: number }>;
  investments: Investment[];
}

export type LoanType = 'PERSONAL' | 'HOME' | 'VEHICLE' | 'EDUCATION';
export type EmiStatus = 'UPCOMING' | 'DUE' | 'PAID' | 'OVERDUE';

export interface Loan {
  id: string;
  loanNumber: string;
  type: LoanType;
  status: string;
  principal: string;
  interestRate: number;
  tenureMonths: number;
  emiAmount: string;
  outstanding: string;
  totalPaid: string;
  disbursedAt: string;
  nextDueDate: string | null;
}

export interface LoansResponse {
  loans: Loan[];
  summary: { activeLoans: number; totalOutstanding: number; monthlyEmi: number };
}

export interface LoanPayment {
  id: string;
  installmentNo: number;
  dueDate: string;
  amount: string;
  principalPart: string;
  interestPart: string;
  balanceAfter: string;
  status: EmiStatus;
  paidAt: string | null;
}

export interface BudgetRow {
  id: string;
  category: TransactionCategory;
  limitAmount: number;
  spentAmount: number;
  remaining: number;
  usedPct: number;
  overBudget: boolean;
}

export interface AiInsight {
  id: string;
  severity: 'info' | 'positive' | 'warning';
  title: string;
  body: string;
}
