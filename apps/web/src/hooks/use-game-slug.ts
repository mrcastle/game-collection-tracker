import { useParams } from 'react-router';

/** The game in the current URL. Only components under the `/games/:gameSlug` route may call it. */
export function useGameSlug(): string {
  const { gameSlug } = useParams();
  if (!gameSlug) throw new Error('useGameSlug was called outside a /games/:gameSlug route');
  return gameSlug;
}
