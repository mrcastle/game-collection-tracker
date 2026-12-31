import { itemSummarySchema } from '@gct/contracts/items';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { z } from 'zod';

import { apiRequest } from '@/lib/api-client';
import { gameKey } from '@/lib/react-query';

export const searchItems = (game: string, query: string) =>
  apiRequest(
    'GET',
    `/games/${game}/search?${new URLSearchParams({ q: query })}`,
    z.array(itemSummarySchema),
  );

export function useSearchItems(game: string, query: string) {
  const trimmed = query.trim();
  return useQuery({
    queryKey: [...gameKey(game), 'search', trimmed],
    queryFn: () => searchItems(game, trimmed),
    enabled: trimmed.length > 0,
    placeholderData: keepPreviousData,
  });
}
