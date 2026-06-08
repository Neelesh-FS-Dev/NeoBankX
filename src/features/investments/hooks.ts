import { useQuery } from '@tanstack/react-query';
import { investmentsApi } from '../../api/endpoints';

export function usePortfolio() {
  return useQuery({ queryKey: ['investments', 'portfolio'], queryFn: investmentsApi.portfolio });
}
