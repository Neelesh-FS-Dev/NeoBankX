import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { loansApi } from '../../api/endpoints';

export function useLoans() {
  return useQuery({ queryKey: ['loans'], queryFn: loansApi.list });
}

export function useLoanSchedule(id: string) {
  return useQuery({ queryKey: ['loans', id, 'schedule'], queryFn: () => loansApi.schedule(id), enabled: !!id });
}

export function usePayEmi() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => loansApi.payEmi(id),
    onSuccess: (_d, id) => {
      qc.invalidateQueries({ queryKey: ['loans'] });
      qc.invalidateQueries({ queryKey: ['loans', id, 'schedule'] });
    },
  });
}
