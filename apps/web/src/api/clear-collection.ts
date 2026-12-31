import { useMutation, useQueryClient } from '@tanstack/react-query';

import { apiSend } from '@/lib/api-client';
import { gameKey } from '@/lib/react-query';

export const clearCollection = (game: string) => apiSend('DELETE', `/games/${game}/collection`);

export function useClearCollection(game: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => clearCollection(game),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: gameKey(game) }),
  });
}
