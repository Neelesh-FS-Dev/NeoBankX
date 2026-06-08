import { useQuery } from '@tanstack/react-query';
import { accountsApi, transactionsApi } from '../../api/endpoints';

export function useAccounts() {
  return useQuery({ queryKey: ['accounts'], queryFn: accountsApi.list });
}

export function useRecentTransactions() {
  return useQuery({
    queryKey: ['transactions', 'recent'],
    queryFn: () => transactionsApi.list({ limit: 8 }),
  });
}

export function useCategorySummary() {
  return useQuery({
    queryKey: ['transactions', 'summary'],
    queryFn: () => transactionsApi.categorySummary(),
  });
}
