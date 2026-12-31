import { useSetOwned } from '@/api/set-owned';
import { useGameSlug } from '@/hooks/use-game-slug';

import styles from './owned-toggle.module.css';

interface OwnedToggleProps {
  itemId: number;
  owned: boolean;
}

export function OwnedToggle({ itemId, owned }: OwnedToggleProps) {
  const setOwned = useSetOwned(useGameSlug());
  return (
    <button
      type="button"
      className={owned ? `${styles.toggle} ${styles.owned}` : styles.toggle}
      aria-pressed={owned}
      disabled={setOwned.isPending}
      onClick={() => setOwned.mutate({ itemId, owned: !owned })}
    >
      {owned ? '✓ Owned' : 'Missing'}
    </button>
  );
}
