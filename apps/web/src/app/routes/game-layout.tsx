import { Link, NavLink, Outlet, useSearchParams } from 'react-router';

import { useClearCollection } from '@/api/clear-collection';
import { useGame } from '@/api/get-game';
import { QueryStatus } from '@/components/query-status';
import { ItemDetail } from '@/features/items/components/item-detail';
import { useGameSlug } from '@/hooks/use-game-slug';

import styles from './game-layout.module.css';

const TABS = [
  { path: '', label: 'Browse by section', end: true },
  { path: 'locations', label: 'By location', end: false },
  { path: 'search', label: 'Search', end: false },
];

export function GameLayout() {
  const gameSlug = useGameSlug();
  const { data: game, isPending, error } = useGame(gameSlug);
  const clearCollection = useClearCollection(gameSlug);
  const [params] = useSearchParams();
  // Keep the open item when switching tabs.
  const item = params.get('item');
  const tabSearch = item ? `?item=${item}` : '';

  if (!game) return <QueryStatus isPending={isPending} error={error} />;

  const reset = () => {
    if (window.confirm(`Clear all owned marks for ${game.name}?`)) clearCollection.mutate();
  };

  return (
    <>
      <header className={styles.header}>
        <Link to="/" className={styles.home}>
          Collection Tracker
        </Link>
        <span className={styles.game}>{game.name}</span>
        <span className={styles.total}>
          {game.ownedCount} of {game.itemCount} owned
        </span>
        <button
          type="button"
          className={styles.button}
          onClick={reset}
          disabled={clearCollection.isPending}
        >
          Reset
        </button>
      </header>
      <nav className={styles.tabs} aria-label="Views">
        {TABS.map((tab) => (
          <NavLink
            key={tab.path}
            to={{ pathname: `/games/${gameSlug}/${tab.path}`, search: tabSearch }}
            end={tab.end}
            className={({ isActive }) => (isActive ? `${styles.tab} ${styles.active}` : styles.tab)}
          >
            {tab.label}
          </NavLink>
        ))}
      </nav>
      <main className={styles.main}>
        <section className={styles.panel}>
          <Outlet />
        </section>
        <aside className={styles.panel}>
          <ItemDetail />
        </aside>
      </main>
      {game.attribution && <footer className={styles.footer}>{game.attribution}</footer>}
    </>
  );
}
