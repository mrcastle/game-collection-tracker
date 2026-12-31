import { locationDetailSchema } from '@gct/contracts/locations';
import { useQuery } from '@tanstack/react-query';

import { apiRequest } from '@/lib/api-client';
import { gameKey } from '@/lib/react-query';

export const getLocation = (game: string, locationId: number) =>
  apiRequest('GET', `/games/${game}/locations/${locationId}`, locationDetailSchema);

export function useLocation(game: string, locationId: number | null) {
  return useQuery({
    queryKey: [...gameKey(game), 'location', locationId],
    queryFn: () => getLocation(game, locationId ?? 0),
    enabled: locationId !== null,
  });
}
