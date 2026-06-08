import { useInfiniteQuery } from '@tanstack/react-query';
import { transactionsApi } from '../../api/endpoints';

export function useInfiniteTransactions(category?: string) {
  return useInfiniteQuery({
    queryKey: ['transactions', 'list', category ?? 'all'],
    queryFn: ({ pageParam }) => transactionsApi.list({ page: pageParam, limit: 20, category }),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.meta.hasNext ? last.meta.page + 1 : undefined),
  });
}
