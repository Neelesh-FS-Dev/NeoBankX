import { api } from '../client';
import type {
  Account,
  AuthResponse,
  AuthUser,
  CategorySummary,
  Paginated,
  Transaction,
} from '../../types/api';
import type {
  AiInsight,
  Card,
  Loan,
  LoanPayment,
  LoansResponse,
  Portfolio,
} from '../../types/domain';

export interface AccountsResponse {
  accounts: Account[];
  summary: { totalAccounts: number; netWorth: number };
}

export interface TransferResponse {
  transaction: Transaction;
  newBalance: number;
  fraud: { score: number; level: string; held: boolean; rules: string[] };
}

function qs(params: Record<string, string | number | undefined>): string {
  const entries = Object.entries(params).filter(([, v]) => v !== undefined && v !== '');
  if (!entries.length) return '';
  return '?' + entries.map(([k, v]) => `${k}=${encodeURIComponent(String(v))}`).join('&');
}

export const authApi = {
  login: (body: { email: string; password: string }) => api.post<AuthResponse>('/auth/login', body),
  register: (body: { firstName: string; lastName: string; email: string; phone: string; password: string }) =>
    api.post<AuthResponse>('/auth/register', body),
  me: () => api.get<AuthUser>('/auth/me'),
  logout: (refreshToken: string) => api.post<{ message: string }>('/auth/logout', { refreshToken }),
};

export const accountsApi = {
  list: () => api.get<AccountsResponse>('/accounts'),
};

export const transactionsApi = {
  list: (params: { accountId?: string; category?: string; page?: number; limit?: number } = {}) =>
    api.get<Paginated<Transaction>>(`/transactions${qs(params)}`),
  categorySummary: () => api.get<CategorySummary>('/transactions/summary/by-category'),
};

export const paymentsApi = {
  transfer: (body: { fromAccountId: string; upiId?: string; beneficiaryId?: string; amount: number; note?: string }) =>
    api.post<TransferResponse>('/payments/transfer', body),
};

export const cardsApi = {
  list: () => api.get<Card[]>('/cards'),
  freeze: (id: string) => api.patch<Card>(`/cards/${id}/freeze`),
  unfreeze: (id: string) => api.patch<Card>(`/cards/${id}/unfreeze`),
  setControls: (id: string, body: Record<string, boolean | number>) => api.patch<Card>(`/cards/${id}/controls`, body),
};

export const investmentsApi = {
  portfolio: () => api.get<Portfolio>('/investments'),
};

export const loansApi = {
  list: () => api.get<LoansResponse>('/loans'),
  schedule: (id: string) => api.get<LoanPayment[]>(`/loans/${id}/schedule`),
  payEmi: (id: string) => api.post<{ loan: Loan; paidInstallment: number; amount: string }>(`/loans/${id}/pay`),
};

export const aiApi = {
  insights: () => api.get<{ insights: AiInsight[] }>('/ai/insights'),
  ask: (question: string) => api.post<{ intent: string; answer: string; metrics: unknown }>('/ai/ask', { question }),
};
