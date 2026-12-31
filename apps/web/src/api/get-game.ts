import { gameDetailSchema } from '@gct/contracts/games';
import { useQuery } from '@tanstack/react-query';

import { apiRequest } from '@/lib/api-client';
import { gameKey } from '@/lib/react-query';

export const getGame = (game: string) => apiRequest('GET', `/games/${game}`, gameDetailSchema);

export function useGame(game: string) {
  return useQuery({ queryKey: [...gameKey(game), 'detail'], queryFn: () => getGame(game) });
}
