import { itemDetailSchema } from '@gct/contracts/items';
import { useQuery } from '@tanstack/react-query';

import { apiRequest } from '@/lib/api-client';
import { gameKey } from '@/lib/react-query';

export const getItem = (game: string, itemId: number) =>
  apiRequest('GET', `/games/${game}/items/${itemId}`, itemDetailSchema);

export function useItem(game: string, itemId: number | null) {
  return useQuery({
    queryKey: [...gameKey(game), 'item', itemId],
    queryFn: () => getItem(game, itemId ?? 0),
    enabled: itemId !== null,
  });
}
