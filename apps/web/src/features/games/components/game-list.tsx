import { Link } from 'react-router';

import { EmptyState } from '@/components/empty-state';
import { QueryStatus } from '@/components/query-status';

import { useGames } from '../api/get-games';

import styles from './game-list.module.css';

export function GameList() {
  const { data: games, isPending, error } = useGames();

  if (!games) return <QueryStatus isPending={isPending} error={error} />;
  if (games.length === 0) {
    return <EmptyState>No games yet. Import one with npm run data:import.</EmptyState>;
  }

  return (
    <ul className={styles.list}>
      {games.map((game) => (
        <li key={game.slug}>
          <Link to={`/games/${game.slug}`} className={styles.game}>
            {game.name}
          </Link>
        </li>
      ))}
    </ul>
  );
}
