'use client';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from './api';
import type { KycDecision, TriageAction } from './types';

export function useOverview() {
  return useQuery({ queryKey: ['overview'], queryFn: () => api.overview() });
}

export function useUsers(search: string, page = 1) {
  return useQuery({ queryKey: ['users', search, page], queryFn: () => api.users(search, page) });
}

export function useFraud(status?: string) {
  return useQuery({ queryKey: ['fraud', status ?? 'all'], queryFn: () => api.fraud(status) });
}

export function useFraudTriage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, action }: { id: string; action: TriageAction }) => api.fraudTriage(id, action),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['fraud'] }),
  });
}

export function useKyc() {
  return useQuery({ queryKey: ['kyc'], queryFn: () => api.kyc() });
}

export function useKycReview() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, decision, reason }: { id: string; decision: KycDecision; reason?: string }) =>
      api.kycReview(id, decision, reason),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['kyc'] }),
  });
}
