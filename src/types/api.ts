/**
 * Shared API contract types — kept in sync with the backend envelopes
 * (see backend/src/common/interceptors + docs/05-api-design.md).
 */

export interface ApiSuccess<T> {
  success: true;
  data: T;
}

export interface ApiError {
  success: false;
  statusCode: number;
  path: string;
  timestamp: string;
  error: string[];
}

export interface Paginated<T> {
  items: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNext: boolean;
  };
}

// ─── Domain enums (mirror Prisma) ───────────────────────────────────────────
export type UserRole = 'CUSTOMER' | 'SUPPORT_AGENT' | 'OPERATIONS' | 'FRAUD_ANALYST' | 'ADMIN';
export type AccountType = 'SAVINGS' | 'CURRENT' | 'SALARY' | 'JOINT';
export type TransactionType = 'CREDIT' | 'DEBIT' | 'TRANSFER' | 'REFUND' | 'REVERSAL';
export type TransactionStatus = 'PENDING' | 'SUCCESS' | 'FAILED' | 'REVERSED';
export type TransactionChannel =
  | 'UPI' | 'NEFT' | 'IMPS' | 'RTGS' | 'CARD' | 'ATM' | 'CASH' | 'INTERNAL' | 'AUTO_DEBIT' | 'INTEREST';
export type TransactionCategory =
  | 'INCOME' | 'FOOD' | 'SHOPPING' | 'TRAVEL' | 'UTILITIES' | 'ENTERTAINMENT'
  | 'INVESTMENTS' | 'HEALTHCARE' | 'EDUCATION' | 'RENT' | 'EMI' | 'TRANSFER' | 'CASH' | 'OTHERS';
export type CardType = 'DEBIT' | 'CREDIT' | 'VIRTUAL';
export type MembershipTier = 'SILVER' | 'GOLD' | 'PLATINUM';

// ─── Core DTOs (subset used by the mobile app) ──────────────────────────────
export interface AuthUser {
  id: string;
  email: string;
  phone: string;
  role: UserRole;
  firstName: string;
  lastName: string;
  status: string;
  profileCompletion: number;
  avatarUrl?: string | null;
}

export interface AuthResponse {
  user: AuthUser;
  accessToken: string;
  refreshToken: string;
}

export interface Account {
  id: string;
  accountNumber: string;
  type: AccountType;
  balance: string;
  availableBalance: string;
  currency: string;
  isPrimary: boolean;
  nickname?: string | null;
}

export interface Transaction {
  id: string;
  reference: string;
  accountId: string;
  type: TransactionType;
  status: TransactionStatus;
  channel: TransactionChannel;
  category: TransactionCategory;
  amount: string;
  runningBalance?: string | null;
  description: string;
  merchantName?: string | null;
  counterpartyName?: string | null;
  createdAt: string;
}

export interface CategorySummary {
  totalSpend: number;
  categories: Array<{
    category: TransactionCategory;
    total: number;
    count: number;
    percentage: number;
  }>;
}
