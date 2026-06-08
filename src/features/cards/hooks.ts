import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { cardsApi } from '../../api/endpoints';

export function useCards() {
  return useQuery({ queryKey: ['cards'], queryFn: cardsApi.list });
}

export function useToggleFreeze() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, frozen }: { id: string; frozen: boolean }) =>
      frozen ? cardsApi.unfreeze(id) : cardsApi.freeze(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['cards'] }),
  });
}

export function useSetControls() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, controls }: { id: string; controls: Record<string, boolean | number> }) =>
      cardsApi.setControls(id, controls),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['cards'] }),
  });
}
