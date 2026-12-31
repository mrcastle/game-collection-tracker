import { NavLink, Outlet, useSearchParams } from 'react-router';

import { useClearCollection } from '@/api/clear-collection';
import { useGame } from '@/api/get-game';
import { GAME_SLUG } from '@/config/game';
import { ItemDetail } from '@/features/items/components/item-detail';

const TABS = [
  { to: '/', label: 'Browse by section', end: true },
  { to: '/locations', label: 'By location', end: false },
  { to: '/search', label: 'Search', end: false },
];

export function RootLayout() {
  const { data: game } = useGame(GAME_SLUG);
  const clearCollection = useClearCollection(GAME_SLUG);
  const [params] = useSearchParams();
  // Keep the open item when switching tabs.
  const item = params.get('item');
  const tabSearch = item ? `?item=${item}` : '';

  const reset = () => {
    if (window.confirm('Clear all owned marks for this game?')) clearCollection.mutate();
  };

  return (
    <>
      <header className="app-header">
        <h1>Collection Tracker</h1>
        <span className="muted">{game?.name ?? '…'} · Mods</span>
        {game && (
          <span className="app-header__total">
            {game.ownedCount} of {game.itemCount} owned
          </span>
        )}
        <button
          type="button"
          className="button"
          onClick={reset}
          disabled={clearCollection.isPending}
        >
          Reset
        </button>
      </header>
      <nav className="tabs" aria-label="Views">
        {TABS.map((tab) => (
          <NavLink key={tab.to} to={{ pathname: tab.to, search: tabSearch }} end={tab.end}>
            {tab.label}
          </NavLink>
        ))}
      </nav>
      <main className="app-main">
        <section className="panel">
          <Outlet />
        </section>
        <aside className="panel">
          <ItemDetail />
        </aside>
      </main>
      <footer className="app-footer">
        Unofficial fan tool, not affiliated with or endorsed by Digital Extremes. Warframe content ©
        Digital Extremes. Item data: WFCD (warframe-items). Update dates: WARFRAME Wiki, CC BY-NC-SA
        3.0.
      </footer>
    </>
  );
}
