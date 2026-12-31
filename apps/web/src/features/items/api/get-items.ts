import { itemSummarySchema } from '@gct/contracts/items';
import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';

import { apiRequest } from '@/lib/api-client';
import { gameKey } from '@/lib/react-query';

export const getItems = (game: string) =>
  apiRequest('GET', `/games/${game}/items`, z.array(itemSummarySchema));

export function useItems(game: string) {
  return useQuery({ queryKey: [...gameKey(game), 'items'], queryFn: () => getItems(game) });
}
