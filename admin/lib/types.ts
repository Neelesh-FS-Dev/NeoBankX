export interface AdminUser {
  id: string;
  email: string;
  role: string;
  firstName: string;
  lastName: string;
}

export interface AuthResponse {
  user: AdminUser;
  accessToken: string;
  refreshToken: string;
}

export interface Overview {
  totalDeposits: number;
  totalWithdrawals: number;
  revenue: number;
  loanVolume: number;
  investmentVolume: number;
  activeUsers: number;
  counts: { totalUsers: number; totalAccounts: number; totalTransactions: number; totalCards: number };
  fraudAlerts: { open: number; total: number; byStatus: Record<string, number> };
  kycSuccessRate: number;
}

export interface CustomerRow {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  status: string;
  city: string | null;
  profileCompletion: number;
  createdAt: string;
  _count: { accounts: number; cards: number; loans: number };
}

export interface Paginated<T> {
  items: T[];
  meta: { total: number; page: number; limit: number; totalPages: number; hasNext: boolean };
}

export interface FraudAlert {
  id: string;
  rule: string;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  riskScore: number;
  status: string;
  reason: string;
  createdAt: string;
  user: { id: string; firstName: string; lastName: string; email: string };
  transaction: { id: string; amount: string; description: string; channel: string; createdAt: string } | null;
}

export interface KycRecord {
  id: string;
  docType: string;
  docNumber: string | null;
  status: string;
  livenessScore: number | null;
  submittedAt: string;
  user: { id: string; firstName: string; lastName: string; email: string };
}

export type TriageAction = 'CONFIRM' | 'FALSE_POSITIVE' | 'RESOLVE';
export type KycDecision = 'APPROVE' | 'REJECT';
