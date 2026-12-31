import { useSetOwned } from '@/api/set-owned';
import { GAME_SLUG } from '@/config/game';

interface OwnedToggleProps {
  itemId: number;
  owned: boolean;
}

export function OwnedToggle({ itemId, owned }: OwnedToggleProps) {
  const setOwned = useSetOwned(GAME_SLUG);
  return (
    <button
      type="button"
      className={owned ? 'owned-toggle owned-toggle--owned' : 'owned-toggle'}
      aria-pressed={owned}
      disabled={setOwned.isPending}
      onClick={() => setOwned.mutate({ itemId, owned: !owned })}
    >
      {owned ? '✓ Owned' : 'Missing'}
    </button>
  );
}
