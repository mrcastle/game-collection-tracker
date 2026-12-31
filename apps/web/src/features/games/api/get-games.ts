import { gameSummarySchema } from '@gct/contracts/games';
import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';

import { apiRequest } from '@/lib/api-client';

export const getGames = () => apiRequest('GET', '/games', z.array(gameSummarySchema));

export function useGames() {
  return useQuery({ queryKey: ['games'], queryFn: getGames });
}
