import { locationSummarySchema } from '@gct/contracts/locations';
import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';

import { apiRequest } from '@/lib/api-client';
import { gameKey } from '@/lib/react-query';

export const getLocations = (game: string) =>
  apiRequest('GET', `/games/${game}/locations`, z.array(locationSummarySchema));

export function useLocations(game: string) {
  return useQuery({ queryKey: [...gameKey(game), 'locations'], queryFn: () => getLocations(game) });
}
