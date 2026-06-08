import { useAuth } from './store';
import type {
  AuthResponse,
  CustomerRow,
  FraudAlert,
  KycDecision,
  KycRecord,
  Overview,
  Paginated,
  TriageAction,
} from './types';

const BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

async function req<T>(path: string, init?: RequestInit): Promise<T> {
  const token = useAuth.getState().token;
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init?.headers ?? {}),
    },
  });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.success) {
    const msg = Array.isArray(json?.error) ? json.error.join(', ') : json?.message ?? `Request failed (${res.status})`;
    throw new Error(msg);
  }
  return json.data as T;
}

export const api = {
  login: (body: { email: string; password: string }) =>
    req<AuthResponse>('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  overview: () => req<Overview>('/admin/analytics/overview'),
  users: (search: string, page = 1) =>
    req<Paginated<CustomerRow>>(
      `/admin/users?page=${page}&limit=20${search ? `&search=${encodeURIComponent(search)}` : ''}`,
    ),
  fraud: (status?: string) =>
    req<Paginated<FraudAlert>>(`/admin/fraud?limit=50${status ? `&status=${status}` : ''}`),
  fraudTriage: (id: string, action: TriageAction) =>
    req<unknown>(`/admin/fraud/${id}`, { method: 'PATCH', body: JSON.stringify({ action }) }),
  kyc: () => req<Paginated<KycRecord>>('/admin/kyc?limit=50'),
  kycReview: (id: string, decision: KycDecision, reason?: string) =>
    req<unknown>(`/admin/kyc/${id}/review`, { method: 'PATCH', body: JSON.stringify({ decision, reason }) }),
};
