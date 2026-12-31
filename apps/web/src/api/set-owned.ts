import { ownedStateSchema } from '@gct/contracts/collection';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { apiRequest } from '@/lib/api-client';
import { gameKey } from '@/lib/react-query';

export const setOwned = (game: string, itemId: number, owned: boolean) =>
  apiRequest(
    owned ? 'PUT' : 'DELETE',
    `/games/${game}/collection/items/${itemId}`,
    ownedStateSchema,
  );

export function useSetOwned(game: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ itemId, owned }: { itemId: number; owned: boolean }) =>
      setOwned(game, itemId, owned),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: gameKey(game) }),
  });
}
