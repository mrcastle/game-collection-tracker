import { GameList } from '@/features/games/components/game-list';

import styles from './games.module.css';

export function GamesRoute() {
  return (
    <main className={styles.page}>
      <h1>Collection Tracker</h1>
      <p className={styles.lead}>Pick a game to track.</p>
      <GameList />
    </main>
  );
}
