import { itemSummarySchema } from '@gct/contracts/items';
import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';

import { apiRequest } from '@/lib/api-client';
import { gameKey } from '@/lib/react-query';

export const getItems = (game: string, category: string) =>
  apiRequest(
    'GET',
    `/games/${game}/items?${new URLSearchParams({ category })}`,
    z.array(itemSummarySchema),
  );

export function useItems(game: string, category: string | undefined) {
  return useQuery({
    queryKey: [...gameKey(game), 'items', category],
    queryFn: () => getItems(game, category ?? ''),
    enabled: category !== undefined,
  });
}
